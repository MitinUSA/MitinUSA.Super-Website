// The pages of the build that is running, for the parts every page has: the menus, the footer, the inquiry
// list and the "Start an inquiry" buttons. It reads the records, so it needs Astro; the rules are in site-pages.ts.
import { getCollection } from 'astro:content';
import { mode } from './catalog.ts';
import { ADDRESS, pagesBuilt, type PageId } from './site-pages.ts';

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

/** Where an inquiry is written and sent. Nothing as long as the build has no Wholesale page; the inquiry list then takes its place. */
export const inquiryPage = async () => (await builtPages()).has('wholesale') ? ADDRESS.wholesale : undefined;
