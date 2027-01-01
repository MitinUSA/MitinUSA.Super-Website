// Which pages a build has. A page, its menu entry and every link to it exist only when there is something to
// show on it (design document 4.11). built-pages.ts asks this for the records of the build that is running.
import { categoriesWithContent, visible, type Brand, type BuildMode, type Product, type Series } from './catalog.ts';
import { wallByFamily } from './palette.ts';
import { pageTexts, type Text } from './texts.ts';

export type PageId = 'products' | 'sparkling-water' | 'kitkat' | 'ramen' | 'brands' | 'about' | 'wholesale' | 'contact' | 'privacy';

export interface Content { series: Series[]; products: Product[]; brands: Brand[]; texts: Text[] }

export const ADDRESS: Record<PageId, string> = {
  products: '/products/',
  'sparkling-water': '/products/sparkling-water/',
  kitkat: '/products/kitkat/',
  ramen: '/products/ramen/',
  brands: '/brands/',
  about: '/about/',
  wholesale: '/wholesale/',
  contact: '/contact/',
  privacy: '/privacy/',
};

/** The page files that exist so far. A page is added here only once its file is there. */
export const EXISTING: readonly PageId[] = ['products', 'sparkling-water', 'kitkat', 'ramen', 'brands', 'about', 'wholesale', 'contact', 'privacy'];

/** The walls of About and Contact in a build that has no series to show there. */
export const BARE_WALLS = { about: wallByFamily('green').room, contact: wallByFamily('sky').room };

const FEWEST_BRANDS = 2;
/** The page of each category. */
export const CATEGORY_PAGE = { 'high-up': 'sparkling-water', kitkat: 'kitkat', ramen: 'ramen' } as const;

/** The brands this build shows: visible, and named by at least one record it shows. In the brand records' order. */
export function shownBrands({ series, products, brands }: Content, mode: BuildMode): Brand[] {
  const named = new Set(visible([...series, ...products], mode).map(({ brand }) => brand));
  return visible(brands, mode).filter(({ name }) => named.has(name));
}

/** The pages this build has, among `existing`. */
export function pagesBuilt(content: Content, mode: BuildMode, existing: readonly PageId[] = EXISTING): Set<PageId> {
  const filled: PageId[] = [
    'products', 'wholesale', 'contact',
    ...categoriesWithContent(content.series, content.products, mode).map(category => CATEGORY_PAGE[category]),
    ...(shownBrands(content, mode).length >= FEWEST_BRANDS ? ['brands' as const] : []),
    ...(['about', 'privacy'] as const).filter(page => pageTexts(content.texts, page, mode).length > 0),
  ];
  return new Set(filled.filter(page => existing.includes(page)));
}
