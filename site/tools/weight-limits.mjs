// How much a page of the preview may load (design document 4.10), counted as a web host sends it, and what is
// wrong with a measurement.

/** The pages of the catalog, and the others that have the same limits. */
const AS_CATALOG = [
  'products/index.html', 'products/sparkling-water/index.html', 'products/kitkat/index.html', 'products/ramen/index.html',
  'brands/index.html', 'about/index.html', 'wholesale/index.html', 'contact/index.html', 'privacy/index.html',
];

/** Every limit there is, in bytes. */
export const LIMITS = [
  ...AS_CATALOG.flatMap(address => [
    { address, phone: false, firstScreen: false, max: 2_500_000 },
    { address, phone: true, firstScreen: false, max: 1_500_000 },
  ]),
  { address: 'index.html', phone: false, firstScreen: true, max: 2_000_000 },
  { address: 'index.html', phone: true, firstScreen: true, max: 1_200_000 },
  { address: 'index.html', phone: false, firstScreen: false, max: 8_000_000 },
  { address: 'index.html', phone: true, firstScreen: false, max: 4_000_000 },
];

/** A phone's screen has two or three dots to a pixel, and picks its pictures by that. The limits hold for both. */
const PHONE_RATIOS = [2, 3];

/** What to measure for these limits: a desktop once, a phone at each ratio. */
export const measurements = limits => limits.flatMap(limit => (limit.phone ? PHONE_RATIOS : [1]).map(ratio => ({ ...limit, ratio })));

export const sum = requests => requests.reduce((total, { bytes }) => total + bytes, 0);

/** The request that brought the 3D program (three.js, src/scripts/three-parts.js), once it has come whole. */
export const viewerProgram = requests =>
  requests.find(({ url, ended, failed, bytes }) => /\/three-parts\.[^/]*js$/.test(url) && ended && !failed && bytes > 0);

/**
 * What is wrong with a measurement, in words. The 3D program is the largest file of a page with a can stage
 * and comes late, so a measurement without it was taken too early and says nothing about the limit.
 */
export function weightFaults({ requests, hasStage, max }) {
  const found = [];
  if (hasStage && !viewerProgram(requests)) found.push('the page has a can stage, but its 3D program was not loaded, so this is not the whole weight');
  if (sum(requests) > max) found.push(`over the limit of ${max.toLocaleString('en-US')} bytes`);
  return found;
}
