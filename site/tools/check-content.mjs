// Checks the content records against the picture files and the can measurements, and the texts
// against each other, and that the brand of every record is on record. Runs before every build.
// Usage: node tools/check-content.mjs   (CONTENT_DIR names another records folder than src/content)
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { readRecords } from './records.mjs';

const src = fileURLToPath(new URL('../src/', import.meta.url));
const pictures = path.join(src, 'pictures');

const problems = [];

function finish() {
  if (problems.length) {
    console.error(problems.join('\n'));
    process.exit(1);
  }
  console.log('content ok');
}

const found = existsSync(pictures) ? await readdir(pictures, { recursive: true }) : [];
if (!found.some(name => /\.(webp|png|jpe?g)$/i.test(name))) {
  problems.push('src/pictures/ has no pictures. They are not in git: run "node tools/sync-pictures.mjs" in the site folder first.');
  finish();
}

const measured = new Set(JSON.parse(await readFile(path.join(src, 'data/cans.json'), 'utf8')).cans.map(can => `cans/${can.file}`));
const cutouts = new Set();
const problem = text => problems.push(text);

const records = [...await readRecords('series', problem), ...await readRecords('products', problem)];
const before = problems.length;
const brands = new Set([...(await readRecords('brands', problem)).values()].map(({ name }) => name));
const brandsRead = problems.length === before;
const texts = await readRecords('texts', problem);
const allRead = problems.length === 0;

for (const [name, { brand, pictures: listed }] of records) {
  const record = `content/${name}`;
  // A brand record that could not be read may be the one.
  if (brandsRead && !brands.has(brand)) problem(`${record}: "brand" is "${brand}", and no record in content/brands/ has that name`);
  for (const { file, kind, width, height } of listed) {
    if (kind === 'cutout') {
      cutouts.add(file);
      if (!measured.has(file)) problem(`${record}: ${file} has no entry in data/cans.json`);
    }
    if (!existsSync(path.join(pictures, file))) {
      problem(`${record}: src/pictures/${file} is missing. Run "node tools/sync-pictures.mjs".`);
      continue;
    }
    const real = await sharp(path.join(pictures, file)).metadata().catch(() => null);
    if (!real) problem(`${record}: ${file} cannot be opened as a picture`);
    else if (real.width !== width || real.height !== height) {
      problem(`${record}: ${file} is ${real.width} x ${real.height}, not ${width} x ${height}`);
    }
  }
}

/** The first text with this id, and the first in this place of its page. */
const firstWith = new Map();
for (const [name, { id, page, order }] of texts) {
  const record = `content/${name}`;
  if (id !== path.parse(name).name) problem(`${record}: "id" is "${id}", not the name of its file`);
  for (const [key, value, said] of [['id', id, `"id" is "${id}"`], ['order', `${page} ${order}`, `"order" is ${order}`]]) {
    const first = firstWith.get(`${key} ${value}`);
    if (first) problem(`${record}: ${said}, as in ${first}`);
    else firstWith.set(`${key} ${value}`, record);
  }
}

// A record that could not be read may be the one that has the picture.
if (allRead) for (const file of measured) {
  if (!cutouts.has(file)) problem(`data/cans.json: ${file} is not a cut-out picture of any record`);
}
finish();
