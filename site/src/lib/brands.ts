// What the Brands page shows: one entry for each brand, with its records, its wall and the way to them in the
// catalog.
import { catalogGroups, groupId, type Brand, type BuildMode, type Product, type Series } from './catalog.ts';
import { partnerOf } from './palette.ts';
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
 * the ramen brands as the catalog lists them. Two in a row never get the same wall: a brand takes that of its
 * first record whose wall is not the one the brand before got, and when all its records have that one, its partner.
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
    const other = records.find(({ room }) => room !== before);
    // tools/check-rooms.mjs stops the build when a record has no wall.
    const room = other ? other.room! : partnerOf(before!).room;
    const page = ADDRESS[CATEGORY_PAGE[first.category]];
    entries.push({ brand, records, room, href: first.category === 'ramen' ? `${page}#${groupId(name)}` : page });
  }
  return entries;
}

/** Whether something on the brand's wall waits for the owner: the brand itself, or a record it counts or shows. */
export const waits = ({ brand, records }: Pick<BrandEntry, 'brand' | 'records'>): boolean =>
  [brand, ...records].some(({ status }) => status === 'hold');
