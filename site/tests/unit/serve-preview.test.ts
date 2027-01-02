import assert from 'node:assert/strict';
import { get } from 'node:http';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { serve } from '../../tools/local-server.mjs';
import { servedFile } from '../../tools/served-file.mjs';
import { folder, remove } from './folders.ts';

let root: string;
let server: Awaited<ReturnType<typeof serve>>;
before(async () => {
  root = folder({ 'index.html': '<p>home</p>', 'products/index.html': 'products', 'assets/a b.css': 'p{}', '_astro/x.js': 'x', '.env': 'x', 'assets/a.webp': 'x' });
  server = await serve(root, '/preview/abc123/');
});
after(() => { server.stop(); remove(root); });

/** Asks for exactly this path: `fetch` would tidy up "..". */
const ask = (path: string, headers = {}) => new Promise<{ status?: number; type?: string; body: string; etag?: string }>((resolve, reject) => {
  const { hostname, port } = new URL(server.url);
  get({ hostname, port, path, headers }, response => {
    let body = '';
    response.on('data', part => { body += part; });
    response.on('end', () => resolve({ status: response.statusCode, type: response.headers['content-type'], body, etag: response.headers.etag }));
  }).on('error', reject);
});

test('a file under the folder address is served with its type', async () => {
  const { etag: _, ...page } = await ask('/preview/abc123/index.html');
  assert.deepEqual(page, { status: 200, type: 'text/html; charset=utf-8', body: '<p>home</p>' });
  const { etag: __, ...style } = await ask('/preview/abc123/assets/a%20b.css?v=1');
  assert.deepEqual(style, { status: 200, type: 'text/css; charset=utf-8', body: 'p{}' });
  assert.equal((await ask('/preview/abc123/assets/a.webp')).type, 'image/webp');
});

test('a file the browser still has is not sent again', async () => {
  const { etag } = await ask('/preview/abc123/index.html');
  const again = await ask('/preview/abc123/index.html', { 'if-none-match': etag });
  assert.deepEqual([again.status, again.body], [304, '']);
  assert.equal((await ask('/preview/abc123/index.html', { 'if-none-match': '"other"' })).status, 200);
});

for (const [name, path] of [
  ['the top folder', '/preview/abc123/'], ['a folder', '/preview/abc123/products/'], ['a folder without its "/"', '/preview/abc123/products'],
  ['a file outside the folder address', '/index.html'], ['a name that starts with "_"', '/preview/abc123/_astro/x.js'],
  ['a name that starts with "."', '/preview/abc123/.env'], ['an address that climbs out', '/preview/abc123/../../../etc/passwd'],
  ['one that climbs out by coded slashes', '/preview/abc123/..%2F..%2Fsecret.txt'], ['one that climbs out on Windows', '/preview/abc123/x%5C..%5C..%5C..%5Csecret.txt'],
  ['an address with a NUL', '/preview/abc123/index.html%00.txt'],
  ['a missing file', '/preview/abc123/gone.html'], ['a malformed address', '/preview/abc123/%E0%A4%A'],
] as const) {
  test(`${name} is not found, as in the private page viewer`, async () => assert.equal((await ask(path)).status, 404));
}

test('no address leads to a file outside the folder, by the rules of this computer or of Windows', () => {
  const parts = (address: string) => decodeURIComponent(address).split('/');
  for (const [rules, root] of [[path.posix, '/repo/site/dist/preview'], [path.win32, 'C:\\repo\\site\\dist\\preview']] as const) {
    assert.equal(servedFile(root, parts('assets/a%20b.css'), rules), rules.join(root, 'assets', 'a b.css'));
    for (const address of ['x%5C..%5C..%5C..%5Csecret.txt', 'x/..%5C..%5C..%5Csecret.txt', '..%2F..%2Fsecret.txt', 'x/../../secret.txt', 'assets%5Ca.css', 'C:%5Csecret.txt', '%5C%5Cserver%5Cshare', 'a%00.css', '..', '']) {
      assert.equal(servedFile(root, parts(address), rules), null, address);
    }
  }
});

test('with `compress`, text is sent as a web host sends it, and only to a browser that takes gzip', async () => {
  const style = 'a'.repeat(20_000);
  const picture = Buffer.from('b'.repeat(20_000));
  const made = folder({ 'a.css': style, 'a.webp': picture });
  /** What comes over the wire, not unpacked. */
  const wire = (base: string, file: string, headers = {}) => new Promise<{ encoding?: string; etag?: string; bytes: Buffer; status?: number }>((resolve, reject) => {
    get(base + file, { headers }, response => {
      const parts: Buffer[] = [];
      response.on('data', part => parts.push(part));
      response.on('end', () => resolve({ status: response.statusCode, encoding: response.headers['content-encoding'], etag: response.headers.etag, bytes: Buffer.concat(parts) }));
    }).on('error', reject);
  });
  const gzip = { 'accept-encoding': 'gzip, deflate, br' };
  const host = await serve(made, '/', { compress: true });
  const plain = await serve(made, '/');
  try {
    const packed = await wire(host.url, 'a.css', gzip);
    assert.equal(packed.encoding, 'gzip');
    assert.ok(packed.bytes.length < 2000, `${packed.bytes.length} bytes`);
    assert.equal(gunzipSync(packed.bytes).toString(), style);
    assert.equal((await wire(host.url, 'a.css', { ...gzip, 'if-none-match': packed.etag })).status, 304);

    const whole = await wire(host.url, 'a.webp', gzip);
    assert.deepEqual([whole.encoding, whole.bytes.length], [undefined, picture.length]);
    for (const headers of [{}, { 'accept-encoding': 'br' }, { 'accept-encoding': 'gzip;q=0' }]) {
      const { encoding, bytes } = await wire(host.url, 'a.css', headers);
      assert.deepEqual([encoding, bytes.toString()], [undefined, style]);
    }
    for (const file of ['a.css', 'a.webp']) {
      const { encoding, bytes } = await wire(plain.url, file, gzip);
      assert.deepEqual([encoding, bytes.length], [undefined, 20_000], file);
    }
  } finally {
    host.stop();
    plain.stop();
    remove(made);
  }
});

test('with `hostFiles` it answers as a host that reads _redirects and _headers', async () => {
  const made = folder({
    'index.html': 'home', 'products/index.html': 'the catalog', '404.html': 'not here', 'assets/a.js': 'a()', 'assets-b/a.js': 'b()',
    _redirects: '# old addresses\n/team-4 /products/ 301\n\n/coffee / 302\n/tea/ / 301\n',
    _headers: "# all\n/*\n  X-One: 1\n  Policy: default-src 'self'; img-src data: blob:\n/assets/*\n  Cache-Control: public, max-age=60\n",
  });
  const host = await serve(made, '/', { hostFiles: true });
  const plain = await serve(made, '/');
  const from = async (base: string, address: string, headers = {}) => {
    const response = await fetch(new URL(address, base), { redirect: 'manual', headers });
    return { status: response.status, body: await response.text(), location: response.headers.get('location'), one: response.headers.get('x-one'), policy: response.headers.get('policy'), cache: response.headers.get('cache-control'), type: response.headers.get('content-type'), etag: response.headers.get('etag') };
  };
  const ask = (address: string, headers = {}) => from(host.url, address, headers);
  try {
    for (const [address, status, location] of [
      ['/team-4', 301, '/products/'], ['/team-4?a=/coffee', 301, '/products/'], ['/coffee', 302, '/'], ['/tea/', 301, '/'], ['/tea/?a=1', 301, '/'],
      // Only an address the file names, to the letter: the other form gets what any unknown address gets.
      ['/team-4/', 404, null], ['/team-4/?a=1', 404, null], ['/tea', 404, null],
    ] as const) {
      const answer = await ask(address);
      assert.deepEqual([answer.status, answer.location], [status, location], address);
    }
    const policy = "default-src 'self'; img-src data: blob:";
    const [home, catalog, script, other, gone] = [await ask('/'), await ask('/products/?a=1'), await ask('/assets/a.js'), await ask('/assets-b/a.js'), await ask('/team-4/more/')];
    assert.deepEqual([home.status, home.body, home.one, home.policy, home.cache], [200, 'home', '1', policy, 'no-cache']);
    assert.deepEqual([catalog.status, catalog.body], [200, 'the catalog']);
    assert.deepEqual([script.status, script.body, script.one, script.cache], [200, 'a()', '1', 'public, max-age=60']);
    assert.equal(other.cache, 'no-cache');
    assert.deepEqual([gone.status, gone.body, gone.one, gone.policy, gone.type], [404, 'not here', '1', policy, 'text/html; charset=utf-8']);
    // The two files are for the host, not for visitors.
    for (const address of ['/_redirects', '/_headers', '/%E0%A4%A']) assert.equal((await ask(address)).status, 404, address);
    const again = await ask('/', { 'if-none-match': home.etag! });
    assert.deepEqual([again.status, again.one], [304, '1']);

    // Without it nothing of this happens.
    assert.equal((await from(plain.url, '/team-4')).status, 404);
    assert.equal((await from(plain.url, '/')).status, 404);
    assert.equal((await from(plain.url, '/index.html')).one, null);
  } finally {
    host.stop();
    plain.stop();
    remove(made);
  }
});
