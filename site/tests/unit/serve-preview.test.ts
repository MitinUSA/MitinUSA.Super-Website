import assert from 'node:assert/strict';
import { get } from 'node:http';
import { after, before, test } from 'node:test';
import { serve } from '../../tools/local-server.mjs';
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
  ['a missing file', '/preview/abc123/gone.html'], ['a malformed address', '/preview/abc123/%E0%A4%A'],
] as const) {
  test(`${name} is not found, as in the private page viewer`, async () => assert.equal((await ask(path)).status, 404));
}
