// Copies the product pictures from design/ into src/pictures/, which git ignores. Safe to run again.
// Usage: node tools/sync-pictures.mjs
import { copyFile, mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const design = fileURLToPath(new URL('../../design/', import.meta.url));
const pictures = fileURLToPath(new URL('../src/pictures/', import.meta.url));

const assets = path.join(design, 'concepts', 'round-1', 'assets');
const sources = [
  ...['cans', 'lineups', 'cartons', 'kitkat', 'ramen', 'brand'].map(name => [path.join(assets, name), name]),
  [path.join(design, 'source-originals', 'cans-recovered'), 'cans'],
];

const counts = {};
for (const [from, to] of sources) {
  const names = await readdir(from).catch(() => {
    console.error(`${from} is missing. The pictures are not in git; copy the design folder from a backup first.`);
    process.exit(1);
  });
  await mkdir(path.join(pictures, to), { recursive: true });
  for (const name of names.filter(name => /\.(webp|png|jpe?g)$/i.test(name))) {
    await copyFile(path.join(from, name), path.join(pictures, to, name));
    counts[to] = (counts[to] ?? 0) + 1;
  }
}
for (const [folder, count] of Object.entries(counts)) console.log(`${count} ${folder}`);
