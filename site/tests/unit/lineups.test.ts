import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import type { Series } from '../../src/lib/catalog.ts';

const src = new URL('../../src/', import.meta.url);
const read = (path: string) => JSON.parse(readFileSync(new URL(path, src), 'utf8'));
const { lineups }: { lineups: { file: string; width: number; height: number; top: number; bottom: number; cans: [number, number][] }[] } = read('data/lineups.json');
const series: Series[] = readdirSync(new URL('content/series/', src)).map(file => read(`content/series/${file}`));
const photos = series.flatMap(({ designs, pictures }) => pictures.filter(({ kind }) => kind === 'lineup').map(picture => ({ designs, picture })));

test('every entry is about the lineup photo of a record, in the size the record says', () => {
  assert.ok(lineups.length > 0);
  for (const { file, width, height } of lineups) {
    const photo = photos.find(({ picture }) => picture.file === file);
    assert.ok(photo, `${file} is the lineup photo of no record`);
    assert.deepEqual([width, height], [photo.picture.width, photo.picture.height], file);
  }
  assert.equal(new Set(lineups.map(({ file }) => file)).size, lineups.length, 'no photo twice');
});

test('every entry has as many cans as its series has designs, side by side from left to right inside the photo', () => {
  for (const { file, width, height, top, bottom, cans } of lineups) {
    assert.equal(cans.length, photos.find(({ picture }) => picture.file === file)!.designs, file);
    assert.ok(top >= 0 && top < bottom && bottom <= height, file);
    const edges = cans.flat();
    assert.ok(edges[0]! >= 0 && edges.at(-1)! <= width, file);
    for (const [i, edge] of edges.entries()) if (i > 0) assert.ok(edge > edges[i - 1]!, `${file}: ${edges[i - 1]}, ${edge}`);
  }
});
