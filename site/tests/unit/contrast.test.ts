import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRoom, colorDistance, contrastRatio } from '../../src/lib/contrast.ts';

test('contrast', () => {
  assert.equal(Math.round(contrastRatio('#000000', '#FFFFFF')), 21);
});

test('contrast is the same both ways round and is not rounded', () => {
  assert.equal(contrastRatio('#075543', '#8FD0FF'), contrastRatio('#8FD0FF', '#075543'));
  assert.equal(contrastRatio('#8FD0FF', '#8FD0FF'), 1);
  // #777777 on white is the well-known near miss: 4.48, not 4.5.
  assert.ok(Math.abs(contrastRatio('#777777', '#FFFFFF') - 4.478) < 0.001);
});

test('a room passes when it is a wall of the table with its own lettering', () => {
  const violet = checkRoom('#D2ACFF', '#5F3289');
  assert.equal(violet.pass, true);
  assert.equal(violet.known, true);
  assert.equal(violet.ink, contrastRatio('#14130F', '#D2ACFF'));
  assert.equal(violet.lettering, contrastRatio('#5F3289', '#D2ACFF'));
});

test('a room that is no wall does not pass, however well it reads', () => {
  const pale = checkRoom('#D3C5DF', '#43264A');
  assert.ok(pale.ink >= 7 && pale.lettering >= 4.5);
  assert.equal(pale.known, false);
  assert.equal(pale.pass, false);
});

test("a wall with another wall's lettering does not pass", () => {
  const mixed = checkRoom('#D2ACFF', '#675702');
  assert.equal(mixed.known, false);
  assert.equal(mixed.pass, false);
});

test('a color is no distance from itself, and nearer to its neighbor than to its opposite', () => {
  assert.equal(colorDistance('#FFE25C', '#ffe25c'), 0);
  assert.ok(Math.abs(colorDistance('#000000', '#FFFFFF') - 1) < .001);
  assert.ok(colorDistance('#FFE25C', '#FFB877') < colorDistance('#FFE25C', '#AAB9FF'));
});
