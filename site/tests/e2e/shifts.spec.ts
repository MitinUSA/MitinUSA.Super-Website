// The measure of what jumps (shifts.ts), on a page of its own where it is known what moves and how far.
import { test, expect, type Page } from '@playwright/test';
import { BROWSER } from './browser.ts';
import { firstPaint, moved, watchShifts } from './shifts.ts';

test.beforeEach(({}, { project }) => test.skip(project.name !== 'desktop', 'about the measure, not a window'));

const PAGE = `<!doctype html><style>
    body { margin: 0; height: 4000px; }
    #top { height: 90px; } #block { height: 360px; background: #ccc; } #late { display: none; }
    #bar { position: fixed; top: 0; height: 40px; } #pin { position: sticky; top: 50px; height: 50px; } #box { height: 1000px; }
  </style><div id="bar">Bar</div><div id="top">Top</div><div id="block">Block</div><div id="late">Late</div><div id="box"><div id="pin">Pin</div></div>`;
/** Two frames, and the time an observer takes to hear of them. */
const pause = (page: Page) => page.evaluate(async () => {
  for (let i = 0; i < 2; i++) await new Promise(requestAnimationFrame);
  await new Promise(resolve => setTimeout(resolve, 200));
});

for (const byHand of BROWSER === 'chromium' ? [false, true] : [true]) {
  const how = byHand ? 'by hand' : "the browser's own";
  async function open(page: Page): Promise<void> {
    await page.route('**/jumps.html', route => route.fulfill({ contentType: 'text/html', body: PAGE }));
    await watchShifts(page, byHand);
    await page.goto('jumps.html');
    await firstPaint(page);
    await pause(page);
  }

  test(`${how}: a jump is counted, by how much of the window moves and how far`, async ({ page }) => {
    await open(page);
    expect(await moved(page)).toBe(0);
    await page.evaluate(() => { document.getElementById('top')!.style.height = '180px'; });
    await pause(page);
    // From 90 px down, everything to the window's end moves, by 90 of 1440 px: 810 / 900 * 90 / 1440.
    expect(await moved(page)).toBeCloseTo(.05625, 3);
  });

  test(`${how}: a jump and back counts twice`, async ({ page }) => {
    await open(page);
    for (const top of ['180px', '90px']) {
      await page.evaluate(top => { document.getElementById('top')!.style.height = top; }, top);
      await pause(page);
    }
    expect(await moved(page)).toBeCloseTo(.1125, 3);
  });

  test(`${how}: a scroll, a transform, 2 px and what was not there before are no jump`, async ({ page }) => {
    await open(page);
    for (const top of [300, 700, 1400, 1450, 0]) {
      await page.evaluate(top => scrollTo(0, top), top);
      await pause(page);
    }
    await page.evaluate(() => { document.getElementById('block')!.style.transform = 'translate(50px, 60px)'; });
    await pause(page);
    await page.evaluate(() => { document.getElementById('top')!.style.height = '92px'; });
    await pause(page);
    await page.evaluate(() => Object.assign(document.getElementById('late')!.style, { display: 'block', position: 'absolute', top: '500px' }));
    await pause(page);
    expect(await moved(page)).toBe(0);
  });
}
