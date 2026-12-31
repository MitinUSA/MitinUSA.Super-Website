// Wrote the first content records from the prototype's manifest. The records are edited by hand now,
// so it refuses to run while there are any.
// Usage: node tools/import-content.mjs
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const design = fileURLToPath(new URL('../../design/', import.meta.url));
const content = fileURLToPath(new URL('../src/content/', import.meta.url));
const recovered = path.join(design, 'source-originals', 'cans-recovered');

// Series in the order the site lists them, by character family.
const FAMILIES = {
  Sanrio: ['kuromi-goth', 'pochacco', 'pompompurin', 'hangyodon', 'badtz-maru', 'sanrio-friends', 'sanrio-cups', 'hello-kitty-50th'],
  Peanuts: ['snoopy-pastel', 'snoopy-tokyo-times'],
  SpongeBob: ['bikini-bottom', 'spongebob-moods'],
  Marvel: ['deadpool-wolverine', 'marvel-5gs', 'marvel-low-calories'],
  Transformers: ['transformers', 'transformers-autobots', 'transformers-bumblebee', 'transformers-ukiyoe'],
  'Line Friends': ['line-friends', 'yellow-sally', 'line-space', 'line-city'],
  Other: ['bunny-konbini'],
};
const ROOMS = {
  'snoopy-pastel': { room: '#C3D2E3', lettering: '#19367B' },
  'line-friends': { room: '#F4E291', lettering: '#7A3F26' },
  hangyodon: { room: '#B7DADD', lettering: '#0D5566' },
  'kuromi-goth': { room: '#D3C5DF', lettering: '#43264A' },
};
// A design's number is its place in the lineup photo, from the left. The number in a cut-out's file name
// is the same, except for these files. Found by eye, comparing every cut-out with its lineup photo.
const PLACES = {
  'cans/sanrio-friends-1.webp': 2,
  'cans/sanrio-friends-2.webp': 3,
  'cans/hangyodon-1.webp': 3,
  'cans/hangyodon-2.webp': 4,
  'cans/hangyodon-3.webp': 2,
  'cans/hangyodon-4.webp': 1,
};
// The manifest's title for this one describes the lineup photo.
const NAMES = { 'hello-kitty-50th': 'Hello Kitty 50th Anniversary' };
const KINDS = { can: 'cutout', lineup: 'lineup', carton: 'carton', kitkat: 'framed', ramen: 'pack' };
// The most direct reading of a flavor first.
const SOURCES = ['label', 'can front reading', 'old site'];
// The parts of a pack's printed text that say how much is in it, such as "4 PACKS" or "mini 10".
const AMOUNT = /^(\d+ (packs|bags|ea)|mini \d+枚?|\d+枚入|.*\d+ g\b.*)$/i;

if (existsSync(content)) {
  console.error('src/content/ already has records. They are edited by hand now; this tool would overwrite them.');
  process.exit(1);
}

const manifest = JSON.parse(await readFile(path.join(design, 'concepts', 'round-1', 'assets', 'manifest.json'), 'utf8'));
const recoveredFiles = (await readdir(recovered)).filter(name => name.endsWith('.webp')).sort();

const canAlt = (name, number) => `High Up sparkling water can, ${name}, design ${number}`;
const picture = (item, alt = item.title) =>
  ({ file: item.file, kind: KINDS[item.kind], status: 'hold', width: item.width, height: item.height, alt });

function flavor(items) {
  const source = SOURCES.find(source => items.some(item => item.flavor && item.flavor_source === source));
  const item = items.find(item => item.flavor && item.flavor_source === source);
  return item && { value: item.flavor, source };
}

async function cutouts(id, name, items) {
  const cutout = (item, number) => {
    const place = PLACES[item.file] ?? number;
    return { ...picture(item, canAlt(name, place)), design: place };
  };
  const cans = items.filter(({ kind }) => kind === 'can').map(item => cutout(item, Number(item.id.slice(id.length + 1))));
  for (const file of recoveredFiles) {
    const [, series, number] = file.match(/^(.+)-(\d+)\.webp$/);
    if (series !== id) continue;
    const { width, height } = await sharp(path.join(recovered, file)).metadata();
    cans.push(cutout({ file: `cans/${file}`, kind: 'can', width, height }, Number(number)));
  }
  return cans.sort((a, b) => a.design - b.design);
}

async function seriesRecord(id, family, order) {
  const items = manifest.filter(({ series }) => series === id);
  const lineup = items.find(({ kind }) => kind === 'lineup');
  const carton = items.find(({ kind }) => kind === 'carton');
  const name = NAMES[id] ?? items[0].title;
  const designs = lineup?.notes.match(/^Lineup of (\d+) cans/)[1];
  const [, caseSize, size] = carton?.notes.match(/^(\d+ x (\d+ ml)) shipping carton/) ?? [];
  // JSON leaves out whatever is undefined here, and an unknown fact is left out of a record.
  return {
    id, category: 'high-up', brand: 'High Up', family, name,
    designs: designs && Number(designs),
    order, status: 'hold',
    flavor: flavor(items),
    size: size && { value: size, source: 'carton' },
    caseSize: caseSize && { value: caseSize, source: 'carton' },
    ...ROOMS[id],
    pictures: [...await cutouts(id, name, items), ...[lineup, carton].filter(Boolean).map(item => picture(item))],
  };
}

function productRecord(item, order) {
  const amounts = item.printed_text.split(' | ').filter(part => AMOUNT.test(part));
  return {
    id: item.id, category: item.kind,
    brand: item.kind === 'kitkat' ? 'KitKat Japan' : item.title.split(' ')[0],
    name: item.title, order, status: 'hold',
    flavor: flavor([item]),
    size: amounts.length ? { value: amounts.join(', '), source: 'label' } : undefined,
    pictures: [picture(item)],
  };
}

async function save(folder, records) {
  await mkdir(path.join(content, folder), { recursive: true });
  for (const record of records) {
    await writeFile(path.join(content, folder, `${record.id}.json`), `${JSON.stringify(record, null, 2)}\n`);
  }
  console.log(`${records.length} ${folder}`);
}

const listed = Object.entries(FAMILIES).flatMap(([family, ids]) => ids.map(id => ({ id, family })));
const unlisted = manifest.filter(({ kind, series }) => (kind === 'can' || kind === 'lineup') && !listed.some(({ id }) => id === series));
if (unlisted.length) throw new Error(`No family for ${unlisted.map(({ id }) => id).join(', ')}`);

const series = await Promise.all(listed.map(({ id, family }, index) => seriesRecord(id, family, index + 1)));
const products = ['kitkat', 'ramen'].flatMap(kind => manifest.filter(item => item.kind === kind))
  .map((item, index) => productRecord(item, index + 1));
const brands = [...new Set([...series, ...products].map(({ brand }) => brand))]
  .map(name => ({ id: name.toLowerCase().replaceAll(' ', '-'), name, status: 'hold' }));

await save('series', series);
await save('products', products);
await save('brands', brands);
