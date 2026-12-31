import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { alike, checkRoom, contrastRatio, lightTint } from '../../src/lib/contrast.ts';
import type { Series } from '../../src/lib/catalog.ts';

const folder = new URL('../../src/content/series/', import.meta.url);
const records: Series[] = readdirSync(folder)
  .filter(name => name.endsWith('.json'))
  .map(name => JSON.parse(readFileSync(new URL(name, folder), 'utf8')))
  .sort((a, b) => a.order - b.order);

test('contrast', () => {
  assert.equal(Math.round(contrastRatio('#000000', '#FFFFFF')), 21);
  for (const [room, lettering] of [['#C3D2E3', '#19367B'], ['#F4E291', '#7A3F26'], ['#B7DADD', '#0D5566'], ['#D3C5DF', '#43264A']])
    assert.equal(checkRoom(room, lettering).pass, true);
  assert.equal(checkRoom('#5B584F', '#14130F').pass, false);
  assert.equal(alike('#C3D2E3', '#C2D2E4'), true); assert.equal(alike('#C3D2E3', '#F4E291'), false);
});

test('contrast is the same both ways round and is not rounded', () => {
  assert.equal(contrastRatio('#075543', '#C3D2E3'), contrastRatio('#C3D2E3', '#075543'));
  assert.equal(contrastRatio('#C3D2E3', '#C3D2E3'), 1);
  // #777777 on white is the well-known near miss: 4.48, not 4.5.
  assert.ok(Math.abs(contrastRatio('#777777', '#FFFFFF') - 4.478) < 0.001);
});

test('a room passes only when all three thresholds are met', () => {
  const paleLettering = checkRoom('#C3D2E3', '#97C3E6');
  assert.ok(paleLettering.ink >= 7 && paleLettering.green >= 4.5 && paleLettering.lettering < 4.5);
  assert.equal(paleLettering.pass, false);

  const greenTooClose = checkRoom('#A8A8A8', '#000000');
  assert.ok(greenTooClose.ink >= 7 && greenTooClose.green < 4.5 && greenTooClose.lettering >= 4.5);
  assert.equal(greenTooClose.pass, false);
});

test('every series has a room that passes, and no two neighbours look alike', () => {
  assert.ok(records.length > 0);
  records.forEach(({ id, room, lettering }, i) => {
    assert.ok(room && lettering, `${id} has no room`);
    assert.ok(checkRoom(room, lettering).pass, `${id} fails the room check`);
    // The last and the first are neighbours in the series pager.
    const next = records[(i + 1) % records.length]!;
    if (next.room) assert.equal(alike(room, next.room), false, `${id} and ${next.id} look alike`);
  });
});

test('a tint is light enough for Ink and MITIN Green, and no lighter than it must be', () => {
  // Dark, dark and warm, saturated: each has to be mixed with Chalk.
  for (const color of ['#1A1816', '#3a141c', '#CB2740', '#202e70']) {
    const tint = lightTint(color);
    assert.match(tint, /^#[0-9A-F]{6}$/);
    const [ink, green] = [contrastRatio('#14130F', tint), contrastRatio('#075543', tint)];
    assert.ok(ink >= 7 && green >= 4.5, `${color} gives ${tint}: Ink ${ink}, Green ${green}`);
    assert.ok(Math.min(ink / 7, green / 4.5) < 1.03, `${color} gives ${tint}, which is lighter than it must be`);
  }
});

test('a tint keeps the hue of its color', () => {
  const [r, g, b] = [1, 3, 5].map(at => parseInt(lightTint('#202e70').slice(at, at + 2), 16)) as [number, number, number];
  assert.ok(b > r && b > g);
});

test('a color that is light enough stays as it is', () => {
  assert.equal(lightTint('#ebe5ed'), '#EBE5ED');
  assert.equal(lightTint('#FBFAF6'), '#FBFAF6');
});
