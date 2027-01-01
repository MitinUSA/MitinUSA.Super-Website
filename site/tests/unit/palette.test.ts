import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contrastRatio } from '../../src/lib/contrast.ts';
import { WALLS, partnerOf, wallByFamily, wallOf, wallStyle } from '../../src/lib/palette.ts';

const INK = '#14130F';

// Written out again on purpose: these are the approved colors of the design document, section 4.2.
const APPROVED = [
  ['coral', '#FFA094', '#88241F', '#FED6D0', '#E5897D'],
  ['tangerine', '#FFB877', '#784401', '#FEE9D6', '#E6A05F'],
  ['yellow', '#FFE25C', '#675702', '#FFF8D6', '#E6C93E'],
  ['lime', '#CDEE58', '#506000', '#EFFFC8', '#B5D53A'],
  ['green', '#86E9A6', '#036A37', '#DAFFE3', '#6DD08F'],
  ['aqua', '#6FE3EC', '#02646B', '#D2FCFF', '#54CAD3'],
  ['sky', '#8FD0FF', '#015885', '#DAEFFF', '#77B8E6'],
  ['periwinkle', '#AAB9FF', '#3B448E', '#D8E0FE', '#93A1E6'],
  ['violet', '#D2ACFF', '#5F3289', '#EBDCFE', '#BA94E6'],
  ['pink', '#FF9CC8', '#841C55', '#FED7E6', '#E585B0'],
];

test('the ten walls are the approved ones, in the order of the design document', () => {
  assert.deepEqual(WALLS.map(({ family, room, deep, soft, floor }) => [family, room, deep, soft, floor]), APPROVED);
});

test('Ink can be read on every wall and floor, and the lettering on its wall', () => {
  for (const { family, room, deep, floor } of WALLS) {
    assert.ok(contrastRatio(INK, room) >= 7, `${family}: Ink on the wall`);
    assert.ok(contrastRatio(INK, floor) >= 7, `${family}: Ink on the floor`);
    assert.ok(contrastRatio(deep, room) >= 4.5, `${family}: lettering on the wall`);
  }
});

test('a wall is found by its color in any letter case, and no other color is a wall', () => {
  assert.equal(wallOf('#d2acff')?.family, 'violet');
  assert.equal(wallOf('#D2ACFF')?.family, 'violet');
  assert.equal(wallOf('#D3C5DF'), undefined);
  assert.equal(wallOf(undefined), undefined);
});

test('a wall is found by its family, and a family that is not there is refused by name', () => {
  for (const wall of WALLS) assert.equal(wallByFamily(wall.family), wall);
  assert.throws(() => wallByFamily('mauve'), /mauve/);
});

test('a wall color gives all four properties, and none gives the White page', () => {
  assert.equal(wallStyle('#FFE25C'), '--room:#FFE25C;--deep:#675702;--soft:#FFF8D6;--floor:#E6C93E');
  assert.equal(wallStyle(), '--room:#FFFFFF;--deep:#14130F;--soft:#FFFFFF;--floor:#EFEDE6');
});

test('a color that is no wall is refused by name, not painted as something else', () => {
  assert.throws(() => wallStyle('#D3C5DF'), /#D3C5DF/);
  assert.throws(() => partnerOf('#D3C5DF'), /#D3C5DF/);
});

test('every wall has a partner that a carton stands out against, and never itself', () => {
  const partners = Object.fromEntries(WALLS.map(({ family, room }) => [family, partnerOf(room).family]));
  assert.deepEqual(partners, {
    coral: 'aqua', tangerine: 'periwinkle', yellow: 'violet', lime: 'pink', green: 'pink',
    aqua: 'coral', sky: 'tangerine', periwinkle: 'yellow', violet: 'yellow', pink: 'green',
  });
  for (const [family, partner] of Object.entries(partners)) assert.notEqual(family, partner);
});
