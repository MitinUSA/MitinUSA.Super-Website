import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { test, expect, type Locator, type Page } from '@playwright/test';
import type { Series } from '../../src/lib/catalog.ts';

// The first frame is slow here: these machines draw WebGL without a graphics card.
const FIRST_FRAME = 45_000;
test.describe.configure({ timeout: 120_000 });

// The records themselves say what a page must show, so that a corrected fact breaks no test.
const folder = new URL('../../src/content/series/', import.meta.url);
const records: Series[] = readdirSync(folder)
  .map(file => JSON.parse(readFileSync(new URL(file, folder), 'utf8')) as Series)
  .sort((a, b) => a.order - b.order);
const record = (id: string) => records.find(series => series.id === id)!;
const pictured = (series: Series, kind: string) => series.pictures.some(picture => picture.kind === kind);

const open = (page: Page, id: string) => page.goto(`products/sparkling-water/${id}/index.html`);
const room = (page: Page) => page.locator('.room');
const lettering = (page: Page) => page.getByRole('heading', { level: 1 });
const stage = (page: Page) => page.locator('[data-stage]');
const thumbs = (page: Page) => stage(page).locator('[data-design]');
const placard = (page: Page) => page.locator('.placard');
const fact = (page: Page, label: string) =>
  placard(page).locator('dl > div').filter({ has: page.getByText(label, { exact: true }) }).locator('dd');
const labels = (page: Page) => placard(page).locator('dt').allTextContents();
const pager = (page: Page) => page.getByRole('navigation', { name: 'More series' });
const box = async (target: Locator) => {
  const { x, y, width, height } = (await target.boundingBox())!;
  return { left: x, top: y, right: x + width, bottom: y + height };
};
/** Every line of the name lies inside the room. Its box says nothing about words that run out of it. */
async function expectNameInside(page: Page, id: string): Promise<void> {
  const wall = await box(room(page));
  const lines = await lettering(page).locator('span').all();
  expect(lines.length, id).toBeGreaterThan(0);
  for (const line of lines) {
    const words = await line.evaluate(el => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const { left, top, right, bottom } = range.getBoundingClientRect();
      return { left, top, right, bottom };
    });
    expect(words.left, id).toBeGreaterThanOrEqual(wall.left);
    expect(words.right, id).toBeLessThanOrEqual(wall.right);
    expect(words.top, id).toBeGreaterThanOrEqual(wall.top);
    expect(words.bottom, id).toBeLessThanOrEqual(wall.bottom);
  }
}
const roomColor = (page: Page) => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--room'));
const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** "#B7DADD" as the browser writes a computed color. */
const rgb = (hex: string) => `rgb(${[1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16)).join(', ')})`;

let errors: string[];
test.beforeEach(({ page }) => {
  errors = [];
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', e => errors.push(e.message));
});
test.afterEach(() => expect(errors).toEqual([]));

test('a series with every design cut out: its wall, four designs and the facts of its record', async ({ page }) => {
  await open(page, 'hangyodon');
  await expect(page).toHaveTitle('Hangyodon, High Up sparkling water | MITIN');
  await expect(lettering(page)).toHaveText('Hangyodon');
  expect(await roomColor(page)).toBe(rgb('#B7DADD'));
  await expect(thumbs(page)).toHaveCount(4);
  expect(await labels(page)).toEqual(['Brand', 'Series', 'Flavor', 'Designs']);
  await expect(fact(page, 'Brand')).toHaveText('High Up');
  await expect(fact(page, 'Series')).toHaveText('Hangyodon');
  await expect(fact(page, 'Flavor')).toHaveText(record('hangyodon').flavor!.value);
  await expect(fact(page, 'Designs')).toHaveText('4');
  // Once on the whole page, and that is on the placard.
  await expect(page.locator('main').getByText('to confirm', { exact: true })).toHaveCount(1);
  await expect(placard(page).getByText('to confirm', { exact: true })).toBeVisible();
});

test('a record with a size and a case size shows them, after the flavor', async ({ page }) => {
  await open(page, 'kuromi-goth');
  expect(await labels(page)).toEqual(['Brand', 'Series', 'Flavor', 'Size', 'Case', 'Designs']);
  await expect(fact(page, 'Size')).toHaveText(record('kuromi-goth').size!.value);
  await expect(fact(page, 'Case')).toHaveText(record('kuromi-goth').caseSize!.value);
});

test('a design without a cut-out shows a still in place of the 3D can', async ({ page }) => {
  await open(page, 'pochacco');
  await expect(thumbs(page)).toHaveCount(4);
  const canvas = stage(page).locator('canvas[role="img"]');
  await expect(canvas).toBeVisible({ timeout: FIRST_FRAME });
  await thumbs(page).nth(2).click();
  await expect(stage(page).locator('[data-still]')).toBeVisible();
  await expect(stage(page).locator('[data-still]')).toHaveAttribute('data-view', 'lineup-crop');
  await expect.poll(() => page.locator('canvas:visible').count()).toBe(0);
});

test('a series with a lineup photo only: the photo on Chalk on the plinth, no stage', async ({ page }) => {
  for (const id of ['marvel-5gs', 'marvel-low-calories', 'hello-kitty-50th']) {
    await open(page, id);
    const print = page.locator('.plinth .print');
    await expect(print.locator('img')).toBeVisible();
    await expect.poll(() => print.locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    expect(await print.evaluate(el => getComputedStyle(el).backgroundColor)).toBe(rgb('#FBFAF6'));
    await expect(stage(page)).toHaveCount(0);
    await expect(page.locator('[data-design]')).toHaveCount(0);
    await expect(page.locator('.lineup'), 'the photo is not shown twice').toHaveCount(0);
  }
});

test('one cut-out and an unknown number of designs: one thumbnail at most, and no count', async ({ page }) => {
  await open(page, 'badtz-maru');
  await expect(stage(page)).toBeVisible();
  expect(await thumbs(page).count()).toBeLessThanOrEqual(1);
  expect(await labels(page)).toEqual(['Brand', 'Series', 'Flavor']);
  await expect(page.locator('.lineup')).toHaveCount(0);
});

test('the carton shows only where there is a picture of it', async ({ page }) => {
  await open(page, 'kuromi-goth');
  await page.locator('.carton img').scrollIntoViewIfNeeded();
  await expect.poll(() => page.locator('.carton img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await open(page, 'hangyodon');
  await expect(page.locator('.lineup img')).toHaveCount(1);
  await expect(page.locator('.carton')).toHaveCount(0);
});

test('long names stay inside the room', async ({ page }) => {
  for (const id of ['deadpool-wolverine', 'hello-kitty-50th', 'transformers-bumblebee']) {
    await open(page, id);
    await page.evaluate(() => document.fonts.ready);
    expect(await sideways(page), id).toBeLessThanOrEqual(0);
    await expectNameInside(page, id);
  }
});

test('the first screen fits the window, below the top bar', async ({ page }) => {
  const { width, height } = page.viewportSize()!;
  for (const id of ['hangyodon', 'marvel-5gs']) {
    await open(page, id);
    const object = await box(page.locator('.plinth > :is(.stage, .print)'));
    const bar = await box(page.locator('header'));
    expect(object.top, id).toBeGreaterThanOrEqual(bar.bottom);
    expect(object.left, id).toBeGreaterThanOrEqual(0);
    expect(object.right, id).toBeLessThanOrEqual(width);
    // On a phone the placard may reach below the window. The can on its plinth may not.
    const lowest = width >= 960 ? await box(room(page)) : object;
    expect(lowest.bottom, id).toBeLessThanOrEqual(height);
  }
});

test('the placard stands beside the plinth on a wide window and under it on a phone', async ({ page }) => {
  for (const id of ['hangyodon', 'marvel-5gs']) {
    await open(page, id);
    const label = await box(placard(page));
    const object = await box(page.locator(id === 'hangyodon' ? '[data-still]' : '.print'));
    if (page.viewportSize()!.width >= 960) expect(label.left).toBeGreaterThan(object.right);
    else expect(label.top).toBeGreaterThanOrEqual((await box(page.locator('.plinth'))).bottom);
    expect(label.right).toBeLessThanOrEqual(page.viewportSize()!.width);
  }
});

test('the placard is readable and covers no button at any wide window', async ({ page }) => {
  test.skip(test.info().project.name !== 'desktop', 'it sets the window itself');
  test.setTimeout(300_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });   // no 3D, which would only slow this down
  const faults: string[] = [];
  for (const id of ['kuromi-goth', 'transformers-bumblebee', 'bunny-konbini', 'hello-kitty-50th']) {
    await open(page, id);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [960, 1024, 1100, 1180, 1280]) {
      for (const height of [600, 620, 700, 768, 900, 1080, 1366]) {
        await page.setViewportSize({ width, height });
        const found = await page.evaluate(() => {
          const wrong: string[] = [];
          const wall = document.querySelector('.room')!, label = wall.querySelector('.placard')!;
          for (const value of label.querySelectorAll('dd')) {
            const column = value.getBoundingClientRect().width;
            if (column < 120) wrong.push(`value column ${Math.round(column)}px`);
            const text = value.firstChild!;
            for (const { 0: word, index } of text.textContent!.matchAll(/\S+/g)) {
              const range = document.createRange();
              range.setStart(text, index);
              range.setEnd(text, index + word.length);
              // A word broken inside has a box on each of its lines.
              if (range.getClientRects().length > 1 || range.getBoundingClientRect().width > column) wrong.push(`"${word}" does not fit`);
            }
          }
          const room = wall.getBoundingClientRect(), box = label.getBoundingClientRect();
          if (box.left < room.left || box.right > room.right || box.top < room.top || box.bottom > room.bottom) wrong.push('placard outside the room');
          for (const button of wall.querySelectorAll('button')) {
            const { left, right, top, bottom } = button.getBoundingClientRect();
            const hit = document.elementFromPoint((left + right) / 2, (top + bottom) / 2);
            if (!button.contains(hit)) wrong.push(`${button.ariaLabel} is covered`);
          }
          return [...new Set(wrong)];
        });
        if (found.length) faults.push(`${id} ${width}x${height}: ${found.join(', ')}`);
      }
    }
  }
  expect(faults).toEqual([]);
});

test('the series goes on the inquiry list', async ({ page }) => {
  await open(page, 'hangyodon');
  await page.getByRole('button', { name: 'Add to inquiry list: Hangyodon' }).click();
  await expect(page.locator('header [data-inquiry-count]')).toHaveText('1');
});

test('previous and next go round, and the wall repaints without a page load', async ({ page }) => {
  const first = records.at(0)!, last = records.at(-1)!;
  await open(page, last.id);
  await page.evaluate(() => { (window as any).testKept = true; });
  await pager(page).getByRole('link', { name: `Next ${first.name}` }).click();
  await expect(lettering(page)).toHaveText(first.name);
  await expect.poll(() => roomColor(page)).toBe(rgb(first.room!));
  await pager(page).getByRole('link', { name: `Previous ${last.name}` }).click();
  await expect(lettering(page)).toHaveText(last.name);
  await expect.poll(() => roomColor(page)).toBe(rgb(last.room!));
  expect(await page.evaluate(() => (window as any).testKept), 'no full page load happened').toBe(true);
});

test('every control of the page is at least 44 px tall and shows the focus ring', async ({ page }) => {
  await open(page, 'hangyodon');
  for (const control of await page.locator('main :is(a, button)').all()) {
    expect((await box(control)).bottom - (await box(control)).top).toBeGreaterThanOrEqual(44);
  }
  const next = pager(page).getByRole('link', { name: /^Next/ });
  await pager(page).getByRole('link', { name: /^Previous/ }).focus();
  await page.keyboard.press('Tab');
  await expect(next).toBeFocused();
  expect(await next.evaluate(el => getComputedStyle(el).outlineStyle)).toBe('solid');
});

test('every series has a page that opens clean and fits a small phone', async ({ page }) => {
  test.skip(test.info().project.name !== 'phone-small', 'one size, 24 pages');
  test.setTimeout(300_000);
  expect(records).toHaveLength(24);
  for (const series of records) {
    await open(page, series.id);
    await expect(lettering(page)).toHaveText(series.name);
    await expect(stage(page)).toHaveCount(pictured(series, 'cutout') ? 1 : 0);
    await page.evaluate(() => document.fonts.ready);
    expect(await sideways(page), series.id).toBeLessThanOrEqual(0);
    // The room cuts off what runs out of it, so a name that is too long would not make the page wider.
    await expectNameInside(page, series.id);
    await expect(page.locator('main').getByText('to confirm', { exact: true }), series.id).toHaveCount(series.status === 'hold' ? 1 : 0);
    expect(errors, series.id).toEqual([]);
  }
});

test('the public build has no page for a series on hold', () => {
  test.skip(test.info().project.name !== 'desktop', 'about files, not a window');
  for (const { id, status } of records) {
    const file = new URL(`../../dist/site/products/sparkling-water/${id}/index.html`, import.meta.url);
    if (status === 'hold') expect(existsSync(file), id).toBe(false);
  }
  if (records.every(({ status }) => status === 'hold')) {
    expect(existsSync(new URL('../../dist/site/products/sparkling-water', import.meta.url))).toBe(false);
  }
});
