// A visitor may set wider letters, words, lines and paragraphs, and loses nothing by it (WCAG 2.2, 1.4.12): on every
// page of the preview, in every window, and in the states a page can be in. What counts as lost is in text-spacing.ts.
import { fileURLToPath } from 'node:url';
import { test, expect } from '@playwright/test';
import { heroSeries, type Series } from '../../src/lib/catalog.ts';
import { serve } from '../../tools/local-server.mjs';
import { FIRST_FRAME, PAGES, SERIES_PAGES, orderedRecords } from './pages.ts';
import { TEXT_SPACING, everyPicture, expectNoLoss, lostBySpacing, noteAnswers, openStill } from './text-spacing.ts';

test.describe.configure({ timeout: 120_000 });
test.beforeEach(({ context }) => { noteAnswers(context); });

const ALL = [...PAGES.filter(({ address }) => !SERIES_PAGES.some(series => series.address === address)), ...SERIES_PAGES];
const LIST = '{"v":1,"items":["hello-kitty-50th","hangyodon","marvel-low-calories","kitkat-01","ramen-04"]}';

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

test('while a font neither comes nor fails, the buttons of the first screen on Home can be reached with wider spacing', async ({ page }) => {
  let asked = 0;
  await page.route('**/*.woff2', () => { asked += 1; });   // never answered
  for (const when of ['before the page is drawn', 'while it is open']) {
    // The page's "load" would wait for the fonts too.
    await page.goto('index.html', { waitUntil: 'commit' });
    await expect(page.locator('footer')).toBeAttached();
    if (when === 'while it is open') await expect.poll(() => page.evaluate(() => document.fonts.status)).toBe('loading');
    await page.evaluate(css => document.head.append(Object.assign(document.createElement('style'), { textContent: css })), TEXT_SPACING);
    await expect.poll(() => page.locator('[data-home]').evaluate(home => {
      const room = home.querySelector('[data-pin]')!.getBoundingClientRect();
      const low = Math.max(...[...home.querySelectorAll('.lead .acts :is(a, button)')].map(one => one.getBoundingClientRect().bottom));
      return 'stills' in (home as HTMLElement).dataset || low <= room.bottom;
    }), when).toBe(true);
    expect(await page.evaluate(() => document.fonts.status), when).toBe('loading');
  }
  expect(asked).toBeGreaterThan(0);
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

// The measure itself, on a page of its own where the spacing takes something away.
test('what is gone altogether counts as lost, and only lettering that repeats a heading is decoration', async ({ page }) => {
  await page.setContent(`<style>
      /* Once the spacing is there. */
      :root:has(head > style + style) :is(h1, button, .skip-scene) { display: none; }
      p { width: 9em; margin: 9px; overflow: hidden; white-space: nowrap; }
    </style>
    <h1>A heading</h1> <button>Press</button>
    <p aria-hidden="true">Label under a can</p> <p aria-hidden="true" data-lettering>Lettering on a wall</p>
    <div data-home data-stills><a class="skip-scene" href="#">Skip the exhibit</a></div>`);
  const lost = (await lostBySpacing(page)).map(({ kind, text, decoration }) => `${kind}: ${text}${decoration ? ', decoration' : ''}`);
  expect(lost.sort()).toEqual([
    'cut off: Label under a can', 'cut off: Lettering on a wall, decoration', 'gone: A heading', 'gone: Press', 'not pressable: Press',
  ]);
});

test('a wrong address and a page without a text are no pass', async ({ page }) => {
  await page.goto('no-such-page.html');
  await expect(expectNoLoss(page)).rejects.toThrow('the page was not found');
  await page.route('**/empty.html', route => route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Empty</title><div style="height: 9px"></div>' }));
  await page.goto('empty.html');
  await expect(expectNoLoss(page)).rejects.toThrow('the page has a text');
});

test.describe('scripts off', () => {
  test.use({ javaScriptEnabled: false });
  test('nor from Home, Products, Wholesale and a series page without scripts', async ({ page }) => {
    for (const address of ['index.html', 'products/index.html', 'wholesale/index.html', SERIES_PAGES[0]!.address]) {
      await page.goto(address);
      await expectNoLoss(page);
    }
  });
});
