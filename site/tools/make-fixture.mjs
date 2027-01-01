// Writes .fixture/content: the real records with a few of them marked as confirmed, for a test of what the
// public site does then (tests/fixture/confirmed.test.ts). git ignores the folder. No fact is changed.
// Usage: node tools/make-fixture.mjs
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readRecords } from './records.mjs';

// What becomes confirmed, and which kinds of its pictures are cleared. A text has none.
const FULL = { pictures: ['cutout'] };
const CONFIRMED = {
  'series/hangyodon.json': FULL,
  'series/bunny-konbini.json': FULL,
  'series/transformers.json': { pictures: [] },
  'products/kitkat-10.json': { pictures: ['framed'] },
  'products/ramen-04.json': { pictures: [] },
  'texts/about-01.json': { pictures: [] },
};

const content = fileURLToPath(new URL('../src/content/', import.meta.url));
const fixture = fileURLToPath(new URL('../.fixture/content/', import.meta.url));

const problems = [];
const kinds = {};
for (const kind of ['series', 'products', 'brands', 'texts']) kinds[kind] = await readRecords(kind, text => problems.push(text), content);
const records = new Map(Object.values(kinds).flatMap(found => [...found]));
for (const file of Object.keys(CONFIRMED)) if (!records.has(file)) problems.push(`content/${file}: not found`);
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}

// Everything waits at first, so that the test stays the same when the owner confirms the real records.
for (const record of records.values()) {
  record.status = 'hold';
  for (const picture of record.pictures ?? []) picture.status = 'hold';
}
for (const [file, { pictures }] of Object.entries(CONFIRMED)) {
  const record = records.get(file);
  record.status = 'confirmed';
  for (const picture of record.pictures ?? []) if (pictures.includes(picture.kind)) picture.status = 'cleared';
}
const brands = new Set(Object.keys(CONFIRMED).map(file => records.get(file).brand));
for (const brand of kinds.brands.values()) if (brands.has(brand.name)) brand.status = 'confirmed';

await rm(fixture, { recursive: true, force: true });
for (const kind of Object.keys(kinds)) await mkdir(path.join(fixture, kind), { recursive: true });
for (const [file, record] of records) await writeFile(path.join(fixture, file), `${JSON.stringify(record, null, 2)}\n`);
console.log(`fixture ok: ${Object.keys(CONFIRMED).length} of ${kinds.series.size + kinds.products.size + kinds.texts.size} records confirmed`);
