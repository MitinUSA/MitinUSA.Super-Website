import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { ADDRESS } from '../../src/lib/site-pages.ts';
import { DO_NOT_UPLOAD, headersText, redirectLines, robotsTxt, siteAddress, sitemapXml, SHUT_OUT } from '../../tools/host-files.mjs';
import { folder, remove, run } from './folders.ts';

const SITE = 'https://www.example.com';
const ALL = ['/', ...Object.values(ADDRESS)];
const without = (...gone: string[]) => ALL.filter(address => !gone.includes(address));

test('each address of the old site leads to its page, without and with a closing slash', () => {
  assert.deepEqual(redirectLines(ALL), [
    '/ramen / 301', '/ramen/ / 301',
    '/team-4 /products/ramen/ 301', '/team-4/ /products/ramen/ 301',
    '/2nd-gallery /products/kitkat/ 301', '/2nd-gallery/ /products/kitkat/ 301',
    '/3rd-gallery /products/sparkling-water/ 301', '/3rd-gallery/ /products/sparkling-water/ 301',
    '/sparkling-water /products/sparkling-water/ 301', '/sparkling-water/ /products/sparkling-water/ 301',
    '/bts-coffee /products/ 302', '/bts-coffee/ /products/ 302',
  ]);
});

test('an old address whose page is not built leads to the catalog, and only for now', () => {
  assert.deepEqual(redirectLines([]), [
    '/ramen / 301', '/ramen/ / 301',
    '/team-4 /products/ 302', '/team-4/ /products/ 302',
    '/2nd-gallery /products/ 302', '/2nd-gallery/ /products/ 302',
    '/3rd-gallery /products/ 302', '/3rd-gallery/ /products/ 302',
    '/sparkling-water /products/ 302', '/sparkling-water/ /products/ 302',
    '/bts-coffee /products/ 302', '/bts-coffee/ /products/ 302',
  ]);
  assert.deepEqual(redirectLines(without(ADDRESS.ramen, ADDRESS.kitkat, ADDRESS['sparkling-water'])), redirectLines([]));
});

test('with the ramen page alone, only the address that leads to it is moved for good', () => {
  assert.deepEqual(redirectLines(without(ADDRESS.kitkat, ADDRESS['sparkling-water'])), [
    '/ramen / 301', '/ramen/ / 301',
    '/team-4 /products/ramen/ 301', '/team-4/ /products/ramen/ 301',
    '/2nd-gallery /products/ 302', '/2nd-gallery/ /products/ 302',
    '/3rd-gallery /products/ 302', '/3rd-gallery/ /products/ 302',
    '/sparkling-water /products/ 302', '/sparkling-water/ /products/ 302',
    '/bts-coffee /products/ 302', '/bts-coffee/ /products/ 302',
  ]);
});

test('the headers, line by line', () => {
  assert.equal(headersText(['abc=', 'def=']), `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
  Cross-Origin-Opener-Policy: same-origin
  Content-Security-Policy: default-src 'self'; script-src 'self' 'sha256-abc=' 'sha256-def='; style-src 'self' 'unsafe-inline'; img-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'
/assets/*
  Cache-Control: public, max-age=31536000, immutable
`);
});

test('scripts are allowed by their hash, never all of them', () => {
  const [scripts] = headersText(['abc=']).match(/script-src [^;]*/)!;
  assert.equal(scripts, "script-src 'self' 'sha256-abc='");
  assert.match(headersText([]), /script-src 'self';/);
});

test('a line longer than a host takes stops the build, and the error names it', () => {
  const hash = `${'a'.repeat(43)}=`;
  assert.throws(() => headersText(Array(40).fill(hash)), /Content-Security-Policy.* \d,\d{3} characters.*2,000/);
});

test('the sitemap has the whole address of every page but Not found, and there is none without a site', () => {
  assert.equal(sitemapXml(undefined, ALL), undefined);
  const xml = sitemapXml(SITE, [...ALL, '/404.html'])!;
  assert.match(xml, /^<\?xml version="1.0" encoding="UTF-8"\?>\n<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">\n/);
  assert.deepEqual([...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, address]) => address), ALL.map(address => SITE + address));
  assert.doesNotMatch(xml, /404/);
});

test('robots.txt lets everyone in, and names the sitemap when there is a site', () => {
  assert.equal(robotsTxt(undefined), 'User-agent: *\nAllow: /\n');
  assert.equal(robotsTxt(SITE), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
});

test('SITE_URL is cut to the site itself, and anything but an https address is refused', () => {
  for (const unset of [undefined, '', ' ']) assert.equal(siteAddress(unset), undefined);
  for (const given of [SITE, `${SITE}/`, `${SITE}/shop/?a=1#b`, ' https://WWW.example.com ']) assert.equal(siteAddress(given), SITE);
  for (const wrong of ['www.example.com', 'http://www.example.com', 'mailto:a@example.com', 'https://', 'yes']) {
    assert.throws(() => siteAddress(wrong), /^Error: SITE_URL is ".*", which is not an address that starts with "https:\/\/"/);
  }
});

const sha = (script: string) => createHash('sha256').update(script).digest('base64');
const write = (root: string, site?: string, ...flags: string[]) => {
  const before = process.env.SITE_URL;
  process.env.SITE_URL = site ?? '';
  try { return run('write-host-files.mjs', root, ...flags); } finally { if (before === undefined) delete process.env.SITE_URL; else process.env.SITE_URL = before; }
};

test('the tool reads the built pages: what is built, and the scripts in them that run, each once', () => {
  const root = folder({
    'index.html': `<script type="module">one()</script><script type="module" src="/assets/a.js"></script><script>two("<b>")</script>
      <script type="application/json">{"a":1}</script><script type="application/ld+json">{"b":1}</script>`,
    '404.html': '<script type="module">one()</script>',
    'products/index.html': '<SCRIPT data-src="x" type=text/javascript>\n three()\n</SCRIPT >',
    'products/ramen/index.html': 'x',
    'assets/a.js': 'a()',
  });
  try {
    const made = write(root);
    assert.equal(made.status, 0, made.errors);
    const read = (name: string) => readFileSync(path.join(root, name), 'utf8');
    assert.equal(read('_headers'), headersText([sha('one()'), sha('two("<b>")'), sha('\n three()\n')]));
    assert.equal(read('_redirects'), `${redirectLines(['/', '/products/', '/products/ramen/']).join('\n')}\n`);
    assert.equal(read('robots.txt'), robotsTxt(undefined));
    assert.ok(!readdirSync(root).includes('sitemap.xml'));

    assert.equal(write(root, `${SITE}/`).status, 0);
    assert.equal(read('robots.txt'), robotsTxt(SITE));
    assert.equal(read('sitemap.xml'), sitemapXml(SITE, ['/', '/products/', '/products/ramen/']));

    // A sitemap of an earlier run does not stay behind.
    assert.equal(write(root).status, 0);
    assert.ok(!readdirSync(root).includes('sitemap.xml'));
  } finally { remove(root); }
});

test('a script is hashed with the line ends a browser gives it: CRLF and a lone CR count as LF', () => {
  const root = folder({ 'index.html': '<script>\r\n one()\r two()\r\n</script>' });
  try {
    assert.equal(write(root).status, 0);
    assert.equal(readFileSync(path.join(root, '_headers'), 'utf8'), headersText([sha('\n one()\n two()\n')]));
  } finally { remove(root); }
});

test('with --remove the files for a host are taken out again, the pages stay, and the build stops', () => {
  const root = folder({ 'index.html': 'x', 'assets/a.js': 'a()' });
  try {
    assert.equal(write(root, SITE).status, 0);
    assert.deepEqual(readdirSync(root).sort(), ['_headers', '_redirects', 'assets', 'index.html', 'robots.txt', 'sitemap.xml']);
    const { status, errors } = run('write-host-files.mjs', root, '--remove');
    assert.equal(status, 1);
    assert.match(errors, /did not pass.*Do not upload/);
    assert.deepEqual(readdirSync(root).sort(), ['assets', 'index.html']);
  } finally { remove(root); }
});

test('with --trial every search engine is shut out and a file says not to upload the folder; the rest is as in the public build', () => {
  const root = folder({ 'index.html': 'x' });
  try {
    assert.equal(write(root, SITE, '--trial').status, 0);
    const read = (name: string) => readFileSync(path.join(root, name), 'utf8');
    assert.equal(read('robots.txt'), 'User-agent: *\nDisallow: /\n');
    assert.equal(SHUT_OUT, read('robots.txt'));
    assert.equal(read('DO-NOT-UPLOAD.txt'), DO_NOT_UPLOAD.text);
    assert.match(DO_NOT_UPLOAD.text, /^This folder is a trial build [^.]*\. Never put it on a web host: [^.]*\.\n$/);
    assert.deepEqual([read('_headers'), read('_redirects')], [headersText([]), `${redirectLines(['/']).join('\n')}\n`]);
  } finally { remove(root); }
});

test('a flag the tool does not know, or one too many, stops it before it writes or removes anything', () => {
  const root = folder({ 'index.html': 'x', 'robots.txt': 'as it was' });
  try {
    for (const flags of [['--trail'], ['trial'], ['--Trial'], ['--remove-all'], ['--trial', '--remove'], ['']]) {
      const { status, errors } = write(root, SITE, ...flags);
      assert.equal(status, 1, flags.join(' '));
      assert.match(errors, /^Nothing was written: .* \[--remove \| --trial\]$/, flags.join(' '));
      assert.deepEqual(readdirSync(root).sort(), ['index.html', 'robots.txt'], flags.join(' '));
      assert.equal(readFileSync(path.join(root, 'robots.txt'), 'utf8'), 'as it was');
    }
  } finally { remove(root); }
});

test('the tool says what is wrong: no folder, no pages, or a site address it cannot use', () => {
  assert.match(write('/no/such/folder').errors, /no such folder/);
  const root = folder({ 'a.txt': 'x' });
  try {
    assert.match(write(root).errors, /has no pages/);
    const { status, errors } = write(root, 'www.example.com');
    assert.equal(status, 1);
    assert.match(errors, /^SITE_URL is "www\.example\.com"/);
  } finally { remove(root); }
});
