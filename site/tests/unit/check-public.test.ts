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

const NO_PRIVACY = '\nwarning: this build has no Privacy page, because no privacy text is confirmed. Do not put it on a public address like this.';
test('a clean folder passes, and every file is counted', () => {
  assert.deepEqual(check({ 'privacy/index.html': '<h1>Privacy</h1>' }), { status: 0, out: 'public ok: 7 files', errors: '' });
});

test('without a Privacy page it passes too, with a warning after the result', () => {
  assert.deepEqual(check({}), { status: 0, out: `public ok: 6 files${NO_PRIVACY}`, errors: '' });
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

// A family of series has a heading on the High Up page, and it may have the same name as one of its series. Here
// Tide Pool is confirmed, and the series Tide, of the family Tide, waits.
const member = (id: string, name: string, status: string, file: string) => JSON.stringify({ ...JSON.parse(series(id, name, status, [picture(file, status === 'hold' ? 'hold' : 'cleared', 'cutout')])), family: 'Tide' });
const TIDE: Files = {
  'series/tide.json': member('tide', 'Tide', 'hold', 'cans/tide-1.webp'),
  'series/tide-low.json': member('tide-low', 'Tide & Low', 'hold', 'cans/tide-low-1.webp'),
  'series/tide-pool.json': member('tide-pool', 'Tide Pool', 'confirmed', 'cans/tide-pool-1.webp'),
};
const HIGH_UP = 'products/sparkling-water/index.html';
/** The tags of a group as CatalogPage.astro writes them: among others with its heading, and alone with a label. */
const HEADED = ['<section class="group" id="tide" aria-labelledby="group-tide"><h2 id="group-tide">Tide</h2>', '<table class="buyers" role="table" aria-labelledby="group-tide" data-view="rows">'] as const;
const ALONE = ['<section class="group" id="tide" aria-label="Tide">', '<table class="buyers with-origin" role="table" aria-label="Tide" data-view="rows">'] as const;
const group = ([start, table]: readonly [string, string], cards = '<h3>Tide Pool</h3>', rows = '<tr><th>Tide Pool</th></tr>') => `${start}<ul>${cards}</ul>${table}${rows}</table></section>`;

test('the family of a confirmed series is let through as a heading, though a series of that name is on hold', () => {
  for (const tags of [HEADED, ALONE]) assert.deepEqual(check({ [HIGH_UP]: group(tags) }, TIDE), { status: 0, out: `public ok: 7 files${NO_PRIVACY}`, errors: '' });
});

test('a confirmed name in two lines is let through, though its first line is a name on hold', () => {
  const html = '<h1><span>Tide</span> <span>Pool</span></h1><p><span><span>Tide</span>\n<span>Pool</span></span></p><p><span>x</span> <span>Tide</span> <span>Pool</span> <span>x</span></p>';
  assert.deepEqual(check({ 'a/index.html': html }, TIDE), { status: 0, out: `public ok: 7 files${NO_PRIVACY}`, errors: '' });
});

// Beside the heading, or as part of it, the series on hold is still found.
const NAMED = 'names "Tide", which is on hold';
const hidden: { name: string; files: Files; says: string; records?: Files }[] = [
  { name: 'as a card', files: { [HIGH_UP]: group(HEADED, '<li class="card"><h3>Tide</h3></li>') }, says: `${HIGH_UP}: ${NAMED}` },
  { name: 'as a card under a label', files: { [HIGH_UP]: group(ALONE, '<li class="card"><h2>Tide</h2></li>') }, says: `${HIGH_UP}: ${NAMED}` },
  { name: 'as a row', files: { [HIGH_UP]: group(HEADED, '', '<tr><th class="name" scope="row"><span>Tide</span></th></tr>') }, says: `${HIGH_UP}: ${NAMED}` },
  { name: 'as an entry of a list', files: { [HIGH_UP]: group(HEADED, '<li>Tide</li>') }, says: `${HIGH_UP}: ${NAMED}` },
  { name: 'as the text of a link', files: { [HIGH_UP]: group(HEADED, '<a href="/">Tide</a>') }, says: `${HIGH_UP}: ${NAMED}` },
  { name: 'in an alt', files: { [HIGH_UP]: group(HEADED, '<img src="/assets/moon-1.AbC_12.webp" alt="Tide, design 1">') }, says: `${HIGH_UP}: ${NAMED}` },
  { name: 'in a label of a button', files: { [HIGH_UP]: group(HEADED, '<button aria-label="Tide">x</button>') }, says: `${HIGH_UP}: ${NAMED}` },
  { name: 'as a link in the heading', files: { [HIGH_UP]: '<h2 id="group-tide"><a href="/">Tide</a></h2>' }, says: `${HIGH_UP}: names "tide", which is on hold\n${HIGH_UP}: ${NAMED}` },
  { name: 'in a heading with more words', files: { [HIGH_UP]: '<h2 id="group-tide">Tide and more</h2>' }, says: `${HIGH_UP}: names "tide", which is on hold\n${HIGH_UP}: ${NAMED}` },
  { name: 'in a heading that is not a group\'s', files: { [HIGH_UP]: '<h2>Tide</h2>' }, says: `${HIGH_UP}: ${NAMED}` },
  { name: 'in the same tags on another page', files: { 'a/index.html': '<section class="group" id="tide" aria-label="Tide"></section>' }, says: `a/index.html: names "tide", which is on hold\na/index.html: ${NAMED}` },
  { name: 'by its id, in an address', files: { [HIGH_UP]: `${group(HEADED)}<a href="#tide">x</a>` }, says: `${HIGH_UP}: names "tide", which is on hold` },
  { name: 'by its id, in a button', files: { [HIGH_UP]: group(HEADED, '<button data-add="tide">x</button>') }, says: `${HIGH_UP}: names "tide", which is on hold` },
  { name: 'by its id, in a script', files: { 'assets/b.js': '{id:"tide"}' }, says: 'assets/b.js: names "tide", which is on hold' },
  { name: 'by name, in a script that holds the tags of a group', files: { 'assets/b.js': `const html = '${HEADED[0]}'` }, says: `assets/b.js: names "tide", which is on hold\nassets/b.js: ${NAMED}` },
  { name: 'with its picture', files: { [HIGH_UP]: group(HEADED), 'assets/tide-1.Zz_9.webp': 'x' }, says: 'assets/tide-1.Zz_9.webp: made from cans/tide-1.webp, which is on hold' },
  { name: 'as the first of two lines that are no confirmed name', files: { 'a/index.html': '<h1><span>Tide</span> <span>Chart</span></h1>' }, says: `a/index.html: ${NAMED}` },
  { name: 'beside a confirmed name, in tags that are not two lines', files: { 'a/index.html': '<li>Tide</li> <li>Pool</li>' }, says: `a/index.html: ${NAMED}` },
  { name: 'by another held name, in two lines', files: { 'a/index.html': '<h1><span>Tide &amp;</span> <span>Low</span></h1>' }, says: 'a/index.html: names "Tide & Low", which is on hold' },
  { name: 'by its id, in a tag of a confirmed name in two lines', files: { 'a/index.html': '<h1><span data-id="tide">Tide</span> <span>Pool</span></h1>' }, says: `a/index.html: names "tide", which is on hold\na/index.html: ${NAMED}` },
  { name: 'by id and name, in the second tag of a confirmed name in two lines', files: { 'a/index.html': '<h1><span>Tide</span> <span data-add="tide" title="Tide, design 1">Pool</span></h1>' }, says: `a/index.html: ${NAMED}\na/index.html: names "tide", which is on hold` },
  { name: 'by another held record, in a tag of a confirmed name in two lines', files: { 'a/index.html': '<h1><span data-next="tide-low" aria-label="Tide &amp; Low">Tide</span> <span>Pool</span></h1>' },
    says: `a/index.html: names "tide-low", which is on hold\na/index.html: names "Tide & Low", which is on hold\na/index.html: ${NAMED}` },
  { name: 'around a group\'s heading, where the words without it spell a confirmed name', files: { [HIGH_UP]: '<b>Tide <h2 id="group-tide">Tide</h2>Pool</b>' }, says: `${HIGH_UP}: ${NAMED}` },
  { name: 'around a group\'s heading, in two spans', files: { [HIGH_UP]: '<span>Tide</span><h2 id="group-tide">Tide</h2><span>Pool</span>' }, says: `${HIGH_UP}: ${NAMED}` },
  { name: 'before a name in two lines, where the words together spell a confirmed name', files: { 'a/index.html': '<h1>Tide <span>Pool</span> <span>Tide</span> <span>Pool</span></h1>' }, says: `a/index.html: ${NAMED}` },
  { name: 'by another held name, in two lines after another span', files: { 'a/index.html': '<h1><span>x</span> <span>Tide &amp;</span> <span>Low</span></h1>' }, says: 'a/index.html: names "Tide & Low", which is on hold' },
  { name: 'as the heading of a family in which nothing is confirmed', records: { 'series/tide-pool.json': member('tide-pool', 'Tide Pool', 'hold', 'cans/tide-pool-1.webp') },
    files: { [HIGH_UP]: '<h2 id="group-tide">Tide</h2>' }, says: `${HIGH_UP}: names "tide", which is on hold\n${HIGH_UP}: ${NAMED}` },
  { name: 'when a held text stands under the heading', files: { [HIGH_UP]: group(HEADED, '<p>It sells the sky.</p>') }, says: `${HIGH_UP}: holds the text "about-01", which is on hold` },
];
for (const { name, files, says, records = {} } of hidden) {
  test(`a held series with the name of a family is refused ${name}`, () => {
    const { status, errors } = check(files, { ...TIDE, ...records });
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

test('a folder that says it is a trial build is refused, and nothing else is said about it', () => {
  const { status, errors } = check({ 'DO-NOT-UPLOAD.txt': 'x', 'a/index.html': '<p>to confirm</p>' });
  assert.deepEqual({ status, errors }, { status: 1, errors: 'DO-NOT-UPLOAD.txt: this folder is a trial build and must never be put on a web host. The public build is made by "npm run build"' });
});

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
