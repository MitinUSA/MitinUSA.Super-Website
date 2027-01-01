// What the Brands page shows: one entry for each brand, with its records, its wall and the way to them in the
// catalog.
import { catalogGroups, groupId, type Brand, type BuildMode, type Product, type Series } from './catalog.ts';
import { ADDRESS, CATEGORY_PAGE, shownBrands } from './site-pages.ts';

export interface BrandEntry {
  brand: Brand;
  /** What this build shows of it, in order. Never empty. */
  records: (Series | Product)[];
  /** Its wall on the page. */
  room: string;
  /** The address of its records: the page of their category, and for a ramen brand its group there. */
  href: string;
}

/**
 * One entry for each of the brands this build shows (shownBrands in site-pages.ts): High Up, KitKat Japan, then
 * the ramen brands as the catalog lists them. Two in a row get different walls: a brand takes that of its first
 * record whose wall is not the brand before's. If all its records have that one wall, it takes it all the same.
 */
export function brandEntries(brands: Brand[], series: Series[], products: Product[], mode: BuildMode): BrandEntry[] {
  const shown = shownBrands({ series, products, brands, texts: [] }, mode);
  const named = Map.groupBy(catalogGroups(series, products, 'all', mode).flatMap(({ items }) => items), ({ brand }) => brand);
  const entries: BrandEntry[] = [];
  for (const [name, records] of named) {
    const brand = shown.find(brand => brand.name === name);
    if (!brand) continue;
    const [first] = records as [Series | Product];
    const before = entries.at(-1)?.room;
    // tools/check-rooms.mjs stops the build when a record has no wall.
    const room = (records.find(({ room }) => room !== before) ?? first).room!;
    const page = ADDRESS[CATEGORY_PAGE[first.category]];
    entries.push({ brand, records, room, href: first.category === 'ramen' ? `${page}#${groupId(name)}` : page });
  }
  return entries;
}
