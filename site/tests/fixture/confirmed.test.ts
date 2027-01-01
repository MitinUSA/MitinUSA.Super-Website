// What the public site shows once some records are confirmed (design document 4.9). It is built here from
// the records tools/make-fixture.mjs writes, into dist/fixture.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import type { Brand, Product, Series } from '../../src/lib/catalog.ts';

const site = fileURLToPath(new URL('../../', import.meta.url));
const built = path.join(site, 'dist/fixture');
const records = path.join(site, '.fixture/content');

const tool = (args: string[], env = {}) => {
  const { status, stdout, stderr } = spawnSync(process.execPath, args, { cwd: site, encoding: 'utf8', env: { ...process.env, ...env } });
  return { status, output: stdout + stderr };
};
const read = (file: string) => readFileSync(path.join(built, file), 'utf8');
const confirmed = <T extends Series | Product | Brand>(kind: string) => readdirSync(path.join(records, kind))
  .map(file => JSON.parse(readFileSync(path.join(records, kind, file), 'utf8')) as T).filter(({ status }) => status === 'confirmed');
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

let home: string, products: string, series: Series[], items: Product[];
before(() => {
  const made = spawnSync('npm run build:fixture', { cwd: site, shell: true, encoding: 'utf8' });
  assert.equal(made.status, 0, made.stdout + made.stderr);
  home = main(read('index.html'));
  products = main(read('products/index.html'));
  series = ordered(confirmed<Series>('series'));
  items = ordered(confirmed<Product>('products'));
});

const card = (name: string) => pieces(products, /<li class="card/g, '</li>').find(html => headings(html, 3)[0] === name)!;

test('the made-up records confirm what this test names, and nothing else', () => {
  assert.deepEqual(series.map(({ name }) => name).sort(), [...FULL, BARE_SERIES].sort());
  assert.deepEqual(items.map(({ name }) => name), [KITKAT, BARE_PRODUCT]);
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
  assert.deepEqual(readdirSync(path.join(built, 'products/sparkling-water')).sort(), ['bunny-konbini', 'hangyodon']);
  for (const id of ['bunny-konbini', 'hangyodon']) {
    const page = main(read(`products/sparkling-water/${id}/index.html`));
    // The lineup photo and the carton of these series are on hold.
    assert.doesNotMatch(page, /class="(lineup|carton)"/);
    assert.equal(page.match(/<button type="button" data-design="/g)?.length, 4);
  }
  const links = [...(home + products).matchAll(/href="(\/products\/sparkling-water\/[^"]*)"/g)].map(([, href]) => href);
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

test('Home has the hero with the two full series, the showcase, the collection and the brands', () => {
  assert.deepEqual([...home.matchAll(/<button type="button" data-choose-series=[^>]*aria-label="([^"]*)"/g)].map(([, name]) => name), FULL);
  assert.deepEqual(headings(home, 2), [...FULL, 'The collection', FULL[0], 'Brands', 'Bring the collection to your shelves.']);
  const [showcase] = pieces(home, /<section class="show"/g, '</section>');
  assert.equal(showcase!.match(/data-wall/g)?.length, 4);

  const [collection] = pieces(home, /<section id="collection"/g, '</section>');
  assert.deepEqual(headings(collection!, 3), ['High Up', 'KitKat Japan', 'Ramen']);
  const [ramen] = pieces(collection!, /<div class="wall plain" data-category="ramen"/g, '</ul>');
  assert.doesNotMatch(ramen!, /<img\b/);
  assert.equal(text(ramen!), `Ramen ${BARE_PRODUCT}`);

  const [brands] = pieces(home, /<section class="brands/g, '</section>');
  assert.deepEqual(pieces(brands!, /<li\b/g, '</li>').map(text).sort(), confirmed<Brand>('brands').map(({ name }) => name).sort());
  assert.deepEqual(confirmed<Brand>('brands').map(({ name }) => name).sort(), ['High Up', 'KitKat Japan', 'Paldo']);
});

test('with one series to show Home has its hero and no switcher', () => {
  const [folder, out] = [path.join(site, '.fixture/one-series'), path.join(site, 'dist/fixture-one')];
  try {
    cpSync(records, folder, { recursive: true });
    const file = path.join(folder, 'series/bunny-konbini.json');
    writeFileSync(file, JSON.stringify({ ...JSON.parse(readFileSync(file, 'utf8')), status: 'hold' }));
    const { status, output } = tool(['tools/run-astro.mjs', 'build', '--outDir', out], { CONTENT_DIR: path.relative(site, folder) });
    assert.equal(status, 0, output);
    const one = main(readFileSync(path.join(out, 'index.html'), 'utf8'));
    assert.match(one, /data-stage data-series="hangyodon"/);
    assert.deepEqual(headings(one, 2).slice(0, 2), ['Hangyodon', 'The collection']);
    assert.doesNotMatch(one, /data-choose-series|class="switcher"/);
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
    const { status, output } = tool(['tools/run-astro.mjs', 'build', '--outDir', out], { CONTENT_DIR: path.relative(site, folder) });
    assert.equal(status, 0, output);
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

test('nothing in it waits for the owner, and with the real records the gate says that it does', () => {
  for (const file of readdirSync(built, { recursive: true, encoding: 'utf8' }).filter(file => /\.(html|js|css)$/.test(file))) {
    assert.doesNotMatch(read(file), /to confirm/, file);
  }
  const right = tool(['tools/check-public.mjs', built, records]);
  assert.equal(right.status, 0, right.output);
  const wrong = tool(['tools/check-public.mjs', built]);
  assert.equal(wrong.status, 1);
  assert.match(wrong.output, /index\.html: names "Hangyodon", which is on hold/);
  assert.match(wrong.output, /assets\/hangyodon-1\.\S+: made from cans\/hangyodon-1\.webp, which is on hold/);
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
