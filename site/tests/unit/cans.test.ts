import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { showcaseWalls, tileCans } from '../../src/lib/cans.ts';
import { seriesState, type Picture, type Series } from '../../src/lib/catalog.ts';
import { wallOf } from '../../src/lib/palette.ts';

const src = new URL('../../src/', import.meta.url);
const read = (path: string) => JSON.parse(readFileSync(new URL(path, src), 'utf8'));
const all: Series[] = readdirSync(new URL('content/series/', src)).map(file => read(`content/series/${file}`));
const named = (id: string) => all.find(series => series.id === id)!;

test('every series that can be the showcase has one wall for each design, all different and all of the table', () => {
  const fit = all.filter(series => seriesState(series, 'preview') === 'full' && series.designs! >= 3);
  assert.ok(fit.length > 5);
  for (const series of fit) {
    const walls = showcaseWalls(series, 'preview');
    assert.equal(walls.length, series.designs, series.id);
    assert.equal(new Set(walls).size, walls.length, series.id);
    for (const wall of walls) assert.ok(wallOf(wall), `${series.id}: ${wall}`);
  }
});

test("a design's wall is the one farthest from its can, and a design without measurements takes the wall of its series", () => {
  const can = (design: number, file: string): Picture => ({ file, design, kind: 'cutout', status: 'hold', width: 380, height: 690, alt: '' });
  const made = (...files: string[]): Series => ({ ...named('hangyodon'), designs: files.length, pictures: files.map((file, i) => can(i + 1, file)) });
  // The can of Badtz-Maru has a gray edge: yellow is far from it, and a second can of it takes another wall.
  const [first, second] = showcaseWalls(made('cans/badtz-maru-2.webp', 'cans/badtz-maru-2.webp'), 'preview');
  assert.notEqual(first, second);
  const own = named('hangyodon').room;
  // None measured: its own wall, then the first ones of the table that are left.
  assert.deepEqual(showcaseWalls(made('cans/none-1.webp', 'cans/none-2.webp', 'cans/none-3.webp'), 'preview'), [own, '#FFA094', '#FFE25C']);
});

test('a tile takes the cut-outs where every design has one, else each can out of the lineup photo', () => {
  for (const series of all) {
    const state = seriesState(series, 'preview');
    const cans = tileCans(series, 'preview');
    const lineup = series.pictures.find(({ kind }) => kind === 'lineup');
    const wanted = state !== 'full' && lineup ? 'lineup' : 'cutout';
    assert.ok(cans.length > 0 && cans.every(({ picture }) => picture.kind === wanted), series.id);
    if (series.designs) assert.equal(cans.length, series.designs, series.id);
    for (const { picture, left, top, right, bottom } of cans) {
      assert.ok(left >= 0 && right <= picture.width && top >= 0 && bottom <= picture.height, series.id);
      const shape = (right - left) / (bottom - top);
      assert.ok(shape > .45 && shape < .6, `${series.id}: one can, ${shape.toFixed(2)} as wide as high`);
    }
  }
});

test('a lineup photo nobody measured is cut into equal columns, and shown whole when nobody knows how many', () => {
  const photo: Picture = { file: 'lineups/none.webp', kind: 'lineup', status: 'hold', width: 900, height: 400, alt: '' };
  const made: Series = { ...named('hangyodon'), designs: 3, pictures: [photo] };
  assert.deepEqual(tileCans(made, 'preview').map(({ left, top, right, bottom }) => [left, top, right, bottom]),
    [[0, 0, 300, 400], [300, 0, 600, 400], [600, 0, 900, 400]]);
  const { designs, ...unknown } = made;
  assert.deepEqual(tileCans(unknown, 'preview').map(({ left, right }) => [left, right]), [[0, 900]]);
  assert.deepEqual(tileCans({ ...made, pictures: [] }, 'preview'), []);
});
