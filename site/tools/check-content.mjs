// Checks the content records against the picture files and the can measurements. Runs before every build.
// Usage: node tools/check-content.mjs
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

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

/** Reads a JSON file, or notes the problem and returns undefined. `name` is its path from src/. */
async function read(name) {
  try {
    return JSON.parse(await readFile(path.join(src, name), 'utf8'));
  } catch (error) {
    problems.push(`${name}: cannot be read (${error.message})`);
  }
}

const found = existsSync(pictures) ? await readdir(pictures, { recursive: true }) : [];
if (!found.some(name => /\.(webp|png|jpe?g)$/i.test(name))) {
  problems.push('src/pictures/ has no pictures. They are not in git: run "node tools/sync-pictures.mjs" in the site folder first.');
  finish();
}

const measured = new Set((await read('data/cans.json'))?.cans.map(can => `cans/${can.file}`));
const cutouts = new Set();

for (const folder of ['series', 'products']) {
  for (const name of (await readdir(path.join(src, 'content', folder))).filter(name => name.endsWith('.json'))) {
    const record = `content/${folder}/${name}`;
    for (const { file, kind, width, height } of (await read(record))?.pictures ?? []) {
      if (kind === 'cutout') {
        cutouts.add(file);
        if (!measured.has(file)) problems.push(`${record}: ${file} has no entry in data/cans.json`);
      }
      if (!existsSync(path.join(pictures, file))) {
        problems.push(`${record}: src/pictures/${file} is missing. Run "node tools/sync-pictures.mjs".`);
        continue;
      }
      const real = await sharp(path.join(pictures, file)).metadata().catch(() => null);
      if (!real) problems.push(`${record}: ${file} cannot be opened as a picture`);
      else if (real.width !== width || real.height !== height) {
        problems.push(`${record}: ${file} is ${real.width} x ${real.height}, not ${width} x ${height}`);
      }
    }
  }
}
for (const file of measured) {
  if (!cutouts.has(file)) problems.push(`data/cans.json: ${file} is not a cut-out picture of any record`);
}
finish();
