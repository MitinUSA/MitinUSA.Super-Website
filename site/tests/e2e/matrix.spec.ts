// Every page type in every window size: nothing breaks, nothing leaves the site, nothing is wider than the
// window or too low to press, and nothing jumps.
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect, type Page } from '@playwright/test';
import { serve } from '../../tools/local-server.mjs';
import { seriesPage, seriesState, type Series } from '../../src/lib/catalog.ts';
import { FIRST_FRAME, PAGES, PUBLIC_PAGES, open, orderedRecords, scrollThrough, sideways, tooLow, type PageType } from './pages.ts';

test.describe.configure({ timeout: 120_000 });

declare global { interface Window { shifts: { value: number; at: number; what: string }[] } }

/** Notes everything that moves without the visitor having done anything. */
const watchShifts = (page: Page) => page.addInitScript(() => {
  window.shifts = [];
  type Shift = PerformanceEntry & { value: number; hadRecentInput: boolean; sources: { node?: Node }[] };
  new PerformanceObserver(list => {
    for (const { value, hadRecentInput, sources } of list.getEntries() as Shift[]) {
      if (!hadRecentInput) window.shifts.push({ value, at: scrollY, what: sources.map(({ node }) => (node as HTMLElement)?.outerHTML?.slice(0, 80) ?? node?.textContent).join(' | ') });
    }
  }).observe({ type: 'layout-shift', buffered: true });
});
/** The sum of all of them. Browsers count only the worst few seconds, so this is the stricter number. */
const moved = (page: Page) => page.evaluate(() => window.shifts.reduce((sum, { value }) => sum + value, 0));
const told = async (page: Page, when: string) => `${when}: ${JSON.stringify(await page.evaluate(() => window.shifts), null, 1)}`;

/** Loaded, with its letters, its 3D can where it has one, and half a second without a movement. */
async function settled(page: Page, { can }: PageType): Promise<void> {
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  if (can) await expect(page.locator('[data-stage][data-3d]')).toBeVisible({ timeout: FIRST_FRAME });
  await page.evaluate(async () => {
    for (let count = -1; count !== window.shifts.length;) {
      count = window.shifts.length;
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  });
}

async function check(page: Page, type: PageType, base: string): Promise<void> {
  const { origin } = new URL(base);
  const errors: string[] = [], outside: string[] = [], missing: string[] = [];
  page.on('console', message => message.type() === 'error' && errors.push(message.text()));
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => {
    const url = new URL(request.url());
    if (!['data:', 'blob:'].includes(url.protocol) && url.origin !== origin) outside.push(request.url());
  });
  page.on('response', response => response.status() >= 400 && missing.push(response.url()));
  await watchShifts(page);

  await open(page, type, base);
  await settled(page, type);
  expect(await moved(page), await told(page, 'while loading')).toBeLessThan(0.1);
  await scrollThrough(page);
  await settled(page, type);
  expect(await moved(page), await told(page, 'after scrolling to the end and back')).toBeLessThan(0.1);

  expect(await sideways(page), 'wider than the window').toBe(0);
  expect(await page.locator('a, button').count()).toBeGreaterThan(5);
  expect(await tooLow(page.locator('body'))).toEqual([]);
  expect(outside).toEqual([]);
  expect(errors).toEqual([]);
  expect(missing).toEqual([]);
}

for (const type of PAGES) {
  test(`${type.name} is sound`, ({ page, baseURL }) => check(page, type, baseURL!));
}

/**
 * The fonts come only after the page has shown its first words in the letters of the visitor's own computer, as on
 * a slow connection. Left to chance they sometimes come before that, and then nothing can move. Returns what was held.
 */
async function lateFonts(page: Page): Promise<string[]> {
  const held: string[] = [];
  await page.route('**/*.woff2', async route => {
    held.push(route.request().url());
    await page.waitForFunction(() => performance.getEntriesByName('first-contentful-paint').length > 0);
    await route.continue();
  });
  return held;
}

// Every name breaks into lines at another place, so one series page does not speak for the others.
for (const series of orderedRecords<Series>('series').filter(series => seriesPage(series, 'preview'))) {
  test(`the page of ${series.name} does not jump while it loads`, async ({ page }) => {
    const held = await lateFonts(page);
    await watchShifts(page);
    await open(page, { name: series.name, address: `products/sparkling-water/${series.id}/index.html` });
    await settled(page, { name: series.name, address: '', can: seriesState(series, 'preview') !== 'lineup' });
    expect(held.length, 'fonts that came late').toBeGreaterThan(0);
    expect(await moved(page), await told(page, 'while loading')).toBeLessThan(0.1);
  });
}

test.describe('the public build', () => {
  let site: Awaited<ReturnType<typeof serve>>;
  const folder = fileURLToPath(new URL('../../dist/site', import.meta.url));
  test.beforeAll(async () => { site = await serve(folder); });
  test.afterAll(() => site.stop());
  test.beforeEach(({}, { project }) => test.skip(!['desktop', 'phone'].includes(project.name), 'desktop and phone are enough'));

  test('has exactly the pages that the records call for', ({}, { project }) => {
    test.skip(project.name !== 'desktop', 'about files, not a window');
    const written = readdirSync(folder, { recursive: true, encoding: 'utf8' }).map(file => file.split(path.sep).join('/')).filter(file => file.endsWith('.html'));
    expect(written.sort()).toEqual(PUBLIC_PAGES.map(({ address }) => address).sort());
  });

  for (const type of PUBLIC_PAGES) {
    test(`${type.name} is sound`, ({ page }) => check(page, type, site.url));
  }

  test('the headline keeps the margin on the right', async ({ page }) => {
    await page.goto(site.url + 'index.html');
    await page.evaluate(() => document.fonts.ready);
    const [words, margin] = await page.locator('h1').evaluate(el => {
      const range = document.createRange();
      range.selectNodeContents(el);
      // The bar's last link ends at the margin.
      return [range.getBoundingClientRect().right, Math.max(...[...document.querySelectorAll('header :is(a, button)')].map(link => link.getBoundingClientRect().right))];
    });
    expect(words).toBeLessThanOrEqual(margin);
  });
});

test.describe('the trial build', () => {
  let site: Awaited<ReturnType<typeof serve>>;
  test.beforeAll(async () => { site = await serve(fileURLToPath(new URL('../../dist/fixture', import.meta.url))); });
  test.afterAll(() => site.stop());

  // Its one confirmed ramen product has no cleared picture (tools/make-fixture.mjs).
  test("on Home a category's wall without a picture has its title as a link of 44 px or more", async ({ page }) => {
    await page.goto(site.url + 'index.html');
    await page.evaluate(() => document.fonts.ready);
    const wall = page.locator('.wall.plain[data-category="ramen"]');
    await expect(wall.locator('img')).toHaveCount(0);
    const { width, height } = (await wall.getByRole('link', { name: 'Ramen', exact: true }).boundingBox())!;
    expect(height).toBeGreaterThanOrEqual(44);
    expect(width).toBeGreaterThanOrEqual(44);
    expect(await tooLow(page.locator('body'))).toEqual([]);
  });
});
