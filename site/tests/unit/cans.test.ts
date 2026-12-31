import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { wallTint } from '../../src/lib/cans.ts';
import { designNumbers, designView, type Series } from '../../src/lib/catalog.ts';
import { lightTint } from '../../src/lib/contrast.ts';

const read = (path: string) => JSON.parse(readFileSync(new URL(`../../src/${path}`, import.meta.url), 'utf8'));

test("each Hangyodon design has the tint of its own picture's can, whatever the file is numbered", () => {
  const series: Series = read('content/series/hangyodon.json');
  const cans: { id: string; file: string; edge_color: string }[] = read('data/cans.json').cans;
  const designs = designNumbers(series, 'preview');
  assert.equal(designs.length, 4);
  for (const design of designs) {
    const { file } = designView(series, design, 'preview')!.picture;
    const own = cans.find(can => file.endsWith(`/${can.file}`))!;
    assert.equal(wallTint(series, design, 'preview'), lightTint(own.edge_color), `design ${design}`);
    // This record is the test because its files are numbered otherwise.
    assert.notEqual(own.id, `hangyodon-${design}`);
  }
});

test('a design without a measured cut-out keeps the room of its series', () => {
  const series: Series = { ...read('content/series/hangyodon.json'), pictures: [] };
  assert.equal(wallTint(series, 1, 'preview'), series.room);
});
