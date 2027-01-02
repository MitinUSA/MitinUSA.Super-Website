// The page types the matrix and accessibility tests go through, and how a test looks at a whole page.
import { readdirSync, readFileSync } from 'node:fs';
import { expect, type Locator, type Page } from '@playwright/test';
import sharp from 'sharp';
import { tileCans } from '../../src/lib/cans.ts';
import {
  heroSeries, seriesPage as seriesAddress, seriesState, smallPicture, toConfirm, visible, type Brand, type Picture, type Product, type SeriesState, type Series,
} from '../../src/lib/catalog.ts';
import { ADDRESS, pagesBuilt, type Content } from '../../src/lib/site-pages.ts';
import type { Text } from '../../src/lib/texts.ts';
import { PHONE } from './browser.ts';

// The first 3D frame is slow here: these machines draw WebGL without a graphics card.
export const FIRST_FRAME = 45_000;

/** The records of one kind: "series", "products", "brands" or "texts". */
export function records<T>(name: string): T[] {
  const folder = new URL(`../../src/content/${name}/`, import.meta.url);
  return readdirSync(folder).map(file => JSON.parse(readFileSync(new URL(file, folder), 'utf8')) as T);
}
/** The same in the order the site lists them. Brands have none. */
export const orderedRecords = <T extends Series | Product>(name: string) => records<T>(name).sort((a, b) => a.order - b.order);

/** "#FFB877" as the browser writes a computed color. */
export const rgb = (hex: string) => `rgb(${[1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16)).join(', ')})`;
/** The wall of the page as it is at this moment. */
export const roomColor = (page: Page) => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--room'));
/** How far the page can be scrolled sideways. */
export const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** All of them, as site-pages.ts asks for them. */
export const CONTENT: Content = {
  series: orderedRecords<Series>('series'), products: orderedRecords<Product>('products'), brands: records<Brand>('brands'), texts: records<Text>('texts'),
};
const { series } = CONTENT;
/** The first series of a state: every design cut out, only some, or a lineup photo alone. */
export const seriesOf = (state: SeriesState) => series.find(item => seriesState(item, 'preview') === state)!;

export interface PageType {
  name: string;
  address: string;
  /** Its first screen has a can that turns 3D. */
  can?: boolean;
  /** Opens the catalog as someone who chose the buyer list before. */
  buyers?: boolean;
}
const seriesPage = (state: SeriesState, can: boolean): PageType =>
  ({ name: `a series page, ${state}`, address: `products/sparkling-water/${seriesOf(state).id}/index.html`, can });

export const PAGES: PageType[] = [
  { name: 'Home', address: 'index.html', can: true },
  { name: 'Products, Explore', address: 'products/index.html' },
  { name: 'Products, Buyer list', address: 'products/index.html', buyers: true },
  { name: 'the High Up page', address: 'products/sparkling-water/index.html' },
  { name: 'the KitKat page', address: 'products/kitkat/index.html' },
  { name: 'the ramen page', address: 'products/ramen/index.html' },
  { name: 'Brands', address: 'brands/index.html' },
  { name: 'About', address: 'about/index.html' },
  { name: 'Wholesale', address: 'wholesale/index.html' },
  { name: 'Contact', address: 'contact/index.html' },
  { name: 'Privacy', address: 'privacy/index.html' },
  { name: 'Not found', address: '404.html' },
  seriesPage('full', true),
  seriesPage('partial', true),
  seriesPage('lineup', false),
  { name: 'the style guide', address: 'styleguide/index.html' },
];
/** The page of every series the preview has one for. */
export const SERIES_PAGES: PageType[] = series.flatMap(({ id, name }, at) => seriesAddress(series[at]!, 'preview')
  ? [{ name: `the page of ${name}`, address: `products/sparkling-water/${id}/index.html` }] : []);
/**
 * Every page the public build must have for the records as they are, and no other (design document 4.11). Each
 * is named by its address.
 */
export const PUBLIC_PAGES: PageType[] = [
  { name: '/', can: heroSeries(series, 'public').length > 0 },
  ...[...pagesBuilt(CONTENT, 'public')].map(page => ({ name: ADDRESS[page] })),
  ...visible(series, 'public').flatMap(item => {
    const name = seriesAddress(item, 'public');
    return name ? [{ name, can: seriesState(item, 'public') !== 'lineup' }] : [];
  }),
  { name: '/404.html' },
].map(page => ({ ...page, address: page.name.slice(1).replace(/(^|\/)$/, '$1index.html') }));

/** Whether the preview says "to confirm" where these stand. */
export const waits = (shown: Parameters<typeof toConfirm>[0]) => toConfirm(shown, 'preview');
/** The pictures on the card of a series or a product in the preview. */
export const cardPictures = (item: Series | Product): Picture[] => item.category === 'high-up'
  ? tileCans(item, 'preview').map(({ picture }) => picture) : [smallPicture(item, 'preview')].filter(picture => picture !== undefined);
const TAG = 'to confirm';
/** This place says "to confirm" once, where it can be seen, when something that stands there waits, and else not at all. */
export async function expectTag(place: Locator, shown: Parameters<typeof toConfirm>[0]): Promise<void> {
  const tag = place.getByText(TAG, { exact: true });
  await expect(tag).toHaveCount(waits(shown) ? 1 : 0);
  if (waits(shown)) await expect(tag).toBeVisible();
}
/** How often each of these places says it where it can be seen. */
export const tagsIn = (places: Locator) => places.evaluateAll((all, words) => all.map(place =>
  [...place.querySelectorAll('.to-confirm')].filter(tag => tag.checkVisibility() && tag.textContent === words).length), TAG);

export async function open(page: Page, { address, buyers }: PageType, base = ''): Promise<void> {
  if (buyers) await page.addInitScript(() => sessionStorage.setItem('mitin.catalog-view', 'rows'));
  await page.goto(base + address);
}

/** Scrolls to the end in steps, as a person would, and waits there for every picture that came near. Then back to the top. */
export async function scrollThrough(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const frame = () => new Promise(requestAnimationFrame);
    let before = -1;
    while (scrollY > before) {
      before = scrollY;
      scrollBy({ top: innerHeight / 2, behavior: 'instant' });
      await frame();
      await frame();
    }
    // A picture in a hidden part never loads. One further along a row that scrolls sideways comes in WebKit only once the
    // row is scrolled, and until then its decode() never answers: such a picture is asked for here.
    const shown = [...document.images].filter(img => img.checkVisibility());
    for (const img of shown) if (!img.complete) img.loading = 'eager';
    await Promise.all(shown.map(img => img.decode().catch(() => {})));
    await Promise.all(document.getAnimations().filter(({ timeline }) => timeline === document.timeline).map(({ finished }) => finished.catch(() => {})));
    scrollTo({ top: 0, behavior: 'instant' });
    await frame();
    await frame();
  });
}

/**
 * The windows in which a list's pictures are checked for sharpness: a phone at both densities, and a narrow
 * window that is no phone.
 */
export const PHONES = [2, 3].map(ratio => ({ viewport: { width: 390, height: 844 }, deviceScaleFactor: ratio, ...PHONE }));
export const NARROW_WINDOW = { viewport: { width: 600, height: 800 }, deviceScaleFactor: 1 };
/**
 * The fewest dots for each pixel that a picture may have there which is itself too small for the number asked
 * for. The two there are, lineup photos 603 and 604 px wide, have 1.354 and .868 on the two cans in the middle
 * of their tile, which are the larger ones: a larger photo is the only way to more.
 */
export const LEAST_DOTS = { phone: 1.35, narrow: .86 };

/**
 * Every picture a list can show, by its file's name without its ending, and its own width. Not the cartons: no
 * list shows one, and some are named like a lineup photo.
 */
const ownWidths = new Map([...records<Series>('series'), ...records<Product>('products')]
  .flatMap(({ pictures }) => pictures.filter(({ kind }) => kind !== 'carton').map(({ file, width }) => [file.replace(/^.*\/|\.\w+$/g, ''), width])));

/**
 * How sharp these pictures are: the dots of the file the browser took for each CSS pixel the picture is
 * painted at, which for one fitted inside its box is less than the box. `whole`: the file is as wide as the
 * picture on record, so there is no sharper one. Scroll through the page first.
 */
export async function sharpness(pictures: Locator) {
  const found = await pictures.evaluateAll(all => Promise.all((all as HTMLImageElement[]).map(async img => {
    const file = new Image();
    file.src = img.currentSrc;
    await file.decode();
    // Not the bounding box: a picture that is turned a little has a larger one.
    const { width, height, objectFit } = getComputedStyle(img);
    const [w, h] = [parseFloat(width), parseFloat(height)];
    const painted = objectFit === 'contain' ? Math.min(w, h * file.naturalWidth / file.naturalHeight) : w;
    return { name: new URL(img.currentSrc).pathname.split('/').at(-1)!.split('.')[0]!, width: file.naturalWidth, dots: file.naturalWidth / painted };
  })));
  return found.map(({ name, width, dots }) => ({ name, dots, whole: width === ownWidths.get(name) }));
}
type Sharpness = Awaited<ReturnType<typeof sharpness>>;
/** Those with fewer dots than asked for, though there is a sharper file, or with fewer than any picture may have. */
export const tooSoft = (found: Sharpness, dots: number, least: number) =>
  found.filter(picture => picture.dots < (picture.whole ? least : dots));
/** The names of those with fewer dots than asked for because the picture on record is itself that small. A test says which these may be. */
export const excused = (found: Sharpness, dots: number) =>
  [...new Set(found.filter(picture => picture.dots < dots && picture.whole).map(({ name }) => name))].sort();

/** Where the pack is in its picture, in parts of the picture's width and height. */
export interface PackEdges { left: number; right: number; top: number; bottom: number }
const packs = new Map<string, Promise<PackEdges>>();
/** The edges of the pack itself: these pictures have empty ones. */
export function packEdges(file: string): Promise<PackEdges> {
  if (!packs.has(file)) {
    const picture = sharp(readFileSync(new URL(`../../src/pictures/${file}`, import.meta.url)));
    packs.set(file, picture.metadata().then(async ({ width, height }) => {
      const { info } = await picture.trim().toBuffer({ resolveWithObject: true });
      // sharp counts what it cut off at the left and the top as negative.
      const [left, top] = [-info.trimOffsetLeft!, -info.trimOffsetTop!];
      return { left: left / width!, right: (left + info.width) / width!, top: top / height!, bottom: (top + info.height) / height! };
    }));
  }
  return packs.get(file)!;
}
/** How much of the height of a pack's picture is pack. */
const packShare = async (file: string) => { const { top, bottom } = await packEdges(file); return bottom - top; };

/**
 * A tile's field: its wall, its band and how much of its height the tallest product fills, and the lowest (`least`). A can is cut out
 * at its own edges, so its box is the can. `packFiles`: the files of the packs it shows, in order.
 */
export async function tile(field: Locator, packFiles: string[] = []) {
  const { products, ...rest } = await field.evaluate(el => {
    const wall = el.getBoundingClientRect();
    const { backgroundColor, backgroundImage } = getComputedStyle(el);
    return {
      wall: backgroundColor,
      band: backgroundImage,
      products: [...el.querySelectorAll('.cut, img:not(.cut img)')].map(product => {
        const { width, height, top, bottom } = product.getBoundingClientRect();
        // Not for a picture that is turned a little, whose box is larger than itself.
        const turned = getComputedStyle(product).rotate !== 'none';
        return { width, height: turned ? 0 : height / wall.height, inside: top >= wall.top && bottom <= wall.bottom };
      }),
    };
  });
  const shares = await Promise.all(products.map(async ({ height }, i) => height * (packFiles[i] ? await packShare(packFiles[i]) : 1)));
  return { ...rest, share: Math.max(...shares), least: Math.min(...shares), inside: products.every(({ inside }) => inside), count: products.length };
}

/**
 * The links and buttons that are lower than 44 px. Nothing is left out: today there is no exception. One
 * that is needed must be named here with its reason.
 */
export const tooLow = (within: Locator) => within.locator('a, button').evaluateAll(all => all
  .filter(el => el.checkVisibility({ visibilityProperty: true }))
  .map(el => ({ words: el.ariaLabel ?? el.textContent!.trim(), height: el.getBoundingClientRect().height }))
  // Heights of 44 px come out a hair under when the page is drawn at a fraction of a pixel.
  .filter(({ height }) => height < 43.99));

/**
 * The line of a lettering that stands directly above the product, and how low its letters reach on the
 * page: the tails of letters like y are measured, not the line's box.
 */
export const lastLine = (lettering: Locator) => lettering.evaluate(el => {
  const context = document.createElement('canvas').getContext('2d')!;
  const texts = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const pieces: { text: string; bottom: number; ink: number }[] = [];
  while (texts.nextNode()) {
    const node = texts.currentNode, text = node.textContent!.trim();
    if (!text) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    const { bottom } = range.getBoundingClientRect();
    const { fontWeight, fontSize, fontFamily } = getComputedStyle(node.parentElement!);
    context.font = `${fontWeight} ${fontSize} ${fontFamily}`;
    // The box of a text reaches from the font's ascent to its descent, whatever the line height is.
    const { fontBoundingBoxDescent, actualBoundingBoxDescent } = context.measureText(text);
    pieces.push({ text, bottom, ink: bottom - fontBoundingBoxDescent + actualBoundingBoxDescent });
  }
  const lowest = Math.max(...pieces.map(({ bottom }) => bottom));
  const last = pieces.filter(({ bottom }) => lowest - bottom < 2);
  return { text: last.map(({ text }) => text).join(' '), ink: Math.max(...last.map(({ ink }) => ink)) };
});
