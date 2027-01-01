import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LIMITS, measurements, weightFaults } from '../../tools/weight-limits.mjs';

const file = (url: string, bytes: number, more = {}) => ({ url, type: 'Script', bytes, ended: true, failed: false, ...more });
const PROGRAM = 'http://site.test/assets/three-parts.Ab_1.js';
const page = file('http://site.test/index.html', 400);
const EARLY = /3D program was not loaded/;

test('the limits are the six of the design document, and those of the catalog for each category page and the pages of text', () => {
  assert.deepEqual(LIMITS.map(({ address, phone, firstScreen, max }) => [address, phone ? 'phone' : 'desktop', firstScreen ? 'first screen' : 'whole', max]), [
    ['products/index.html', 'desktop', 'whole', 2_500_000], ['products/index.html', 'phone', 'whole', 1_500_000],
    ['products/sparkling-water/index.html', 'desktop', 'whole', 2_500_000], ['products/sparkling-water/index.html', 'phone', 'whole', 1_500_000],
    ['products/kitkat/index.html', 'desktop', 'whole', 2_500_000], ['products/kitkat/index.html', 'phone', 'whole', 1_500_000],
    ['products/ramen/index.html', 'desktop', 'whole', 2_500_000], ['products/ramen/index.html', 'phone', 'whole', 1_500_000],
    ['brands/index.html', 'desktop', 'whole', 2_500_000], ['brands/index.html', 'phone', 'whole', 1_500_000],
    ['about/index.html', 'desktop', 'whole', 2_500_000], ['about/index.html', 'phone', 'whole', 1_500_000],
    ['wholesale/index.html', 'desktop', 'whole', 2_500_000], ['wholesale/index.html', 'phone', 'whole', 1_500_000],
    ['contact/index.html', 'desktop', 'whole', 2_500_000], ['contact/index.html', 'phone', 'whole', 1_500_000],
    ['privacy/index.html', 'desktop', 'whole', 2_500_000], ['privacy/index.html', 'phone', 'whole', 1_500_000],
    ['index.html', 'desktop', 'first screen', 2_000_000], ['index.html', 'phone', 'first screen', 1_200_000],
    ['index.html', 'desktop', 'whole', 8_000_000], ['index.html', 'phone', 'whole', 4_000_000],
  ]);
});

test('a phone is measured with two and with three dots to a pixel, against the same limit', () => {
  const [desktop, phone] = LIMITS as [typeof LIMITS[number], typeof LIMITS[number]];
  assert.deepEqual(measurements([desktop, phone]), [{ ...desktop, ratio: 1 }, { ...phone, ratio: 2 }, { ...phone, ratio: 3 }]);
});

test('a page passes up to its limit and fails one byte above it', () => {
  const requests = [page, file('http://site.test/a.webp', 600)];
  assert.deepEqual(weightFaults({ requests, hasStage: false, max: 1000 }), []);
  assert.deepEqual(weightFaults({ requests, hasStage: false, max: 999 }), ['over the limit of 999 bytes']);
});

test('a page with a can stage does not pass without its whole 3D program, however little it weighs', () => {
  const faults = (...programs: object[]) => weightFaults({ requests: [page, ...programs] as ReturnType<typeof file>[], hasStage: true, max: 1000 });
  assert.deepEqual(faults(file(PROGRAM, 500)), []);
  for (const early of [[], [file(PROGRAM, 0, { ended: false })], [file(PROGRAM, 90, { failed: true })], [file('http://site.test/assets/can.Ab.js', 500)]]) {
    assert.equal(faults(...early).length, 1);
    assert.match(faults(...early)[0]!, EARLY);
  }
  assert.equal(faults(file(PROGRAM, 5000, { failed: true })).length, 2, 'both faults are said');
});
