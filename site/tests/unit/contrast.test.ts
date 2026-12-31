import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRoom, contrastRatio, lightTint } from '../../src/lib/contrast.ts';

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

test('a tint is light enough for Ink and MITIN Green, and no lighter than it must be', () => {
  // Dark, dark and warm, saturated: each has to be mixed with White.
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
  assert.equal(lightTint('#FFFFFF'), '#FFFFFF');
});
