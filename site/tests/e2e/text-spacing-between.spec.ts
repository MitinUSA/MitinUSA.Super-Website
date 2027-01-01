// The same as text-spacing.spec.ts in windows between the six of the other tests: where a row of controls or a long
// word just fitted, and wider spacing once took it out of the window. Each window has one test, in one project.
import { test } from '@playwright/test';
import { PAGES, SERIES_PAGES } from './pages.ts';
import { expectNoLoss, openStill } from './text-spacing.ts';

test.beforeEach(({}, { project }) => test.skip(project.name !== 'desktop', 'it sets its own windows'));
test.describe.configure({ timeout: 120_000 });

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
      const context = await browser.newContext({ baseURL: baseURL!, viewport: { width, height }, ...(width < 640 && { isMobile: true, hasTouch: true }) });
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
