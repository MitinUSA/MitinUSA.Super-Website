import assert from 'node:assert/strict';
import { test } from 'node:test';
import { folder, remove, run, type Files } from './folders.ts';

const STAY_OUT = '<meta name="robots" content="noindex, nofollow">';
const page = (body: string, head = '') => `<!doctype html><html><head><base href="./">${STAY_OUT}${head}</head><body>${body}</body></html>`;

/** A folder with every kind of address there is, all of them right. */
const CLEAN: Files = {
  'index.html': page(`
    <a href="products/index.html#ramen">x</a> <a href="mailto:a@b.c">x</a> <a href="https://mitin.faire.com">x</a>
    <img src="assets/a.webp" srcset="assets/a.webp 1x, assets/b.webp 2x"> <video poster="assets/a.webp"></video>
    <svg><use xlink:href="index.html#shape"/></svg> <p style="background: url(assets/a.webp)">x</p>
    <script type="application/json">[{"picture":"assets/a.webp"}]</script>`,
  '<link rel="stylesheet" href="assets/site.css"><style>p { background: url("assets/b.webp") }</style>'),
  'products/index.html': page('x').replace('"./"', '"../"'),
  'assets/site.css': `@font-face { src: url(./font.woff2) format("woff2"), url('data:font/woff2;base64,AA') }
    /* url(gone.webp) */ p { background: url( "a.webp" ); mask: url(#shape) }`,
  'assets/font.woff2': '', 'assets/a.webp': '', 'assets/b.webp': '',
};

function check(files: Files) {
  const root = folder(files);
  try { return run('check-preview.mjs', root); } finally { remove(root); }
}

test('a clean folder passes, and every file is counted', () => {
  assert.deepEqual(check(CLEAN), { status: 0, out: 'preview ok: 6 files', errors: '' });
});

test('the mark the packing tool leaves at the top of its copy is let through and not counted, and nowhere else', () => {
  const mark = '.made-by-a-mitin-tool';
  assert.deepEqual(check({ ...CLEAN, [mark]: '' }), { status: 0, out: 'preview ok: 6 files', errors: '' });
  assert.equal(check({ ...CLEAN, [`assets/${mark}`]: '' }).errors, `assets/${mark}: name starts with "."`);
});

const add = (body: string): Files => ({ 'index.html': page(body) });
const css = (text: string): Files => ({ 'assets/site.css': text });
const faults: { name: string; files: Files; says: string }[] = [
  { name: 'a dead link', files: add('<a href="about/index.html">x</a>'), says: 'index.html: href "about/index.html" does not name a file' },
  { name: 'a link to a folder', files: add('<a href="products/">x</a>'), says: 'index.html: href "products/" ends in "/"' },
  { name: 'an absolute address', files: add('<a href="/products/index.html">x</a>'), says: 'index.html: href "/products/index.html" starts with "/"' },
  { name: 'an address on another site', files: add('<img src="https://cdn.example/x.png">'), says: 'index.html: src "https://cdn.example/x.png" leads to another site' },
  { name: 'a dead picture in a srcset', files: add('<img src="assets/a.webp" srcset="assets/a.webp 1x, assets/gone.webp 2x">'), says: 'index.html: srcset "assets/gone.webp" does not name a file' },
  { name: 'a dead poster', files: add('<video poster="assets/gone.webp"></video>'), says: 'index.html: poster "assets/gone.webp" does not name a file' },
  { name: 'a dead xlink:href', files: add('<svg><use xlink:href="assets/gone.svg#a"/></svg>'), says: 'index.html: xlink:href "assets/gone.svg#a" does not name a file' },
  { name: 'a dead url() in a style sheet', files: css('p { background: url("gone.webp") }'), says: 'assets/site.css: url "gone.webp" does not name a file' },
  { name: 'a url() written from the wrong folder', files: css('p { background: url(assets/a.webp) }'), says: 'assets/site.css: url "assets/a.webp" does not name a file' },
  { name: 'an absolute url() in a style sheet', files: css('p { background: url(/assets/a.webp) }'), says: 'assets/site.css: url "/assets/a.webp" starts with "/"' },
  { name: 'a dead @import', files: css('@import "gone.css";'), says: 'assets/site.css: @import "gone.css" does not name a file' },
  { name: 'a dead url() in a style element', files: add('<style>p { background: url(assets/gone.webp) }</style>'), says: 'index.html: url "assets/gone.webp" does not name a file' },
  { name: 'a dead url() in a style attribute', files: add('<p style="background: url(&quot;assets/gone.webp&quot;)">x</p>'), says: 'index.html: url "assets/gone.webp" does not name a file' },
  { name: 'a dead address in a JSON island', files: add('<script type="application/json">[{"a":{"picture":"assets/gone.webp"}}]</script>'), says: 'index.html: JSON address "assets/gone.webp" does not name a file' },
  { name: 'a page that search engines may list', files: { 'index.html': page('x').replace(STAY_OUT, '') }, says: `index.html: does not ask search engines to stay out (${STAY_OUT})` },
  { name: 'a page that search engines may list by half', files: { 'products/index.html': page('x').replace('"./"', '"../"').replace(', nofollow', '') }, says: `products/index.html: does not ask search engines to stay out (${STAY_OUT})` },
  { name: 'a name that starts with "_"', files: { '_astro/a.js': '' }, says: '_astro: name starts with "_"' },
  { name: 'a name that starts with "."', files: { 'assets/.hidden': '' }, says: 'assets/.hidden: name starts with "."' },
  { name: 'an AVIF picture', files: { 'assets/a.avif': '' }, says: 'assets/a.avif: is an AVIF picture' },
];
for (const { name, files, says } of faults) {
  test(`${name} is refused, by name`, () => {
    const { status, errors } = check({ ...CLEAN, ...files });
    assert.deepEqual({ status, errors }, { status: 1, errors: says });
  });
}
