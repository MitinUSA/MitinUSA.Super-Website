import assert from 'node:assert/strict';
import { test } from 'node:test';
import sharp from 'sharp';
import { folder, remove, run, type Files } from './folders.ts';

const wide = await sharp({ create: { width: 300, height: 100, channels: 3, background: '#fff' } }).webp().toBuffer();
const square = await sharp({ create: { width: 100, height: 100, channels: 3, background: '#fff' } }).webp().toBuffer();

const picture = (file: string, status: string, kind = 'lineup', width = 1200, height = 400) =>
  ({ file, kind, status, width, height, alt: 'x', ...(kind === 'cutout' && { design: 1 }) });
const series = (id: string, name: string, status: string, pictures: object[]) =>
  JSON.stringify({ id, category: 'high-up', brand: 'High Up', family: 'x', name, order: 1, status, pictures });

const text = (id: string, page: string, heading: string, body: string, status = 'hold') =>
  JSON.stringify({ id, page, order: 1, heading, body, status, source: 'x' });
/** Moon is confirmed, with one picture cleared. The others wait. The brand's id is the category's too. */
const RECORDS: Files = {
  'series/moon.json': series('moon', 'Moon', 'confirmed', [picture('cans/moon-1.webp', 'cleared', 'cutout'), picture('lineups/moon.webp', 'cleared'), picture('cartons/moon.webp', 'hold', 'carton', 800, 800)]),
  'series/moon-rise.json': series('moon-rise', 'Moon & Rise', 'hold', [picture('cans/moon-rise-1.webp', 'cleared', 'cutout')]),
  'products/ramen-01.json': JSON.stringify({ id: 'ramen-01', category: 'ramen', brand: 'Paldo', name: "Paldo's Best", order: 2, status: 'hold', pictures: [] }),
  'products/kitkat-01.json': JSON.stringify({ id: 'kitkat-01', category: 'kitkat', brand: 'KitKat', name: 'Salt "n" Lime / <B> \u{1F30A}', order: 3, status: 'hold', pictures: [] }),
  'brands/high-up.json': JSON.stringify({ id: 'high-up', name: 'High Up', status: 'hold' }),
  'texts/about-01.json': text('about-01', 'about', 'What we do', 'It sells the sky.'),
  'texts/about-02.json': text('about-02', 'about', 'Questions', "The sky's range: day & night."),
  'texts/about-03.json': text('about-03', 'about', 'Where', 'It is based up there.', 'confirmed'),
};
const CLEAN: Files = {
  'index.html': '<h1>Moon</h1><img src="/assets/moon-1.AbC_12.webp">',
  'assets/site.css': 'p { color: red }',
  // The scripts of every build know the categories.
  'assets/site.js': 'if (group === "high-up") count()',
  'assets/moon-1.AbC_12.webp': 'x', 'assets/logo-mark.Xy.webp': 'x', 'assets/moon.Q1.webp': wide,
};

function check(files: Files, records: Files = {}) {
  const [site, content] = [folder({ ...CLEAN, ...files }), folder({ ...RECORDS, ...records })];
  try { return run('check-public.mjs', site, content); } finally { remove(site); remove(content); }
}

test('a clean folder passes, and every file is counted', () => {
  assert.deepEqual(check({}), { status: 0, out: 'public ok: 6 files', errors: '' });
});

const faults: { name: string; files: Files; says: string }[] = [
  { name: 'a held picture of a confirmed record, which shares its name with a cleared one', files: { 'assets/moon.Q2.webp': square }, says: 'assets/moon.Q2.webp: made from cartons/moon.webp, which is on hold' },
  { name: 'a cleared picture of a held record', files: { 'assets/moon-rise-1.Zz_9.avif': 'x' }, says: 'assets/moon-rise-1.Zz_9.avif: made from cans/moon-rise-1.webp, which is on hold' },
  { name: 'a "to confirm" tag', files: { 'a/index.html': '<p>to confirm</p>' }, says: 'a/index.html: contains "to confirm"' },
  { name: 'a status in a JSON island', files: { 'a/index.html': '<script type="application/json">[{"status":"hold"}]</script>' }, says: 'a/index.html: contains ""hold""' },
  { name: 'a placeholder', files: { 'a/index.html': '[case size]' }, says: 'a/index.html: contains "[case"' },
  { name: 'a link to the style guide', files: { 'a/index.html': '<a href="/styleguide/">x</a>' }, says: 'a/index.html: contains "styleguide"\na/index.html: href "/styleguide/" does not name a file' },
  { name: 'a held name in a page, as HTML writes it', files: { 'a/index.html': '<b>Moon &amp; Rise</b>' }, says: 'a/index.html: names "Moon & Rise", which is on hold' },
  { name: 'a held name with a coded apostrophe', files: { 'a/index.html': '<b>Paldo&#39;s Best</b>' }, says: `a/index.html: names "Paldo's Best", which is on hold` },
  { name: 'a held name in a script', files: { 'assets/b.js': 'const names = ["Moon \\u0026 Rise"]' }, says: 'assets/b.js: names "Moon & Rise", which is on hold' },
  { name: 'a held id in a script, with a design number', files: { 'assets/b.js': '{id:"moon-rise-1"}' }, says: 'assets/b.js: names "moon-rise", which is on hold' },
  { name: 'a held id in a style sheet', files: { 'assets/b.css': '[data-id="ramen-01"] { color: red }' }, says: 'assets/b.css: names "ramen-01", which is on hold' },
  { name: 'a held brand', files: { 'a/index.html': '<li>High Up</li>' }, says: 'a/index.html: names "High Up", which is on hold' },
  { name: 'the body of a held text, as HTML writes it', files: { 'a/index.html': '<p>The sky&#39;s range:\n  day &amp; night.</p>' }, says: 'a/index.html: holds the text "about-02", which is on hold' },
  { name: 'the body of a held text in a script', files: { 'assets/b.js': `const text = "The sky's range: day & night."` }, says: 'assets/b.js: holds the text "about-02", which is on hold' },
  { name: 'a held text on Home', files: { 'index.html': '<p>It sells the sky.</p>' }, says: 'index.html: holds the text "about-01", which is on hold' },
  { name: 'a held name in a JSON-LD block', files: { 'a/index.html': '<script type="application/ld+json">{"name":"High Up Moon \\u0026 Rise"}</script>' }, says: 'a/index.html: names "High Up", which is on hold\na/index.html: names "Moon & Rise", which is on hold' },
  { name: 'a held name in a JSON-LD block, with quotes, a slash and a sign that JSON writes as escapes', files: { 'a/index.html': '<script type="application/ld+json">{"name":"Salt \\"n\\" Lime \\/ \\u003cB\\u003e \\ud83c\\udf0a"}</script>' }, says: 'a/index.html: names "Salt "n" Lime / <B> \u{1F30A}", which is on hold' },
  { name: 'the body of a held text in a JSON-LD block, over two lines', files: { 'a/index.html': '<script type="application/ld+json">{"description":"It sells\\nthe sky."}</script>' }, says: 'a/index.html: holds the text "about-01", which is on hold' },
  { name: 'the address of a held record in the sitemap', files: { 'sitemap.xml': '<loc>https://www.example.com/moon-rise/</loc>' }, says: 'sitemap.xml: names "moon-rise", which is on hold' },
  { name: 'a page that asks search engines to stay out', files: { 'a/index.html': '<meta name="robots" content="noindex, nofollow">' }, says: 'a/index.html: asks search engines to stay out, which only the preview may' },
  { name: "the style guide's style sheet", files: { 'assets/previewOnly.D4.css': 'p{}' }, says: "assets/previewOnly.D4.css: the style guide's style sheet" },
];
for (const { name, files, says } of faults) {
  test(`${name} is refused, by file`, () => {
    const { status, errors } = check(files);
    assert.deepEqual({ status, errors }, { status: 1, errors: says });
  });
}

const LINKS: Files = {
  'index.html': `<h1 id="top-title">Moon</h1><a href="#top-title">x</a> <a href="/a/#deep%20part">x</a> <a href="/a/?from=home#deep%20part">x</a>
    <a href="mailto:a@b.c">x</a> <a href="https://mitin.faire.com/gone#x">x</a> <!-- <a href="/gone/">x</a> --> <script>const html = '<a href="/gone/">'</script>
    <img src="/assets/moon-1.AbC_12.webp" srcset="/assets/moon-1.AbC_12.webp 1x, /assets/moon.Q1.webp 2x"><script src="/assets/site.js"></script>`,
  'a/index.html': '<h1 id="deep part">x</h1><a href="/">x</a> <a href="../index.html#top-title">x</a> <link rel="stylesheet" href="/assets/site.css">',
  '404.html': '<a href="/">x</a>',
  _redirects: '/team-4 /a/ 301\n/team-4/ /a/ 301\n',
};
test('links that lead to a file of the build, to a part of its page, or off the site are let through', () => {
  const { status, errors } = check(LINKS);
  assert.deepEqual({ status, errors }, { status: 0, errors: '' });
});

const dead: { name: string; body: string; says: string }[] = [
  { name: 'a dead link', body: '<a href="/gone/">x</a>', says: 'href "/gone/" does not name a file' },
  { name: 'a folder without its closing slash', body: '<a href="/a">x</a>', says: 'href "/a" does not name a file' },
  { name: 'an old address, which only a redirect would catch', body: '<a href="/team-4">x</a>', says: 'href "/team-4" does not name a file' },
  { name: 'a dead picture', body: '<img src="/assets/gone.webp">', says: 'src "/assets/gone.webp" does not name a file' },
  { name: 'a dead picture in a srcset', body: '<img srcset="/assets/moon.Q1.webp 1x, /assets/gone.webp 2x">', says: 'srcset "/assets/gone.webp" does not name a file' },
  { name: 'a dead part of another page', body: '<a href="/a/#gone">x</a>', says: 'href "/a/#gone" names a part that is not on a/index.html' },
  { name: 'a dead part of the page itself', body: '<a href="#gone">x</a>', says: 'href "#gone" names a part that is not on b/index.html' },
  { name: 'an address no browser can read', body: '<a href="/%E0%A4%A">x</a>', says: 'href "/%E0%A4%A" is not a valid address' },
];
for (const { name, body, says } of dead) {
  test(`${name} is refused, by page and address`, () => {
    const { status, errors } = check({ ...LINKS, 'b/index.html': body });
    assert.deepEqual({ status, errors }, { status: 1, errors: `b/index.html: ${says}` });
  });
}

test('the heading of a held text and a confirmed text are let through', () => {
  const { status, errors } = check({
    'a/index.html': '<h2>Questions</h2><h2>What we do</h2><p>It is based up there.</p>',
  });
  assert.deepEqual({ status, errors }, { status: 0, errors: '' });
});

test('without the folder, or with a record it cannot read, it does not pass', () => {
  assert.equal(run('check-public.mjs', '/no/such/folder').status, 1);
  const { status, errors } = check({}, { 'series/moon.json': '{' });
  assert.equal(status, 1);
  assert.match(errors, /^content\/series\/moon\.json: cannot be read/);
});
