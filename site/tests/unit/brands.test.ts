import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { brandEntries } from '../../src/lib/brands.ts';
import type { Brand, Product, Series, Status } from '../../src/lib/catalog.ts';
import { wallByFamily } from '../../src/lib/palette.ts';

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

test("a brand takes the wall of its first record that is not the wall before, or of its first when all are", () => {
  const brands = [brand('Moon'), brand('Star'), brand('Sun')];
  const rooms = (...products: Product[]) => brandEntries(brands, [series(1, 'sky'), series(2, 'lime')], products, 'public').map(({ room }) => room);
  assert.deepEqual(rooms(product('ramen', 'Star', 1, 'sky'), product('ramen', 'Star', 2, 'pink'), product('ramen', 'Sun', 3, 'sky')), [wall('sky'), wall('pink'), wall('sky')]);
  assert.deepEqual(rooms(product('ramen', 'Star', 1, 'sky')), [wall('sky'), wall('sky')]);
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
