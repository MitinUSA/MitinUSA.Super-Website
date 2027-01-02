// What the public site shows once some records are confirmed (design document 4.9). It is built here from
// the records tools/make-fixture.mjs writes, into dist/fixture.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import type { Brand, Product, Series } from '../../src/lib/catalog.ts';
import { WALLS } from '../../src/lib/palette.ts';
import { shownBrands } from '../../src/lib/site-pages.ts';
import type { Text } from '../../src/lib/texts.ts';
import { DO_NOT_UPLOAD, SHUT_OUT } from '../../tools/host-files.mjs';
import { serve } from '../../tools/local-server.mjs';
import { SOFTWARE_WEBGL } from '../../tools/software-webgl.mjs';

// An address set for a real build is not this test's.
delete process.env.SITE_URL;

const site = fileURLToPath(new URL('../../', import.meta.url));
const built = path.join(site, 'dist/fixture');
const records = path.join(site, '.fixture/content');

const tool = (args: string[], env = {}) => {
  const { status, stdout, stderr } = spawnSync(process.execPath, args, { cwd: site, encoding: 'utf8', env: { ...process.env, ...env } });
  return { status, output: stdout + stderr };
};
const read = (file: string, from = built) => readFileSync(path.join(from, file), 'utf8');
const confirmed = <T extends Series | Product | Brand | Text>(kind: string, from = records) => readdirSync(path.join(from, kind))
  .map(file => JSON.parse(readFileSync(path.join(from, kind, file), 'utf8')) as T).filter(({ status }) => status === 'confirmed');
const ordered = <T extends { order: number }>(all: T[]) => all.sort((a, b) => a.order - b.order);

/** The text of a piece of HTML. */
const text = (html: string) => html.replace(/<(script|style|template)\b[\s\S]*?<\/\1>/g, '').replace(/<[^>]*>/g, ' ')
  .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code))).replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
/** The pieces of HTML between a tag that `start` matches and the next `end`. */
const pieces = (html: string, start: RegExp, end: string) =>
  [...html.matchAll(start)].map(({ index }) => html.slice(index, html.indexOf(end, index) + end.length));
const headings = (html: string, level: number) => pieces(html, new RegExp(`<h${level}\\b`, 'g'), `</h${level}>`).map(text);
const main = (html: string) => pieces(html, /<main\b/g, '</main>')[0]!;

// The two series with every can cut out and cleared; the one with no picture cleared; and one product of each kind.
const FULL = ['Hangyodon', 'Bunny Konbini'];
const BARE_SERIES = 'Transformers';
const KITKAT = 'KitKat Cookies & Cream';
const BARE_PRODUCT = 'Paldo Kokomen';

/** Changes one record of a copy. */
function change(file: string, by: (record: any) => void): void {
  const record = JSON.parse(readFileSync(file, 'utf8'));
  by(record);
  writeFileSync(file, JSON.stringify(record));
}
/** Builds the public site from a copy of the trial build's records. `env`: what else is set, such as SITE_URL. */
function build(folder: string, out: string, env = {}): void {
  const { status, output } = tool(['tools/run-astro.mjs', 'build', '--outDir', out], { CONTENT_DIR: path.relative(site, folder), ...env });
  assert.equal(status, 0, output);
}

// The small trial build: what the public site is with little confirmed. Of what the trial build confirms, one
// series with a page, and so one category and one brand to show, are left: the brand records stay confirmed. It is
// also the one that knows its own address.
const ADDRESS = 'https://www.example.com';
const small = { records: path.join(site, '.fixture/small'), built: path.join(site, 'dist/fixture-small') };
const removeSmall = () => { for (const made of Object.values(small)) rmSync(made, { recursive: true, force: true }); };
function buildSmall(): void {
  removeSmall();
  cpSync(records, small.records, { recursive: true });
  const held = ['series/bunny-konbini', 'products/kitkat-10', 'products/ramen-04'];
  for (const name of held) change(path.join(small.records, `${name}.json`), record => { record.status = 'hold'; });
  const env = { SITE_URL: `${ADDRESS}/` };
  build(small.records, small.built, env);
  const made = tool(['tools/write-host-files.mjs', small.built], env);
  assert.equal(made.status, 0, made.output);
}

/** Changes every record of a copy. `name`: its kind and id, "series/hangyodon". */
function changeAll(folder: string, by: (record: any, name: string) => void): void {
  for (const file of readdirSync(folder, { recursive: true, encoding: 'utf8' }).filter(file => file.endsWith('.json'))) {
    change(path.join(folder, file), record => by(record, file.split(path.sep).join('/').slice(0, -'.json'.length)));
  }
}

// The trial preview: nearly everything confirmed, and "to confirm" in every kind of place that can say it.
const held = { records: path.join(site, '.fixture/held'), built: path.join(site, 'dist/fixture-held') };
/** The records whose design, or whose picture of a kind, is on hold here. */
const HELD: Record<string, number | string> = {
  'series/kuromi-goth': 'carton', 'series/hangyodon': 3, 'series/pochacco': 'lineup', 'series/transformers-autobots': 2, 'series/line-city': 1, 'products/ramen-04': 'pack',
};
/** On hold themselves, the product with its picture: still one tag. */
const WAIT = ['products/ramen-08', 'brands/otoki', 'texts/about-02'];
const removeHeld = () => { for (const made of Object.values(held)) rmSync(made, { recursive: true, force: true }); };
function buildHeld(): void {
  removeHeld();
  cpSync(records, held.records, { recursive: true });
  changeAll(held.records, (record, name) => {
    record.status = WAIT.includes(name) ? 'hold' : 'confirmed';
    for (const picture of record.pictures ?? []) picture.status = WAIT.includes(name) || (name in HELD && [picture.design, picture.kind].includes(HELD[name])) ? 'hold' : 'cleared';
    if (name in HELD) assert.equal(record.pictures.filter(({ status }: { status: string }) => status === 'hold').length, 1, name);
  });
  build(held.records, held.built, { PORTABLE: '1' });
}

let home: string, products: string, series: Series[], items: Product[];
before(() => {
  const made = spawnSync('npm run build:fixture', { cwd: site, shell: true, encoding: 'utf8' });
  assert.equal(made.status, 0, made.stdout + made.stderr);
  home = main(read('index.html'));
  products = main(read('products/index.html'));
  series = ordered(confirmed<Series>('series'));
  items = ordered(confirmed<Product>('products'));
  buildSmall();
  buildHeld();
});
after(() => { removeSmall(); removeHeld(); });

const card = (name: string) => pieces(products, /<li class="card/g, '</li>').find(html => headings(html, 3)[0] === name)!;

test('the made-up records confirm what this test names, and nothing else', () => {
  assert.deepEqual(series.map(({ name }) => name).sort(), [...FULL, BARE_SERIES].sort());
  assert.deepEqual(items.map(({ name }) => name), [KITKAT, BARE_PRODUCT]);
  // The small trial build confirms the same one.
  for (const from of [records, small.records]) assert.deepEqual(confirmed<Text>('texts', from).map(({ id }) => id), ['about-01']);
});

test('Products lists exactly the confirmed records, and its words say so', () => {
  assert.deepEqual(headings(products, 2), ['High Up', 'KitKat Japan', 'Ramen']);
  const names = [...series, ...items].map(({ name }) => name);
  assert.deepEqual(headings(products, 3), names);
  assert.deepEqual(pieces(products, /<th class="name" scope="row"/g, '</th>').map(text), names);
  assert.match(text(products), /(^| )3 series, 2 products /);
  assert.ok(text(products).includes('High Up sparkling water, KitKat Japan and ramen. Collect what interests you, then send one inquiry.'));
});

test('a confirmed record without a cleared picture is a card in type: brand, name and facts', () => {
  for (const record of [series.find(({ name }) => name === BARE_SERIES)!, items.find(({ name }) => name === BARE_PRODUCT)!]) {
    const html = card(record.name);
    assert.match(html, /^<li class="card plain"/);
    assert.doesNotMatch(html, /<(img|picture|source|a)\b/);
    const facts = [record.flavor?.value, record.size?.value, record.caseSize && `Case, ${record.caseSize.value}`].filter(Boolean);
    assert.ok(facts.length >= 2);
    assert.equal(text(html), [record.brand, record.name, ...facts, 'Add to inquiry list'].join(' '));
  }
  assert.match(card(KITKAT), /<img\b/);
  for (const name of FULL) assert.equal(card(name).match(/<img\b/g)?.length, 4);
});

test('a series page exists for each confirmed series with a picture, and for no other', () => {
  assert.deepEqual(readdirSync(path.join(built, 'products/sparkling-water')).sort(), ['bunny-konbini', 'hangyodon', 'index.html']);
  for (const id of ['bunny-konbini', 'hangyodon']) {
    const page = main(read(`products/sparkling-water/${id}/index.html`));
    // The lineup photo and the carton of these series are on hold.
    assert.doesNotMatch(page, /class="(lineup|carton)"/);
    assert.equal(page.match(/<button type="button" data-design="/g)?.length, 4);
  }
  const links = [...(home + products).matchAll(/href="(\/products\/sparkling-water\/[^"]+)"/g)].map(([, href]) => href);
  assert.deepEqual([...new Set(links)].sort(), ['/products/sparkling-water/bunny-konbini/', '/products/sparkling-water/hangyodon/']);
});

test('with two series pages each has one door, to the other', () => {
  const pair = [['hangyodon', 'bunny-konbini', 'Bunny Konbini'], ['bunny-konbini', 'hangyodon', 'Hangyodon']] as const;
  for (const [id, other, name] of pair) {
    const [pager] = pieces(main(read(`products/sparkling-water/${id}/index.html`)), /<nav class="pager"/g, '</nav>');
    const doors = pieces(pager!, /<a\b/g, '</a>');
    assert.deepEqual(doors.map(text), [`Next ${name}`], id);
    assert.match(doors[0]!, new RegExp(`^<a href="/products/sparkling-water/${other}/"`));
  }
});

/** The brands a build from these records shows. */
const shown = (from: string) => shownBrands({
  series: confirmed<Series>('series', from), products: confirmed<Product>('products', from), brands: confirmed<Brand>('brands', from), texts: [],
}, 'public');

test('Home has the hero with the two full series, the showcase, the collection and the brands', () => {
  assert.deepEqual([...home.matchAll(/<button type="button" data-choose-series=[^>]*aria-label="([^"]*)"/g)].map(([, name]) => name), FULL);
  assert.deepEqual(headings(home, 2), [...FULL, 'The collection', FULL[0], 'Brands', 'Bring the collection to your shelves.']);
  const [showcase] = pieces(home, /<section class="show"/g, '</section>');
  assert.equal(showcase!.match(/data-wall/g)?.length, 4);

  // Both High Up series with a page are in the hero, so the row is empty, and its block is left out.
  const [collection] = pieces(home, /<section id="collection"/g, '</section>');
  assert.deepEqual(headings(collection!, 3), ['KitKat Japan', 'Ramen']);
  const [ramen] = pieces(collection!, /<div class="wall plain" data-category="ramen"/g, '</ul>');
  assert.doesNotMatch(ramen!, /<img\b/);
  assert.equal(text(ramen!), `Ramen ${BARE_PRODUCT}`);

  const [brands] = pieces(home, /<section class="brands/g, '</section>');
  assert.deepEqual(pieces(brands!, /<li\b/g, '</li>').map(text), shown(records).map(({ name }) => name));
  assert.deepEqual(shown(records).map(({ name }) => name), ['High Up', 'KitKat Japan', 'Paldo']);
});

/** Every "Skip the exhibit" leads to something on its page. */
const assertSkipLeads = (html: string) => {
  const [, id] = html.match(/<a\b[^>]*href="#([^"]+)"[^>]*data-skip-scene/)!;
  assert.match(html, new RegExp(` id="${id}"`));
};

test('with little confirmed Home has its hero without a switcher, no collection and no list of brands', () => {
  const one = main(read('index.html', small.built));
  assert.match(one, /data-stage data-series="hangyodon"/);
  assert.doesNotMatch(one, /data-choose-series|class="switcher"/);
  assert.doesNotMatch(one, /id="collection"/);
  assert.deepEqual(headings(one, 2), [FULL[0], FULL[0], 'Bring the collection to your shelves.']);
  assert.deepEqual(headings(one, 3), []);
  // Three brand records are confirmed, but a confirmed record names only one of them, and the section needs two.
  assert.deepEqual(confirmed<Brand>('brands', small.records).map(({ name }) => name), ['High Up', 'KitKat Japan', 'Paldo']);
  assert.deepEqual(shown(small.records).map(({ name }) => name), ['High Up']);
  assert.doesNotMatch(one, /<section class="brands/);
  for (const html of [one, home]) assertSkipLeads(html);
});

/** The tabs of a catalog page: the words and the address of each, and the current one. */
const tabs = (html: string) => {
  const [nav] = pieces(html, /<nav class="tabs"/g, '</nav>');
  const links = pieces(nav!, /<a\b/g, '</a>');
  return { all: links.map(link => [text(link), link.match(/href="([^"]*)"/)![1]]), current: links.filter(link => link.includes('aria-current="page"')).map(text) };
};
const ALL_TABS = [['All', '/products/'], ['High Up', '/products/sparkling-water/'], ['KitKat Japan', '/products/kitkat/'], ['Ramen', '/products/ramen/']];

test('each category with something confirmed has its page, with exactly its records', () => {
  for (const [folder, tab, title, names, count] of [
    ['sparkling-water', 'High Up', 'High Up sparkling water', series.map(({ name }) => name), '3 series'],
    ['kitkat', 'KitKat Japan', 'KitKat Japan', [KITKAT], '1 product'],
    ['ramen', 'Ramen', 'Ramen', [BARE_PRODUCT], '1 product'],
  ] as const) {
    const html = read(`products/${folder}/index.html`);
    const page = main(html);
    assert.ok(html.includes(`<title>${title} | MITIN</title>`), folder);
    assert.deepEqual(headings(page, 1), [title]);
    assert.ok(text(page).includes(`${title}. Collect what interests you, then send one inquiry.`), folder);
    assert.deepEqual(pieces(page, /<th class="name" scope="row"/g, '</th>').map(text), names);
    assert.match(text(page), new RegExp(` ${count} `));
    assert.deepEqual(tabs(page), { all: ALL_TABS, current: [tab] });
  }
  assert.deepEqual(tabs(products), { all: ALL_TABS, current: ['All'] });
  // Three families are not confirmed, so they have no group. A page with one group has no heading for it.
  assert.deepEqual(headings(main(read('products/sparkling-water/index.html')), 2), ['Sanrio', 'Transformers', 'Other series']);
  for (const [folder, name] of [['kitkat', KITKAT], ['ramen', BARE_PRODUCT]]) assert.deepEqual(headings(main(read(`products/${folder}/index.html`)), 2), [name]);
});

test('with little confirmed the catalog has the High Up page alone, and nothing leads to the other two', () => {
  const page = main(read('products/index.html', small.built));
  const few = ALL_TABS.slice(0, 2);
  assert.deepEqual(tabs(page), { all: few, current: ['All'] });
  assert.deepEqual(headings(page, 1), ['The catalog']);
  // It has one group, so the names on the cards are the next headings.
  assert.deepEqual(headings(page, 2), [FULL[0], BARE_SERIES]);
  assert.doesNotMatch(page, /KitKat|[Rr]amen/);
  const highUp = main(read('products/sparkling-water/index.html', small.built));
  assert.deepEqual(tabs(highUp), { all: few, current: ['High Up'] });
  assert.deepEqual(headings(highUp, 2), ['Sanrio', 'Transformers']);

  assert.deepEqual(readdirSync(path.join(small.built, 'products')).sort(), ['index.html', 'sparkling-water']);
  const pages = readdirSync(small.built, { recursive: true, encoding: 'utf8' }).filter(file => file.endsWith('.html'));
  assert.ok(pages.length >= 4);
  for (const file of pages) assert.doesNotMatch(read(file, small.built), /products\/(kitkat|ramen)/, file);
});

/** The opening wall of a page: its color, its words, and how many pictures stand on it. */
const opening = (html: string) => {
  const [wall] = pieces(main(html), /<section class="opening"/g, '</section>');
  return { room: wall!.match(/--room:(#\w+)/)![1], title: text(wall!), pictures: wall!.match(/<img\b/g)?.length ?? 0 };
};

test('Wholesale and Contact are in every build, each on a wall with what may be shown', () => {
  const room = (name: string) => series.find(one => one.name === name)!.room!;
  // No carton is cleared, so Wholesale has the lettering alone. Contact takes the second hero series, or the only one.
  for (const from of [built, small.built]) {
    assert.deepEqual(opening(read('wholesale/index.html', from)), { room: '#FFE25C', title: 'Wholesale', pictures: 0 });
    assert.deepEqual(opening(read('contact/index.html', from)), { room: room(FULL[from === built ? 1 : 0]!), title: 'Contact', pictures: 1 });
    for (const page of ['wholesale', 'contact']) {
      const html = read(`${page}/index.html`, from);
      assert.match(html, new RegExp(`<html[^>]*style="--room:${opening(html).room};`));
    }
  }
});

const LEAD = 'MITIN imports snacks and drinks and supplies stores across the United States and Canada.';
const PORTLAND = 'The company is based in Portland, Oregon.';
/** The pages of a build, by their files. */
const pagesOf = (from: string) => readdirSync(from, { recursive: true, encoding: 'utf8' }).filter(file => file.endsWith('.html')).map(file => file.split(path.sep).join('/'));
/** None of these is a page of the build, and nothing in it leads to one. */
function assertLeftOut(from: string, names: string[]): void {
  const pages = pagesOf(from);
  assert.ok(pages.includes('404.html'));
  for (const name of names) {
    // Not even an empty folder, nor the "Not found" page in its place.
    assert.ok(!readdirSync(from).includes(name), name);
    for (const file of pages) assert.doesNotMatch(read(file, from), new RegExp(`href="/${name}/`), file);
  }
}
/** The links of the bar and of the footer. */
const menus = (html: string) => [/<nav class="links"/g, /<nav class="foot-nav"/g].map(nav => pieces(pieces(html, nav, '</nav>')[0]!, /<a\b/g, '</a>').map(text));

test('About is built with the one text that is confirmed, and its list of brands only while Brands is not built', () => {
  const room = series.find(({ name }) => name === FULL[0])!.room;
  for (const from of [built, small.built]) {
    const html = read('about/index.html', from);
    const page = main(html);
    assert.ok(html.includes('<title>About | MITIN</title>'));
    assert.deepEqual(opening(html), { room, title: 'About MITIN', pictures: 1 });
    assert.deepEqual(pieces(page, /<div data-text=/g, '</div>').map(text), [PORTLAND]);
    assert.ok(text(page).startsWith(`About MITIN ${LEAD} ${PORTLAND} `));
    assert.match(text(page), /MEETING HAPPINESS!/);
    assert.doesNotMatch(html, /to confirm/);
  }
  assert.deepEqual(headings(main(read('about/index.html')), 2), ['Write to us']);
  const few = main(read('about/index.html', small.built));
  assert.deepEqual(headings(few, 2), ['Brands', 'Write to us']);
  const [brands] = pieces(few, /<section class="brands/g, '</section>');
  assert.deepEqual(pieces(brands!, /<li\b/g, '</li>').map(text), ['High Up']);
});

test('Brands is built with two confirmed brands or more: a wall for each, and one without a cleared picture in type', () => {
  const html = read('brands/index.html');
  assert.match(html, /<meta name="description" content="Brands in MITIN(?:'|&#39;)s range: High Up, KitKat Japan and Paldo\."/);
  const walls = pieces(main(html), /<section class="brand-wall/g, '</section>');
  assert.deepEqual(walls.map(text), ['High Up 3 series See High Up', 'KitKat Japan 1 product See KitKat Japan', 'Paldo 1 product See Paldo']);
  assert.deepEqual(walls.map(wall => wall.match(/<img\b/g)?.length ?? 0), [4, 1, 0]);
  assert.deepEqual(walls.map(wall => wall.match(/<a\b[^>]*href="([^"]*)"/)![1]), ['/products/sparkling-water/', '/products/kitkat/', '/products/ramen/#paldo']);
  assert.match(read('products/ramen/index.html'), /<section[^>]* id="paldo"/);
  const rooms = walls.map(wall => wall.match(/--room:(#\w+)/)![1]);
  assert.equal(new Set(rooms).size, 3);
});

test('a page with nothing confirmed is not built, and no menu and no link leads to it', () => {
  assertLeftOut(built, ['privacy']);
  assertLeftOut(small.built, ['brands', 'privacy']);
  assert.deepEqual(menus(read('index.html')), [['Products', 'Brands', 'About', 'Wholesale'], ['Products', 'Brands', 'About', 'Wholesale', 'Contact']]);
  assert.deepEqual(menus(read('index.html', small.built)), [['Products', 'About', 'Wholesale'], ['Products', 'About', 'Wholesale', 'Contact']]);
});

test('with nothing confirmed the site is its words: no catalog, no can, no brand and no company text', () => {
  const [folder, out] = [path.join(site, '.fixture/bare'), path.join(site, 'dist/fixture-bare')];
  try {
    cpSync(records, folder, { recursive: true });
    changeAll(folder, record => {
      record.status = 'hold';
      for (const picture of record.pictures ?? []) picture.status = 'hold';
    });
    build(folder, out);
    const right = tool(['tools/check-public.mjs', out, folder]);
    assert.equal(right.status, 0, right.output);
    const start = read('index.html', out);
    assert.match(start, /<html[^>]*style="--room:#FFFFFF;/);
    assert.deepEqual(headings(main(start), 2), ['Bring the collection to your shelves.']);
    assert.doesNotMatch(start, /data-choose-series|data-stage|data-exhibit|data-skip-scene|id="collection"|The collection|data-showcase|>Brands<|<figure/);
    const catalog = main(read('products/index.html', out));
    assert.ok(text(catalog).includes('The catalog is being prepared. Write to us to ask about the current range.'));
    assert.deepEqual(headings(catalog, 2), ['Write to us']);
    assert.doesNotMatch(catalog, /role="group"|data-shown|class="tabs"|class="card|<table|<img|High Up|KitKat|[Rr]amen/);
    // Contact has no can to show, and stands on a wall of its own.
    assert.deepEqual(opening(read('contact/index.html', out)), { room: '#8FD0FF', title: 'Contact', pictures: 0 });
    assert.deepEqual(opening(read('wholesale/index.html', out)), { room: '#FFE25C', title: 'Wholesale', pictures: 0 });
    assert.deepEqual(pagesOf(out).sort(), ['404.html', 'contact/index.html', 'index.html', 'products/index.html', 'wholesale/index.html']);
    // Nor has the catalog a folder for a category.
    assert.deepEqual(readdirSync(path.join(out, 'products')), ['index.html']);
    assertLeftOut(out, ['brands', 'about', 'privacy']);
  } finally {
    for (const made of [folder, out]) rmSync(made, { recursive: true, force: true });
  }
});

/** What a page tells a search engine: the JSON-LD block, and the page's own address. */
const told = (html: string) => {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(([, json]) => JSON.parse(json!));
  return { data: blocks, canonical: [...html.matchAll(/<link rel="canonical" href="([^"]*)"/g)].map(([, href]) => href) };
};

test('Home says who the company is, each series page what it shows, and no other page anything', () => {
  for (const from of [built, small.built]) {
    for (const file of pagesOf(from)) {
      const { data } = told(read(file, from));
      const id = file.match(/sparkling-water\/([^/]+)\/index/)?.[1];
      if (file === 'index.html') {
        assert.deepEqual(data.map(({ name, email, url }) => ({ name, email, url })), [{ name: 'MITIN', email: 'customerservice@mitinusa.com', url: from === built ? undefined : `${ADDRESS}/` }]);
      } else if (id) {
        const one = series.find(one => one.id === id)!;
        assert.deepEqual(data.map(({ name, brand, category }) => ({ name, brand: brand.name, category })), [{ name: `${one.brand} ${one.name}`, brand: one.brand, category: 'Sparkling water' }]);
      } else assert.deepEqual(data, [], file);
    }
  }
});

test('with SITE_URL every page but Not found names its own address, and the sitemap lists the same ones', () => {
  const pages = pagesOf(small.built).filter(file => file !== '404.html');
  const addresses = pages.map(file => `${ADDRESS}/${file.slice(0, -'index.html'.length)}`);
  for (const [i, file] of pages.entries()) assert.deepEqual(told(read(file, small.built)).canonical, [addresses[i]]);
  assert.deepEqual(told(read('404.html', small.built)).canonical, []);
  assert.deepEqual([...read('sitemap.xml', small.built).matchAll(/<loc>(.*?)<\/loc>/g)].map(([, address]) => address).sort(), addresses.toSorted());
  assert.match(read('robots.txt', small.built), new RegExp(`^Sitemap: ${ADDRESS}/sitemap\\.xml$`, 'm'));
});

test('without SITE_URL no address is assumed anywhere', () => {
  for (const file of pagesOf(built)) assert.deepEqual(told(read(file)).canonical, [], file);
  assert.ok(!readdirSync(built).includes('sitemap.xml'));
});

// What the public build's robots.txt says is held in tests/e2e/host.spec.ts, on the real one.
test('the trial build cannot be taken for the public one: no search engine is let in, and a file says not to upload it', () => {
  assert.equal(read('robots.txt'), SHUT_OUT);
  assert.equal(read(DO_NOT_UPLOAD.name), DO_NOT_UPLOAD.text);
  // Its pages are those of the public site, for the other tests read them so.
  for (const file of pagesOf(built)) assert.doesNotMatch(read(file), /noindex|DO-NOT-UPLOAD/, file);
  const { status, output } = tool(['tools/check-public.mjs', built]);
  assert.equal(status, 1);
  assert.match(output, /^DO-NOT-UPLOAD\.txt: this folder is a trial build/);
});

test('a shared link shows the title and the description of its page, and its address only when that is known', () => {
  for (const from of [built, small.built]) {
    for (const file of pagesOf(from)) {
      const html = read(file, from);
      const metas = [...html.matchAll(/<meta (?:name|property)="((?:og|twitter):[^"]*)" content="([^"]*)">/g)].map(([, name, content]) => [name, content]);
      assert.deepEqual(metas, [
        ['og:title', html.match(/<title>([^<]*)<\/title>/)![1]],
        ['og:description', html.match(/<meta name="description" content="([^"]*)"/)![1]],
        ['og:site_name', 'MITIN'], ['og:type', 'website'],
        ...(from === small.built && file !== '404.html' ? [['og:url', `${ADDRESS}/${file.slice(0, -'index.html'.length)}`]] : []),
        ['twitter:card', 'summary'],
      ], file);
    }
  }
});

test('a build stops when SITE_URL is not an https address, and says so', () => {
  const { status, output } = tool(['tools/run-astro.mjs', 'build', '--outDir', 'dist/fixture-wrong'], { CONTENT_DIR: '.fixture/content', SITE_URL: 'www.example.com' });
  assert.notEqual(status, 0);
  assert.match(output, /SITE_URL is "www\.example\.com", which is not an address that starts with "https:\/\/"/);
});

test('an old address leads to a page of the build, or to the catalog', () => {
  // Every old address has two lines, without and with its closing slash, and both lead to the same place.
  const targets = (from: string) => {
    const lines = read('_redirects', from).trim().split('\n').map(line => line.split(' '));
    assert.equal(lines.length, 12);
    return lines.flatMap(([address, target], i) => {
      if (i % 2 === 0) return [target];
      assert.deepEqual([address, target], [`${lines[i - 1]![0]}/`, lines[i - 1]![1]]);
      return [];
    });
  };
  assert.deepEqual(targets(built), ['/', '/products/ramen/', '/products/kitkat/', '/products/sparkling-water/', '/products/sparkling-water/', '/products/']);
  assert.deepEqual(targets(small.built), ['/', '/products/', '/products/', '/products/sparkling-water/', '/products/sparkling-water/', '/products/']);
});

test('no font is written into a style sheet, where the headers refuse it', () => {
  for (const file of readdirSync(path.join(built, 'assets')).filter(file => file.endsWith('.css'))) assert.doesNotMatch(read(`assets/${file}`), /data:font/, file);
});

test('pages and labels name the brand that is on record', () => {
  const [folder, out] = [path.join(site, '.fixture/renamed'), path.join(site, 'dist/fixture-renamed')];
  try {
    cpSync(records, folder, { recursive: true });
    for (const file of readdirSync(folder, { recursive: true, encoding: 'utf8' }).filter(file => file.endsWith('.json'))) {
      const at = path.join(folder, file);
      writeFileSync(at, readFileSync(at, 'utf8').replaceAll('High Up', 'Moon Water'));
    }
    // With these pictures every place that prints the brand is there: a lineup photo on the first screen, one
    // cut into its cans, a can out of one, a carton, and a tile in Home's row.
    change(path.join(folder, 'series/transformers.json'), ({ pictures }) => { for (const picture of pictures) if (picture.kind !== 'cutout') picture.status = 'cleared'; });
    change(path.join(folder, 'series/bunny-konbini.json'), ({ pictures }) => { for (const picture of pictures) picture.status = picture.design === 1 ? 'hold' : 'cleared'; });
    change(path.join(folder, 'series/hangyodon.json'), ({ pictures }) => { for (const picture of pictures) picture.status = 'cleared'; });
    build(folder, out);
    for (const file of readdirSync(out, { recursive: true, encoding: 'utf8' }).filter(file => file.endsWith('.html'))) {
      assert.deepEqual(read(file, out).match(/.{0,60}High Up.{0,40}/g) ?? [], [], file);
    }
    const page = (id: string) => read(`products/sparkling-water/${id}/index.html`, out);
    assert.match(page('transformers'), /alt="Moon Water sparkling water cans, Transformers, shown together"/);
    assert.match(page('transformers'), /alt="Shipping carton of Moon Water sparkling water, Transformers"/);
    assert.match(page('bunny-konbini'), /Moon Water sparkling water can, Bunny Konbini, design 1, shown together with the others/);
    assert.match(page('hangyodon'), /aria-label="Moon Water sparkling water cans, Hangyodon, every design side by side"/);
    assert.match(page('hangyodon'), /<title>Hangyodon, Moon Water sparkling water \| MITIN<\/title>/);
    const [collection] = pieces(read('index.html', out), /<section id="collection"/g, '</section>');
    assert.deepEqual(headings(collection!, 3), ['Moon Water', 'KitKat Japan', 'Ramen']);
    assert.match(text(collection!), /All Moon Water series/);
    assert.match(collection!, /aria-label="Moon Water series"/);
    const catalog = main(read('products/index.html', out));
    assert.equal(headings(catalog, 2)[0], 'Moon Water');
    assert.match(text(catalog), /Moon Water sparkling water, KitKat Japan and ramen\./);
    const category = read('products/sparkling-water/index.html', out);
    assert.match(category, /<title>Moon Water sparkling water \| MITIN<\/title>/);
    assert.deepEqual(headings(main(category), 1), ['Moon Water sparkling water']);
    assert.deepEqual(tabs(main(category)).current, ['Moon Water']);
  } finally {
    for (const made of [folder, out]) rmSync(made, { recursive: true, force: true });
  }
});

test('a lineup photo whose number of designs is not known is shown whole', () => {
  const [folder, out] = [path.join(site, '.fixture/no-count'), path.join(site, 'dist/fixture-no-count')];
  try {
    cpSync(records, folder, { recursive: true });
    const file = path.join(folder, 'series/hangyodon.json');
    const record: Series = JSON.parse(readFileSync(file, 'utf8'));
    delete record.designs;
    record.pictures = record.pictures.filter(({ kind, design }) => kind === 'lineup' || design === 1);
    for (const picture of record.pictures) picture.status = 'cleared';
    assert.deepEqual(record.pictures.map(({ kind }) => kind).sort(), ['cutout', 'lineup']);
    writeFileSync(file, JSON.stringify(record));
    build(folder, out);
    const page = main(readFileSync(path.join(out, 'products/sparkling-water/hangyodon/index.html'), 'utf8'));
    const [lineup] = pieces(page, /<section class="lineup"/g, '</section>');
    assert.deepEqual(headings(lineup!, 2), ['All designs']);
    assert.equal(lineup!.match(/<img\b/g)?.length, 1);
    // What cuts a can out of the photo.
    assert.doesNotMatch(lineup!, /one-of|can-box/);
  } finally {
    for (const made of [folder, out]) rmSync(made, { recursive: true, force: true });
  }
});

test('the preview says "to confirm" once wherever it shows a held picture of a confirmed record, and nowhere else', () => {
  const page = (file: string) => main(read(file, held.built));
  const tags = (html: string) => html.match(/class="to-confirm"[^>]*>to confirm</g)?.length ?? 0;
  /** The names of the pieces that have a tag, and never more than one. */
  const tagged = (all: string[], name: (html: string) => string) => all.filter(tags).map(html => {
    assert.equal(tags(html), 1);
    return name(html);
  });
  const [KOKOMEN, SHIN] = ['Paldo Kokomen', 'Nongshim Shin Ramyun Toomba Stir Fry'];

  const start = page('index.html');
  const part = (open: RegExp, end: string) => pieces(start, open, end);
  // One label for each series of the hero, each up to the next.
  assert.deepEqual(tagged(start.split(/(?=<div class="label" data-of=)/).slice(1).map(html => html.split('<div class="lead"')[0]!), html => headings(html, 2)[0]!), ['Hangyodon']);
  assert.deepEqual(tagged(part(/<li class="card/g, '</li>'), html => headings(html, 4)[0]!), ['Pochacco']);
  assert.deepEqual(tagged(part(/<ul class="names"/g, '</ul>').flatMap(list => pieces(list, /<li\b/g, '</li>')), text), [`${KOKOMEN} to confirm`, `${SHIN} to confirm`]);
  assert.deepEqual(part(/<section class="brands/g, '</section>').flatMap(list => pieces(list, /<li\b/g, '</li>')).map(text), ['High Up', 'KitKat Japan', 'Nongshim', 'OTOKI to confirm', 'Paldo']);
  assert.deepEqual(tagged(part(/<section class="show"/g, '</section>'), html => headings(html, 2)[0]!), ['Transformers Autobots']);
  assert.deepEqual(tagged(part(/<section class="wholesale"/g, '</section>'), html => text(pieces(html, /<strong\b/g, '</strong>')[0]!)), ['High Up Kuromi Goth']);
  assert.equal(tags(start), 7);

  const catalog = page('products/index.html');
  // A card shows every design, or the lineup photo. A row shows one can: the first.
  assert.deepEqual(tagged(pieces(catalog, /<li class="card/g, '</li>'), html => headings(html, 3)[0]!), ['Pochacco', 'Hangyodon', 'Transformers Autobots', 'Line City', KOKOMEN, SHIN]);
  assert.deepEqual(tagged(pieces(catalog, /<tr role="row"/g, '</tr>'), html => text(pieces(html, /<span>|<a\b/g, html.includes('<a ') ? '</a>' : '</span>')[0]!)), ['Line City', KOKOMEN, SHIN]);
  assert.equal(tags(catalog), 9);

  assert.deepEqual(tagged(pieces(page('brands/index.html'), /<section class="brand-wall/g, '</section>'), html => headings(html, 2)[0]!), ['OTOKI', 'Paldo', 'Nongshim']);

  // A series page says it once for all its pictures, the lineup photo and the carton below the first screen too.
  const rooms = readdirSync(path.join(held.built, 'products/sparkling-water')).filter(name => !name.endsWith('.html'));
  assert.equal(rooms.length, 24);
  assert.deepEqual(tagged(rooms.map(id => page(`products/sparkling-water/${id}/index.html`)), html => headings(html, 1)[0]!).sort(),
    ['Hangyodon', 'Kuromi Goth', 'Line City', 'Pochacco', 'Transformers Autobots']);
  assert.deepEqual(pieces(page('about/index.html'), /<div data-text=/g, '</div>').map(tags), [0, 1, 0]);
  for (const file of ['privacy', 'wholesale', 'contact']) assert.equal(tags(page(`${file}/index.html`)), 0, file);

  // The inquiry list shows the picture that a row shows.
  const [, island] = read('index.html', held.built).match(/id="inquiry-items">(.*?)<\/script>/s)!;
  const listed = JSON.parse(island!) as { id: string; toConfirm: boolean }[];
  assert.deepEqual(listed.filter(({ toConfirm }) => toConfirm).map(({ id }) => id), ['line-city', 'ramen-04', 'ramen-08']);
});

/** "#FFB877" as the browser writes a computed color. */
const rgb = (hex: string) => `rgb(${[1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16)).join(', ')})`;
/** The colors of the tag, its words and its line, by what it stands on. */
const COLORS_ON: Record<string, string> = {
  [rgb('#FFFFFF')]: 'rgb(91, 88, 79) in rgb(228, 225, 216)',
  ...Object.fromEntries(WALLS.map(({ room }) => [rgb(room), 'rgb(20, 19, 15) in rgb(20, 19, 15)'])),
};

test('in a browser "to confirm" can be read wherever it stands, in its box, on one line and on no other words', async () => {
  // The real records may hold no tag one day. These always do.
  const server = await serve(held.built);
  const browser = await chromium.launch({ args: SOFTWARE_WEBGL });
  try {
    for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 320, height: 568 }]) {
      const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
      /** Looks at every tag that can be seen now. */
      const look = async (where: string, count: number) => {
        await page.evaluate(() => document.fonts.ready);
        const found = await page.evaluate(() => {
          const seen = (el: Element) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
          const top = document.querySelector('dialog[open]') ?? document.querySelector('main')!;
          const tags = [...top.querySelectorAll<HTMLElement>('.to-confirm, [data-to-confirm]')].filter(seen);
          const words: { text: string; boxes: DOMRect[] }[] = [];
          for (const texts = document.createTreeWalker(top, NodeFilter.SHOW_TEXT); texts.nextNode();) {
            const node = texts.currentNode, parent = node.parentElement!;
            // Words for a screen reader only (.unseen) have a place on the page, and nobody sees them there.
            if (!node.textContent!.trim() || !seen(parent) || tags.includes(parent) || parent.closest('.unseen')) continue;
            const range = document.createRange();
            range.selectNodeContents(node);
            words.push({ text: node.textContent!.trim(), boxes: [...range.getClientRects()] });
          }
          return tags.map(tag => {
            const { borderTopWidth, borderTopStyle, borderTopColor, color } = getComputedStyle(tag);
            const box = tag.getBoundingClientRect(), place = tag.closest('li, tr, section, .label, .texts')!.getBoundingClientRect();
            // What it stands on: the color of the nearest thing behind it that has one.
            let behind: Element | null = tag;
            while (behind && getComputedStyle(behind).backgroundColor === 'rgba(0, 0, 0, 0)') behind = behind.parentElement;
            return {
              surface: behind && getComputedStyle(behind).backgroundColor,
              text: tag.textContent, lines: tag.getClientRects().length, border: `${borderTopWidth} ${borderTopStyle}`, colors: `${color} in ${borderTopColor}`,
              inside: box.left >= place.left && box.right <= place.right && box.top >= place.top && box.bottom <= place.bottom,
              on: words.filter(({ boxes }) => boxes.some(other => box.top < other.bottom - 2 && box.bottom > other.top + 2 && box.left < other.right && box.right > other.left)).map(({ text }) => text),
            };
          });
        });
        assert.equal(found.length, count, where);
        for (const { colors, surface, ...tag } of found) {
          assert.deepEqual(tag, { text: 'to confirm', lines: 1, border: '1px solid', inside: true, on: [] }, where);
          // Graphite in a thin line on White, and Ink in Ink on a wall.
          assert.ok(surface! in COLORS_ON, `${where}: on ${surface}`);
          assert.equal(colors, COLORS_ON[surface!], `${where}: on ${surface}`);
        }
      };
      const at = (file: string) => `${file}, ${viewport.width} px`;
      const open = (file: string) => page.goto(server.url + file);

      await open('index.html');
      // Hangyodon is the one in the hero that waits.
      await look(at('Home'), 6);
      await page.getByRole('group', { name: 'Choose a series' }).getByRole('button', { name: 'Hangyodon', exact: true }).click();
      await page.locator('.hero .label[data-of="hangyodon"]').waitFor();
      await look(at('Home with Hangyodon'), 7);
      await open('products/index.html');
      await look(at('Products, Explore'), 6);
      await page.getByRole('button', { name: 'Buyer list', exact: true }).click();
      await look(at('Products, Buyer list'), 3);
      await page.locator('.buyers [data-add="line-city"]').click();
      await page.locator('header [data-open-list]').click();
      await look(at('the inquiry list'), 1);
      await open('brands/index.html');
      await look(at('Brands'), 3);
      await open('about/index.html');
      await look(at('About'), 1);
      await open('products/sparkling-water/kuromi-goth/index.html');
      await look(at('a series page'), 1);
      await page.close();
    }
  } finally {
    await browser.close();
    server.stop();
  }
});

test('nothing in it waits for the owner, no link in it or in the small trial build is dead, and with the records of the small one the gate says that it does', () => {
  for (const file of readdirSync(built, { recursive: true, encoding: 'utf8' }).filter(file => /\.(html|js|css)$/.test(file))) {
    assert.doesNotMatch(read(file), /to confirm/, file);
  }
  // The gate refuses the trial build for the file that says what it is, so it is asked about a copy without that file.
  const copy = mkdtempSync(path.join(tmpdir(), 'mitin-trial-'));
  let wrong: ReturnType<typeof tool>;
  try {
    cpSync(built, copy, { recursive: true });
    rmSync(path.join(copy, DO_NOT_UPLOAD.name));
    for (const one of [{ built: copy, records }, small]) {
      const right = tool(['tools/check-public.mjs', one.built, one.records]);
      assert.equal(right.status, 0, right.output);
    }
    wrong = tool(['tools/check-public.mjs', copy, small.records]);
  } finally { rmSync(copy, { recursive: true, force: true }); }
  assert.equal(wrong.status, 1);
  assert.match(wrong.output, /index\.html: names "Bunny Konbini", which is on hold/);
  assert.match(wrong.output, /assets\/bunny-konbini-1\.\S+: made from cans\/bunny-konbini-1\.webp, which is on hold/);
});

test('a series can be confirmed alone though another one on hold has the name of its family', () => {
  const folder = path.join(site, '.fixture/alone'), out = path.join(site, 'dist/fixture-alone');
  const FAMILIES = { 'transformers-ukiyoe': 'Transformers', 'line-city': 'Line Friends' };
  const remove = () => { for (const made of [folder, out]) rmSync(made, { recursive: true, force: true }); };
  try {
    // The group of one family has a label in place of its heading. Two have a heading each.
    for (const ids of [['transformers-ukiyoe'], ['transformers-ukiyoe', 'line-city']] as (keyof typeof FAMILIES)[][]) {
      remove();
      cpSync(records, folder, { recursive: true });
      changeAll(folder, (record, name) => {
        const confirmed = name === 'brands/high-up' || ids.some(id => name === `series/${id}`);
        record.status = confirmed ? 'confirmed' : 'hold';
        for (const picture of record.pictures ?? []) picture.status = confirmed ? 'cleared' : 'hold';
      });
      build(folder, out);
      const page = main(read('products/sparkling-water/index.html', out));
      for (const id of ids) assert.match(page, new RegExp(ids.length > 1 ? `<h2 id="group-[^"]*">${FAMILIES[id]}</h2>` : `<section class="group" [^>]*aria-label="${FAMILIES[id]}">`));
      const { status, output } = tool(['tools/check-public.mjs', out, folder]);
      assert.equal(status, 0, output);
    }
  } finally {
    remove();
  }
});

test('the site is not built from a cut-out that does not say its design', () => {
  const folder = mkdtempSync(path.join(tmpdir(), 'mitin-records-'));
  try {
    cpSync(records, folder, { recursive: true });
    const file = path.join(folder, 'series/hangyodon.json');
    const record: Series = JSON.parse(readFileSync(file, 'utf8'));
    delete record.pictures[0]!.design;
    writeFileSync(file, JSON.stringify(record));
    // "sync" reads and checks the records without building.
    const { status, output } = tool(['tools/run-astro.mjs', 'sync'], { CONTENT_DIR: path.relative(site, folder) });
    assert.notEqual(status, 0);
    assert.match(output, /hangyodon[\s\S]*A cut-out needs its design number/);
  } finally {
    rmSync(folder, { recursive: true });
  }
});
