import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { brandEntries, waits } from '../../src/lib/brands.ts';
import type { Brand, Product, Series, Status } from '../../src/lib/catalog.ts';
import { partnerOf, wallByFamily } from '../../src/lib/palette.ts';

function records<T>(kind: string): T[] {
  const folder = new URL(`../../src/content/${kind}/`, import.meta.url);
  return readdirSync(folder).map(file => JSON.parse(readFileSync(new URL(file, folder), 'utf8')) as T);
}
const real = { brands: records<Brand>('brands'), series: records<Series>('series'), products: records<Product>('products') };

const wall = (family: string) => wallByFamily(family).room;
const brand = (name: string, status: Status = 'confirmed'): Brand => ({ id: name.toLowerCase(), name, status });
const series = (order: number, family: string, more: Partial<Series> = {}): Series =>
  ({ id: `series-${order}`, category: 'high-up', brand: 'Moon', family: 'Test', name: `Series ${order}`, order, status: 'confirmed', room: wall(family), pictures: [], ...more });
const product = (category: Product['category'], name: string, order: number, family: string, more: Partial<Product> = {}): Product =>
  ({ id: `${category}-${order}`, category, brand: name, name: `${name} ${order}`, order, status: 'confirmed', room: wall(family), pictures: [], ...more });

test('the preview has one entry for each brand, in the order of the catalog, with its records and its address', () => {
  const entries = brandEntries(real.brands, real.series, real.products, 'preview');
  assert.deepEqual(entries.map(({ brand, records, href }) => [brand.name, records.length, href]), [
    ['High Up', 24, '/products/sparkling-water/'],
    ['KitKat Japan', 10, '/products/kitkat/'],
    ['OTOKI', 3, '/products/ramen/#otoki'],
    ['Paldo', 4, '/products/ramen/#paldo'],
    ['Nongshim', 1, '/products/ramen/#nongshim'],
  ]);
  for (const { brand, records } of entries) {
    assert.ok(records.every(record => record.brand === brand.name));
    assert.deepEqual(records, records.toSorted((a, b) => a.order - b.order));
  }
});

test('no two brands in a row have the same wall', () => {
  const rooms = brandEntries(real.brands, real.series, real.products, 'preview').map(({ room }) => room);
  assert.equal(rooms.length, 5);
  for (const [i, room] of rooms.slice(1).entries()) assert.notEqual(room, rooms[i]);
});

test("a brand takes the wall of its first record that is not the wall before", () => {
  const brands = [brand('Moon'), brand('Star'), brand('Sun')];
  const rooms = (...products: Product[]) => brandEntries(brands, [series(1, 'sky'), series(2, 'lime')], products, 'public').map(({ room }) => room);
  assert.deepEqual(rooms(product('ramen', 'Star', 1, 'sky'), product('ramen', 'Star', 2, 'pink'), product('ramen', 'Sun', 3, 'sky')), [wall('sky'), wall('pink'), wall('sky')]);
});

test('one yellow High Up series and one yellow KitKat confirmed: the second brand takes the partner of yellow', () => {
  const yellow = wall('yellow');
  const pick = <T extends Series | Product>(all: T[]) => ({ ...all.find(({ room }) => room === yellow)!, status: 'confirmed' as const });
  const brands = real.brands.map(one => ({ ...one, status: 'confirmed' as const }));
  const entries = brandEntries(brands, [pick(real.series)], [pick(real.products.filter(({ category }) => category === 'kitkat'))], 'public');
  assert.deepEqual(entries.map(({ brand, room }) => [brand.name, room]), [['High Up', yellow], ['KitKat Japan', partnerOf(yellow).room]]);
  assert.notEqual(entries[0]!.room, entries[1]!.room);
});

test('with every record on one wall each brand still differs from the wall the brand before really got', () => {
  const brands = [brand('Moon'), brand('Star'), brand('Sun')];
  for (const family of ['yellow', 'violet', 'green']) {
    const entries = brandEntries(brands, [series(1, family)], [product('ramen', 'Star', 2, family), product('ramen', 'Sun', 3, family)], 'public');
    assert.deepEqual(entries.map(({ room }) => room), [wall(family), partnerOf(wall(family)).room, wall(family)]);
  }
  // The third brand has only the partner's wall, which the second got.
  const last = brandEntries(brands, [series(1, 'yellow')], [product('ramen', 'Star', 2, 'yellow'), product('ramen', 'Sun', 3, 'violet')], 'public');
  assert.deepEqual(last.map(({ room }) => room), [wall('yellow'), wall('violet'), partnerOf(wall('violet')).room]);
});

test('a brand waits for the owner when it is on hold, or when any record of it that is shown is', () => {
  const [moon, star] = [brand('Moon'), brand('Star', 'hold')];
  assert.equal(waits({ brand: moon, records: [series(1, 'sky'), series(2, 'lime')] }), false);
  assert.equal(waits({ brand: moon, records: [series(1, 'sky'), series(2, 'lime', { status: 'hold' })] }), true);
  assert.equal(waits({ brand: star, records: [series(1, 'sky')] }), true);
});

test('High Up comes first, then KitKat, then the ramen brands by their first product, whatever the order of the brand records and the numbers', () => {
  const brands = [brand('Zed'), brand('Abc'), brand('Kit'), brand('Moon')];
  const products = [product('ramen', 'Abc', 3, 'sky'), product('ramen', 'Zed', 2, 'lime'), product('kitkat', 'Kit', 9, 'pink')];
  assert.deepEqual(brandEntries(brands, [series(20, 'green')], products, 'public').map(({ brand }) => brand.name), ['Moon', 'Kit', 'Zed', 'Abc']);
});

test('a brand with no record to show is left out, and a record that waits is not among those of its brand', () => {
  const brands = [brand('Moon'), brand('Star'), brand('Nobody'), brand('Sun', 'hold')];
  const entries = brandEntries(brands, [series(1, 'sky', { status: 'hold' }), series(2, 'lime')],
    [product('ramen', 'Star', 3, 'pink', { status: 'hold' }), product('ramen', 'Sun', 4, 'aqua')], 'public');
  assert.deepEqual(entries.map(({ brand, records, room }) => [brand.name, records.map(({ id }) => id), room]), [['Moon', ['series-2'], wall('lime')]]);
  assert.deepEqual(brandEntries(brands, [], [], 'preview'), []);
});

test('with nothing confirmed the public build has no entry', () => {
  const held = <T extends { status: Status }>(all: T[]) => all.map(record => ({ ...record, status: 'hold' as const }));
  assert.deepEqual(brandEntries(held(real.brands), held(real.series), held(real.products), 'public'), []);
});
