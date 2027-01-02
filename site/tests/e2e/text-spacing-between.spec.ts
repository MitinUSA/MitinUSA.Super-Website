// The same as text-spacing.spec.ts in windows between the six of the other tests: where a row of controls or a long
// word just fitted, and wider spacing once took it out of the window. Each window has one test, in one project.
import { fileURLToPath } from 'node:url';
import { test, expect } from '@playwright/test';
import type { Series } from '../../src/lib/catalog.ts';
import { evenLines, widest } from '../../src/lib/lettering.ts';
import { serve } from '../../tools/local-server.mjs';
import { PHONE } from './browser.ts';
import { PAGES, SERIES_PAGES, orderedRecords } from './pages.ts';
import { expectNoLoss, noteAnswers, openStill } from './text-spacing.ts';

test.beforeEach(({}, { project }) => test.skip(project.name !== 'desktop', 'it sets its own windows'));
test.describe.configure({ timeout: 120_000 });
test.beforeEach(({ context }) => { noteAnswers(context); });

const WINDOWS: { width: number; height: number; series?: boolean }[] = [
  { width: 320, height: 640, series: true },
  { width: 345, height: 700 },
  { width: 480, height: 960 },
  { width: 640, height: 960, series: true },
  { width: 700, height: 1000 },
  { width: 960, height: 600, series: true },
  { width: 1200, height: 800 },
];
const OTHERS = PAGES.filter(({ address }) => !SERIES_PAGES.some(series => series.address === address));

for (const { width, height, series } of WINDOWS) {
  for (const [what, pages] of [['the pages', OTHERS], ...(series ? [['the series pages', SERIES_PAGES] as const] : [])] as const) {
    test(`wider spacing takes nothing from ${what} at ${width} x ${height}`, async ({ browser, baseURL }) => {
      expect(pages.length, 'there is a page to look at').toBeGreaterThan(0);
      const context = await browser.newContext({ baseURL: baseURL!, viewport: { width, height }, ...(width < 640 && PHONE) });
      noteAnswers(context);
      for (const type of pages) {
        const page = await context.newPage();
        await test.step(type.name, async () => {
          await openStill(page, type);
          await expectNoLoss(page, {}, type.name);
        });
        await page.close();
      }
      await context.close();
    });
  }
}

// The address in the note is one long word, which is wider than the narrowest window once its letters are wider.
test('wider spacing takes nothing from the two filled forms at 320 px once their text is copied', async ({ page }) => {
  await page.addInitScript(() => { navigator.clipboard.writeText = () => Promise.resolve(); });
  await page.setViewportSize({ width: 320, height: 640 });
  for (const address of ['wholesale/index.html', 'contact/index.html']) {
    await openStill(page, { name: address, address });
    await page.getByLabel('Your name').fill('A name that is rather long for its field, as some are');
    await page.getByLabel('Business name').fill('A business');
    await page.getByLabel('Message', { exact: true }).fill('A line of the message.');
    await page.getByRole('button', { name: 'Copy the text' }).click();
    await expect(page.locator('[data-said]')).toHaveText(/^Copied/);
    await expectNoLoss(page, {}, address);
  }
});

// The showcase of the trial build has a name that is a little wider than its column here, and no page of the preview has.
test('in the showcase a name a little wider than its column moves the facts beside it, and wider spacing takes nothing', async ({ page }) => {
  const site = await serve(fileURLToPath(new URL('../../dist/fixture', import.meta.url)));
  try {
    for (const width of [960, 970, 980, 1000]) {
      await page.setViewportSize({ width, height: 900 });
      await openStill(page, { name: 'Home', address: 'index.html' }, site.url);
      const show = page.locator('.show');
      for (const { name } of orderedRecords<Series>('series')) {
        const lines = evenLines(name);
        const gap = await show.evaluate((show: HTMLElement, { lines, split }) => {
          const heading = show.querySelector('h2')!;
          show.style.setProperty('--split', split);
          heading.replaceChildren(...lines.map(line => Object.assign(document.createElement('span'), { textContent: line })));
          const letters = [...heading.children].map(line => line.getBoundingClientRect().right);
          return show.querySelector('.show-side')!.getBoundingClientRect().left - Math.max(...letters);
        }, { lines, split: widest(lines).toFixed(2) });
        expect(gap, `${name} at ${width} px: the room between the name and the facts`).toBeGreaterThanOrEqual(47.9);
      }
      await openStill(page, { name: 'Home', address: 'index.html' }, site.url);
      await expectNoLoss(page, {}, `Home at ${width} px`);
    }
  } finally {
    site.stop();
  }
});
