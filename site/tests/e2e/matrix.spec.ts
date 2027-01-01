// Every page type in every window size: nothing breaks, nothing leaves the site, nothing is wider than the
// window or too low to press, and nothing jumps.
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect, type Page } from '@playwright/test';
import { serve } from '../../tools/local-server.mjs';
import { seriesPage, seriesState, type Series } from '../../src/lib/catalog.ts';
import { FIRST_FRAME, PAGES, PUBLIC_PAGES, open, orderedRecords, scrollThrough, sideways, tooLow, type PageType } from './pages.ts';
import { TEXT_SPACING } from './text-spacing.ts';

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

// Home asks whether its first screen fits the window, and in other letters the answer can be another.
test('Home does not jump while it loads, nor change between its scene and its stills', async ({ page }) => {
  await page.addInitScript(() => {
    const seen: boolean[] = (window as unknown as { stills: boolean[] }).stills = [];
    new MutationObserver(() => {
      const home = document.querySelector<HTMLElement>('[data-home]');
      if (home && seen.at(-1) !== 'stills' in home.dataset) seen.push('stills' in home.dataset);
    }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-stills'] });
  });
  const held = await lateFonts(page);
  await watchShifts(page);
  const home = PAGES.find(({ name }) => name === 'Home')!;
  await open(page, home);
  await settled(page, home);
  expect(held.length, 'fonts that came late').toBeGreaterThan(0);
  expect(await page.evaluate(() => (window as unknown as { stills: boolean[] }).stills), 'whether it showed the stills, in order').toEqual([false]);
  expect(await moved(page), await told(page, 'while loading')).toBeLessThan(0.1);
});

/** On how many lines the name on the wall stands, and its letters that are not wholly inside the window. */
const nameOf = (page: Page) => page.locator('.room h1').evaluate(heading => {
  const lines = new Set<number>();
  let outside = '';
  for (const { firstChild } of heading.querySelectorAll('span')) {
    const text = firstChild as Text;
    for (let i = 0; i < text.length; i++) {
      if (!text.data[i]!.trim()) continue;
      const range = document.createRange();
      range.setStart(text, i);
      range.setEnd(text, i + 1);
      const { left, right, top } = range.getBoundingClientRect();
      lines.add(Math.round(top));
      // The space after a letter belongs to its box, and may be outside.
      if (left < -.5 || right - Math.max(0, parseFloat(getComputedStyle(heading).letterSpacing)) > innerWidth + .5) outside += text.data[i];
    }
  }
  return { lines: lines.size, outside };
});

test('no letter of a series name is cut off without the lettering font or with wider spacing, and the name keeps its lines', async ({ page, context }) => {
  const bare = await context.newPage();
  const refused: string[] = [];
  await bare.route('**/bricolage*.woff2', route => {
    refused.push(route.request().url());
    return route.abort();
  });
  const wrong: string[] = [];
  for (const series of orderedRecords<Series>('series').filter(series => seriesPage(series, 'preview'))) {
    const found: Awaited<ReturnType<typeof nameOf>>[] = [];
    refused.length = 0;
    for (const [one, which] of [[page, 'with the font'], [bare, 'without the font']] as const) {
      await open(one, { name: series.name, address: `products/sparkling-water/${series.id}/index.html` });
      await one.evaluate(() => document.fonts.ready);
      const asIs = await nameOf(one);
      if (asIs.outside) wrong.push(`${series.id} ${which}: ${asIs.outside}`);
      await one.addStyleTag({ content: TEXT_SPACING });
      const { outside } = await nameOf(one);
      if (outside) wrong.push(`${series.id} ${which}, wider spacing: ${outside}`);
      found.push(asIs);
    }
    // Or both looks would have been with the font.
    expect(refused.length, `${series.id}: lettering fonts refused`).toBeGreaterThan(0);
    if (found[0]!.lines !== found[1]!.lines) wrong.push(`${series.id}: ${found[0]!.lines} lines with the font, ${found[1]!.lines} without`);
  }
  expect(wrong).toEqual([]);
});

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

  // Its Home has another first screen than the preview's, and its headline must stand on as many lines before the fonts come.
  test('no page jumps when the fonts come late', async ({ context }, { project }) => {
    test.skip(project.name !== 'desktop', 'it sets its own windows');
    const jumps: string[] = [];
    for (const [width, height] of [[1440, 900], [1366, 620], [1024, 768], [390, 844]] as const) {
      for (const type of PUBLIC_PAGES) {
        const page = await context.newPage();
        await page.setViewportSize({ width, height });
        const held = await lateFonts(page);
        await watchShifts(page);
        await open(page, type, site.url);
        await settled(page, type);
        expect(held.length, 'fonts that came late').toBeGreaterThan(0);
        // Well under what a browser calls good, so that it does not hang on the moment the fonts come.
        if (await moved(page) >= 0.05) jumps.push(await told(page, `${type.name} at ${width}`));
        await page.close();
      }
    }
    expect(jumps).toEqual([]);
  });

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
