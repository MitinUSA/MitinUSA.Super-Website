// A visitor may set wider letters, words, lines and paragraphs, and loses nothing by it (WCAG 2.2, 1.4.12): on every
// page of the preview, in every window, and in the states a page can be in. What counts as lost is in text-spacing.ts.
import { fileURLToPath } from 'node:url';
import { test, expect, type Page } from '@playwright/test';
import { heroSeries, seriesPage, type Series } from '../../src/lib/catalog.ts';
import { serve } from '../../tools/local-server.mjs';
import { FIRST_FRAME, PAGES, open, orderedRecords, type PageType } from './pages.ts';
import { TEXT_SPACING, everyPicture, lostBySpacing, type Look } from './text-spacing.ts';

test.describe.configure({ timeout: 120_000 });

const SERIES: PageType[] = orderedRecords<Series>('series').filter(series => seriesPage(series, 'preview'))
  .map(({ id, name }) => ({ name: `the page of ${name}`, address: `products/sparkling-water/${id}/index.html` }));
const ALL = [...PAGES.filter(({ address }) => !SERIES.some(series => series.address === address)), ...SERIES];
const LIST = '{"v":1,"items":["hello-kitty-50th","hangyodon","marvel-low-calories","kitkat-01","ramen-04"]}';

/** Nothing is lost on the page as it is now. Lettering that only repeats a heading for the eye does not count. */
async function expectNoLoss(page: Page, how: Look = {}): Promise<void> {
  await page.evaluate(() => { void document.fonts.ready; });
  const lost = (await lostBySpacing(page, how)).filter(({ decoration }) => !decoration);
  expect(lost.map(({ kind, text, letters, by, what }) => `${kind}: "${letters}" of "${text}", ${by}, ${what}`)).toEqual([]);
}
/** Without movement: the can is its still picture then, and the exhibit on Home stands below the first screen. */
async function openStill(page: Page, type: PageType, base?: string): Promise<void> {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, type, base);
  await page.evaluate(() => document.fonts.ready);
  await everyPicture(page);
}

for (const type of ALL) {
  test(`wider spacing takes nothing from ${type.name}`, async ({ page }) => {
    await openStill(page, type);
    await expectNoLoss(page);
  });
}

test('nor from Home with its scene, at the top and in the middle of the exhibit', async ({ page }) => {
  for (const part of [0, .36, .8]) {
    await page.goto('index.html');
    // The scene is there once it has written its first number.
    await expect(page.locator('.hero')).toHaveAttribute('style', /--t/, { timeout: FIRST_FRAME });
    await page.evaluate(() => document.fonts.ready);
    await everyPicture(page);
    if (part) {
      await page.locator('[data-home]').evaluate((room: HTMLElement, part) =>
        scrollTo({ top: part * (room.offsetHeight - room.querySelector<HTMLElement>('[data-pin]')!.offsetHeight), behavior: 'instant' }), part);
      await expect(page.locator('h1')).toHaveCSS('opacity', '0');
      await expect.poll(() => page.locator('[data-lettering]:visible > span').evaluate(name => Number(getComputedStyle(name).opacity))).toBeGreaterThan(.99);
    }
    await expectNoLoss(page, { still: true });
  }
});

test('nor from Home when the visitor allows movement again while it is open', async ({ page }) => {
  await openStill(page, { name: 'Home', address: 'index.html' });
  await page.addStyleTag({ content: TEXT_SPACING });
  await expect(page.locator('[data-home]')).not.toHaveAttribute('data-stills');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  // In all of these windows the first screen is now higher than the scene's room, which would hold it in place.
  await expect(page.locator('[data-home]')).toHaveAttribute('data-stills');
  await expect(page.locator('[data-pin]')).toHaveCSS('position', 'relative');
});

test('without any font the buttons of the first screen on Home can be reached, as it is and with wider spacing', async ({ page }) => {
  await page.route('**/*.woff2', route => route.abort());
  for (const spacing of ['', TEXT_SPACING]) {
    await page.goto('index.html');
    if (spacing) await page.addStyleTag({ content: spacing });
    await expect.poll(() => page.locator('[data-home]').evaluate(async home => {
      await document.fonts.ready;
      const room = home.querySelector('[data-pin]')!.getBoundingClientRect();
      const low = Math.max(...[...home.querySelectorAll('.lead .acts :is(a, button)')].map(one => one.getBoundingClientRect().bottom));
      return 'stills' in (home as HTMLElement).dataset || low <= room.bottom;
    })).toBe(true);
  }
});

test('nor from Home with another series in its first screen', async ({ page }) => {
  for (const { id } of heroSeries(orderedRecords<Series>('series'), 'preview').slice(1)) {
    await openStill(page, { name: 'Home', address: 'index.html' });
    await page.locator(`[data-choose-series="${id}"]`).click();
    await everyPicture(page);
    await expectNoLoss(page);
  }
});

test('nor from the open phone menu', async ({ page }) => {
  test.skip(page.viewportSize()!.width >= 960, 'the wide bar has no menu');
  await openStill(page, { name: 'Home', address: 'index.html' });
  await page.getByRole('button', { name: 'Menu' }).click();
  await expectNoLoss(page, { within: '#menu' });
});

test('nor from the open inquiry list, empty and with items, nor from its notice', async ({ page }) => {
  for (const list of ['', LIST]) {
    await openStill(page, { name: 'Products', address: 'products/index.html' });
    await page.evaluate(list => list && localStorage.setItem('mitin.inquiry.v1', list), list);
    await page.reload();
    await page.locator('header').getByRole('button', { name: /list/i }).click();
    await expect(page.locator('#inquiry-list').getByRole('listitem')).toHaveCount(list ? 5 : 0);
    await page.locator('[data-not-saving]').evaluate((notice: HTMLElement) => { notice.hidden = false; });
    await everyPicture(page);
    await expectNoLoss(page, { within: '#inquiry-list' });
  }
});

test('nor from the two forms, filled in, with a list and with the text to copy by hand', async ({ page }) => {
  await page.addInitScript(list => {
    localStorage.setItem('mitin.inquiry.v1', list);
    navigator.clipboard.writeText = () => Promise.reject(new Error('refused'));
  }, LIST);
  for (const address of ['wholesale/index.html', 'contact/index.html']) {
    await openStill(page, { name: address, address });
    await page.getByLabel('Your name').fill('A name that is rather long for its field, as some are');
    await page.getByLabel('Business name').fill('A business');
    await page.getByLabel('Message', { exact: true }).fill('A line of the message.\n'.repeat(8));
    await page.getByRole('button', { name: 'Copy the text' }).click();
    await expect(page.locator('main textarea[readonly]')).toBeVisible();
    await expectNoLoss(page);
  }
});

// What the preview never shows: Home without a series, and a tile without a picture (tools/make-fixture.mjs).
for (const [build, address] of [['site', 'index.html'], ['fixture', 'products/index.html']] as const) {
  test(`nor from ${address} in dist/${build}`, async ({ page }) => {
    const site = await serve(fileURLToPath(new URL(`../../dist/${build}`, import.meta.url)));
    try {
      await openStill(page, { name: address, address }, site.url);
      await expectNoLoss(page);
    } finally {
      site.stop();
    }
  });
}

test.describe('scripts off', () => {
  test.use({ javaScriptEnabled: false });
  test('nor from Home, Products, Wholesale and a series page without scripts', async ({ page }) => {
    for (const address of ['index.html', 'products/index.html', 'wholesale/index.html', SERIES[0]!.address]) {
      await page.goto(address);
      await expectNoLoss(page);
    }
  });
});
