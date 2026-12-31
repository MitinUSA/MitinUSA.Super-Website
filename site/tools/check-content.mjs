// Checks the content records against the picture files and the can measurements. Runs before every build.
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
await readRecords('brands', problem);
const allRead = problems.length === 0;

for (const [name, { pictures: listed }] of records) {
  const record = `content/${name}`;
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
// A record that could not be read may be the one that has the picture.
if (allRead) for (const file of measured) {
  if (!cutouts.has(file)) problem(`data/cans.json: ${file} is not a cut-out picture of any record`);
}
finish();
