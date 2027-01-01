// From one page with scripts to another by a link, without a full page load. What is loaded already waits
// for the new page, and what is new starts at once, so a page can work when it is opened by its address and
// not when it is reached this way.
import { test, expect as base, type Page } from '@playwright/test';
import { heroSeries, type Product, type Series } from '../../src/lib/catalog.ts';
import { FIRST_FRAME, orderedRecords, rgb, roomColor, seriesOf } from './pages.ts';

test.describe.configure({ timeout: 120_000 });
const expect = base.configure({ timeout: 15_000 });

// The records themselves say what a page must show, so that a corrected fact breaks no test.
const [, other] = heroSeries(orderedRecords<Series>('series'), 'preview') as [Series, Series];
const full = seriesOf('full');
const products = orderedRecords<Product>('products');
const all = orderedRecords<Series>('series');
/** A series with a stage on the style guide. */
const staged = orderedRecords<Series>('series').find(({ id }) => id === 'hangyodon')!;

/** The only one of a page. On the style guide its own: the samples of the opening wall further down have titles that are main headings too. */
const title = (page: Page) => page.locator('h1:not(.guide h1), .guide > h1');
const count = (page: Page) => page.locator('header [data-inquiry-count]');
const stage = (page: Page) => page.locator('[data-stage]');
const choose = (page: Page, { name }: Series) => page.getByRole('group', { name: 'Choose a series' }).getByRole('button', { name, exact: true }).click();
const altOf = (series: Series, design: number) => series.pictures.find(picture => picture.kind === 'cutout' && picture.design === design)!.alt;

/** Everything of Home's first screen is the same series', its first design. */
async function expectSeries(page: Page, series: Series): Promise<void> {
  await expect.poll(() => roomColor(page)).toBe(rgb(series.room!));
  await expect(page.locator('.hero .label:visible')).toContainText(series.name);
  await expect(stage(page)).toHaveAttribute('data-series', series.id);
  await expect(stage(page)).toHaveAttribute('data-can', `${series.id}-1`);
  await expect(stage(page).locator('[data-still]')).toHaveAttribute('alt', altOf(series, 1));
  await expect(stage(page).locator('[data-still]')).toHaveAttribute('src', new RegExp(series.id));
  await expect(stage(page).locator('[data-designs-of]:visible')).toHaveAttribute('data-designs-of', series.id);
  await expect(stage(page).locator('[data-design]:visible')).toHaveCount(series.designs!);
}

interface Kind {
  name: string;
  address: string;
  /** Its first heading. */
  heading: string;
  /** Goes there by the links that lead to it from another page. */
  go(page: Page, from: Kind): Promise<void>;
  /** The one thing the page is for, and what it must do. */
  act(page: Page): Promise<void>;
  /** Puts something on the inquiry list. Home, Wholesale and Contact have nothing to add. */
  add?(page: Page): Promise<void>;
}
/** Switches the catalog to the buyer list, which then has this many rows. */
async function asList(page: Page, items: number): Promise<void> {
  await page.getByRole('button', { name: 'Buyer list', exact: true }).click();
  await expect(page.locator('.buyers tbody tr:visible')).toHaveCount(items);
  await expect(page.locator('.card:visible')).toHaveCount(0);
}

const HOME: Kind = {
  name: 'Home', address: 'index.html', heading: 'MEETING HAPPINESS!',
  go: page => page.getByRole('link', { name: 'MITIN, home' }).click(),
  async act(page) {
    await choose(page, other);
    await expectSeries(page, other);
  },
};
const PRODUCTS: Kind = {
  name: 'Products', address: 'products/index.html', heading: 'The catalog',
  go: (page, from) => (from === HOME ? page.getByRole('link', { name: 'Browse the range' })
    : page.getByRole('navigation', { name: 'Footer' }).getByRole('link', { name: 'Products' })).click(),
  async act(page) {
    await asList(page, all.length + products.length);
  },
  add: page => page.locator('main [data-add]:visible').first().click(),
};
/** A page of one category, by the tabs of the catalog. */
const category = (name: string, address: string, tab: string, heading: string, items: number): Kind => ({
  name, address, heading,
  async go(page, from) {
    if (!CATALOG.includes(from)) {
      await PRODUCTS.go(page, from);
      await expect(title(page)).toHaveText(PRODUCTS.heading);
    }
    await page.getByRole('navigation', { name: 'Catalog' }).getByRole('link', { name: tab, exact: true }).click();
  },
  act: page => asList(page, items),
  add: PRODUCTS.add!,
});
const of = (category: Product['category']) => products.filter(item => item.category === category).length;
const HIGH_UP = category('the High Up page', 'products/sparkling-water/index.html', 'High Up', 'High Up sparkling water', all.length);
const KITKAT = category('the KitKat page', 'products/kitkat/index.html', 'KitKat Japan', 'KitKat Japan', of('kitkat'));
const RAMEN = category('the ramen page', 'products/ramen/index.html', 'Ramen', 'Ramen', of('ramen'));
const CATALOG = [PRODUCTS, HIGH_UP, KITKAT, RAMEN];
const SERIES: Kind = {
  name: 'a series page', address: `products/sparkling-water/${full.id}/index.html`, heading: full.name,
  async go(page, from) {
    if (from === HOME) return page.locator('.hero .label:visible').getByRole('link', { name: 'See this series' }).click();
    // These have no link to a series, nor have the bar and the footer. Products has.
    if ([GUIDE, KITKAT, RAMEN, WHOLESALE, CONTACT].includes(from)) {
      await PRODUCTS.go(page, from);
      await expect(title(page)).toHaveText(PRODUCTS.heading);
    }
    await page.locator('.card').getByRole('link', { name: full.name, exact: true }).click();
  },
  async act(page) {
    await stage(page).getByRole('button', { name: 'Design 2', exact: true }).click();
    await expect(stage(page)).toHaveAttribute('data-can', `${full.id}-2`);
    await expect(stage(page).locator('[data-still]')).toHaveAttribute('alt', altOf(full, 2));
  },
  add: page => page.locator(`.room [data-add="${full.id}"]`).click(),
};
const GUIDE: Kind = {
  name: 'the style guide', address: 'styleguide/index.html', heading: 'Style guide',
  go: page => page.getByRole('link', { name: 'Style guide' }).click(),
  async act(page) {
    const can = page.locator(`[data-stage][data-series="${staged.id}"]`);
    await can.getByRole('button', { name: 'Design 2', exact: true }).click();
    await expect(can).toHaveAttribute('data-can', `${staged.id}-2`);
    await expect(can.locator('[data-still]')).toHaveAttribute('alt', altOf(staged, 2));
  },
  add: page => page.locator('main [data-add]').first().click(),
};
/** A page with the form, by its link in the footer. */
const withForm = (name: string, address: string, subject: string): Kind => ({
  name, address, heading: name,
  go: page => page.getByRole('navigation', { name: 'Footer' }).getByRole('link', { name, exact: true }).click(),
  async act(page) {
    await page.getByLabel('Your name', { exact: true }).fill('Ada Lee');
    await expect(page.getByRole('link', { name: 'Open in my email app' })).toHaveAttribute('href', new RegExp(`\\?subject=${subject}&body=.*Name%3A%20Ada%20Lee$`));
  },
});
const WHOLESALE = withForm('Wholesale', 'wholesale/index.html', 'Wholesale%20inquiry');
const CONTACT = withForm('Contact', 'contact/index.html', 'Message%20to%20MITIN');
const KINDS = [HOME, ...CATALOG, SERIES, WHOLESALE, CONTACT, GUIDE];
/** Pages with nothing of their own to do. Each is only tried as the page a visitor enters on. */
const QUIET = [
  { name: 'Brands', address: 'brands/index.html', heading: 'Brands' },
  { name: 'About', address: 'about/index.html', heading: 'About MITIN' },
  { name: 'Privacy', address: 'privacy/index.html', heading: 'Privacy' },
  { name: 'Not found', address: '404.html', heading: 'This page is not here' },
];

let errors: string[];
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', e => errors.push(e.message));
});
test.afterEach(() => expect(errors).toEqual([]));

/** Opens a page by its address and goes on to another by link: `to.go`, or the way given. */
async function enterAndGo(page: Page, from: Pick<Kind, 'address' | 'heading'>, to: Kind, go: () => Promise<void>, before?: () => Promise<void>): Promise<void> {
  await page.goto(from.address);
  await expect(title(page)).toHaveText(from.heading);
  await page.evaluate(() => { (window as any).testKept = true; });
  await before?.();
  await go();
  await expect(title(page)).toHaveText(to.heading);
  // While the pages fade, what is pressed is the picture of the page, and Playwright scrolls to look for the button.
  await expect(page.locator('html')).not.toHaveAttribute('data-astro-transition');
  expect(await page.evaluate(() => (window as any).testKept), 'no full page load happened').toBe(true);
}
/** On a page with Add buttons, with nothing on the list: it does what it is for, and a press counts once. */
async function worksAndAdds(page: Page, to: Kind): Promise<void> {
  await to.act(page);
  await expect(count(page)).toHaveText('0');
  await to.add!(page);
  await expect(count(page)).toHaveText('1');
}
/** On a page without them, with one thing on the list: it does what it is for, and the list lets go of it. */
async function worksAndRemoves(page: Page, to: Kind): Promise<void> {
  await to.act(page);
  await expect(count(page)).toHaveText('1');
  await page.locator('header [data-open-list]:visible').first().click();
  await page.getByRole('dialog', { name: 'Inquiry list' }).getByRole('button', { name: /^Remove / }).click();
  await expect(count(page)).toHaveText('0');
}

test.describe('from every kind of page to every other', () => {
  test.beforeEach(async ({ page }, { project }) => {
    test.skip(!['desktop', 'phone'].includes(project.name), 'a wide window and a phone are enough');
    // Without WebGL the stills stay, and nothing here waits for a first 3D frame.
    await page.addInitScript(() => { delete (window as any).WebGL2RenderingContext; });
  });

  for (const from of KINDS) for (const to of KINDS) {
    if (from === to) continue;
    test(`entered on ${from.name}, ${to.name} does what it is for`, async ({ page }) => {
      if (to.add) {
        await enterAndGo(page, from, to, () => to.go(page, from));
        await worksAndAdds(page, to);
        return;
      }
      // The page has no Add button, so the list is filled before, and the change there is taking it off again.
      // Where the page before has none either, something is on the list from an earlier visit.
      if (!from.add) await page.addInitScript(() => localStorage.setItem('mitin.inquiry.v1', '{"v":1,"items":["hangyodon"]}'));
      await enterAndGo(page, from, to, () => to.go(page, from), async () => {
        await from.add?.(page);
        await expect(count(page)).toHaveText('1');
      });
      await worksAndRemoves(page, to);
    });
  }

  for (const from of QUIET) {
    test(`entered on ${from.name}, Products and Home do what they are for`, async ({ page }, { project }) => {
      await enterAndGo(page, from, PRODUCTS, async () => {
        if (project.name === 'phone') await page.getByRole('button', { name: 'Menu' }).click();
        await page.getByRole('navigation', { name: project.name === 'phone' ? 'Phone menu' : 'Main' }).getByRole('link', { name: 'Products', exact: true }).click();
      });
      await worksAndAdds(page, PRODUCTS);
      // What was added there is still on the list.
      await enterAndGo(page, from, HOME, () => HOME.go(page, PRODUCTS));
      await worksAndRemoves(page, HOME);
    });
  }
});

test.describe('Home, reached from a page that already showed a can', () => {
  test.beforeEach(({}, { project }) => test.skip(!['desktop', 'phone'].includes(project.name), 'a wide window and a phone are enough'));

  /** The picture in the 3D can's canvas. It shows the can turned, but not where on the page the canvas is. */
  const drawn = (page: Page) => page.locator('canvas[role="img"]').evaluate((canvas: HTMLCanvasElement) => {
    const copy = Object.assign(document.createElement('canvas'), { width: 60, height: 100 });
    const context = copy.getContext('2d', { willReadFrequently: true })!;
    context.drawImage(canvas, 0, 0, 60, 100);
    return [...context.getImageData(0, 0, 60, 100).data];
  });
  /** How many of the 6,000 points of two such pictures are clearly different. */
  const apart = (a: number[], b: number[]) =>
    Array.from({ length: a.length / 4 }, (_, i) => [0, 1, 2].some(part => Math.abs(a[i * 4 + part]! - b[i * 4 + part]!) > 24)).filter(Boolean).length;

  for (const from of [SERIES, GUIDE]) {
    test(`entered on ${from.name}: the can follows the series and leans with the scroll`, async ({ page }) => {
      // Keeps what is drawn, so that it can be read back.
      await page.addInitScript(() => {
        const original = HTMLCanvasElement.prototype.getContext as any;
        HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, options?: object) {
          return original.call(this, kind, kind === 'webgl2' ? { ...options, preserveDrawingBuffer: true } : options);
        } as any;
      });
      await enterAndGo(page, from, HOME, () => HOME.go(page, from));
      await choose(page, other);
      await expectSeries(page, other);

      await expect(stage(page).locator('canvas[role="img"]')).toHaveAccessibleName(altOf(other, 1), { timeout: FIRST_FRAME });
      await expect(stage(page)).toHaveAttribute('data-3d', { timeout: FIRST_FRAME });
      await expect.poll(() => page.locator('.hero').getAttribute('style'), { timeout: FIRST_FRAME }).toContain('--t');
      // At rest: two looks in a row are the same.
      let rest = await drawn(page);
      await expect.poll(async () => {
        const last = rest;
        rest = await drawn(page);
        return apart(last, rest);
      }, { timeout: FIRST_FRAME, intervals: [1000] }).toBe(0);
      await page.locator('[data-home]').evaluate((home: HTMLElement) =>
        scrollTo({ top: home.offsetHeight - home.querySelector<HTMLElement>('[data-pin]')!.offsetHeight, behavior: 'instant' }));
      await expect.poll(async () => apart(rest, await drawn(page)), { timeout: FIRST_FRAME }).toBeGreaterThan(300);
    });
  }

  test('a series chosen while the page is still fetching its last script is the one the can shows', async ({ page }) => {
    let release = () => {};
    const released = new Promise<void>(resolve => { release = resolve; });
    await page.route(/Showcase\.astro/, async route => { await released; await route.continue(); });
    await enterAndGo(page, SERIES, HOME, () => HOME.go(page, SERIES));
    await page.evaluate(() => { document.addEventListener('astro:page-load', () => { (window as any).testLoaded = true; }); });
    // The buttons work before the page counts as loaded.
    await expect(async () => {
      await choose(page, other);
      await expect(page.locator('.hero .label:visible')).toContainText(other.name, { timeout: 500 });
    }).toPass();
    expect(await page.evaluate(() => (window as any).testLoaded)).toBeUndefined();
    release();
    await expect.poll(() => page.evaluate(() => (window as any).testLoaded)).toBe(true);
    await expectSeries(page, other);
  });
});
