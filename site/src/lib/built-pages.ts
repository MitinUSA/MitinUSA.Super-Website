// The pages of the build that is running, for the parts every page has: the menus, the footer, the inquiry
// list and the "Start an inquiry" buttons. It reads the records, so it needs Astro; the rules are in site-pages.ts.
import { getCollection } from 'astro:content';
import { mode, type Category } from './catalog.ts';
import { ADDRESS, CATEGORY_PAGE, pagesBuilt, type PageId } from './site-pages.ts';

async function read(): Promise<ReadonlySet<PageId>> {
  const [series, products, brands, texts] = await Promise.all([
    getCollection('series'), getCollection('products'), getCollection('brands'), getCollection('texts'),
  ]);
  return pagesBuilt({
    series: series.map(({ data }) => data),
    products: products.map(({ data }) => data),
    brands: brands.map(({ data }) => data),
    texts: texts.map(({ data }) => data),
  }, mode());
}

let pages: Promise<ReadonlySet<PageId>> | undefined;
/** Reads the records once, however many pages ask. */
export const builtPages = () => pages ??= read();

/** The address of a category's own page. Nothing when the build does not have it. */
export async function categoryPage(category: Category): Promise<string | undefined> {
  const page = CATEGORY_PAGE[category];
  return (await builtPages()).has(page) ? ADDRESS[page] : undefined;
}

/**
 * What the file of a page returns in a build that does not have it: Astro writes no file for an empty answer.
 * Not a 404, because Astro would write the "Not found" page in its place once the site has one.
 */
export const noPage = () => new Response(null, { status: 204 });

/** Where an inquiry is written and sent. Nothing as long as the build has no Wholesale page; the inquiry list then takes its place. */
export const inquiryPage = async () => (await builtPages()).has('wholesale') ? ADDRESS.wholesale : undefined;
