import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Brand, Product, Series, Status } from '../../src/lib/catalog.ts';
import { footItems, navItems } from '../../src/lib/nav.ts';
import { wallOf } from '../../src/lib/palette.ts';
import { ADDRESS, BARE_WALLS, EXISTING, pagesBuilt, shownBrands, type Content, type PageId } from '../../src/lib/site-pages.ts';
import type { Text } from '../../src/lib/texts.ts';

const ALL = Object.keys(ADDRESS) as PageId[];
const ALWAYS = ['contact', 'products', 'wholesale'];

const series = (brand: string, status: Status = 'hold'): Series =>
  ({ id: 'moon', category: 'high-up', brand, family: 'Test', name: 'Moon', order: 1, status, pictures: [] });
const product = (category: Product['category'], brand: string, status: Status = 'hold'): Product =>
  ({ id: `${category}-01`, category, brand, name: 'Test', order: 1, status, pictures: [] });
const brand = (name: string, status: Status = 'hold'): Brand => ({ id: name.toLowerCase(), name, status });
const text = (page: Text['page'], status: Status = 'hold'): Text => ({ id: `${page}-01`, page, order: 1, body: 'x', status, source: 'test' });

/** One record of everything, all on hold, with what a test changes. */
const content = (change: Partial<Content> = {}): Content => ({
  series: [series('High Up')],
  products: [product('kitkat', 'KitKat'), product('ramen', 'Paldo')],
  brands: [brand('High Up'), brand('KitKat'), brand('Paldo')],
  texts: [text('about'), text('privacy')],
  ...change,
});
const built = (change?: Partial<Content>) => [...pagesBuilt(content(change), 'public', ALL)].sort();

test('with nothing confirmed the public build has Products, Wholesale and Contact, and the preview has every page', () => {
  assert.deepEqual(built(), ALWAYS);
  assert.deepEqual([...pagesBuilt(content(), 'preview', ALL)].sort(), [...ALL].sort());
});

test('About and Privacy need one text that may be shown', () => {
  assert.deepEqual(built({ texts: [text('about', 'confirmed'), text('privacy')] }), ['about', ...ALWAYS]);
  assert.deepEqual(built({ texts: [text('about'), text('privacy', 'confirmed')] }), [...ALWAYS.slice(0, 1), 'privacy', ...ALWAYS.slice(1)]);
});

test('Brands needs two confirmed brands that a confirmed record names', () => {
  const brands = [brand('High Up', 'confirmed'), brand('KitKat'), brand('Paldo', 'confirmed')];
  const one = { brands, series: [series('High Up', 'confirmed')] };
  assert.deepEqual(shownBrands(content(one), 'public').map(({ name }) => name), ['High Up']);
  assert.ok(!built(one).includes('brands'));
  const two = { ...one, products: [product('ramen', 'Paldo', 'confirmed'), product('kitkat', 'KitKat', 'confirmed')] };
  assert.deepEqual(shownBrands(content(two), 'public').map(({ name }) => name), ['High Up', 'Paldo']);
  assert.ok(built(two).includes('brands'));
});

test("the brands come in the order of the brand records, and one no record names is not shown in the preview either", () => {
  const brands = [brand('Paldo'), brand('Nobody'), brand('High Up')];
  assert.deepEqual(shownBrands(content({ brands }), 'preview').map(({ name }) => name), ['Paldo', 'High Up']);
});

test('a category has its page when one of its records may be shown', () => {
  assert.deepEqual(built({ products: [product('kitkat', 'KitKat'), product('ramen', 'Paldo', 'confirmed')] }), ['contact', 'products', 'ramen', 'wholesale']);
  assert.ok(built({ series: [series('High Up', 'confirmed')] }).includes('sparkling-water'));
});

test('without a list of its own it never names a page whose file does not exist yet', () => {
  for (const mode of ['public', 'preview'] as const) {
    assert.deepEqual([...pagesBuilt(content(), mode)].filter(id => !EXISTING.includes(id)), []);
  }
});

test('the menu and the footer keep their order and leave out what is not built', () => {
  const labels = (items: { label: string }[]) => items.map(({ label }) => label);
  const every = new Set(ALL);
  assert.deepEqual(navItems(every), [
    { label: 'Products', href: '/products/' }, { label: 'Brands', href: '/brands/' },
    { label: 'About', href: '/about/' }, { label: 'Wholesale', href: '/wholesale/' },
  ]);
  assert.deepEqual(footItems(every), [...navItems(every), { label: 'Contact', href: '/contact/' }, { label: 'Privacy', href: '/privacy/' }]);
  const few = new Set<PageId>(['privacy', 'wholesale', 'products', 'ramen']);
  assert.deepEqual(labels(navItems(few)), ['Products', 'Wholesale']);
  assert.deepEqual(labels(footItems(few)), ['Products', 'Wholesale', 'Privacy']);
  assert.deepEqual(footItems(new Set()), []);
});

test('About and Contact have a wall of their own for a build without a series', () => {
  assert.equal(wallOf(BARE_WALLS.about)?.family, 'green');
  assert.equal(wallOf(BARE_WALLS.contact)?.family, 'sky');
});
