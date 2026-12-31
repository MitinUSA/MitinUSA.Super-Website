import { readdirSync, readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { test, expect, type Locator, type Page } from '@playwright/test';
import sharp from 'sharp';
import { heroSeries, type Series } from '../../src/lib/catalog.ts';

// The first frame is slow here: these machines draw WebGL without a graphics card.
const FIRST_FRAME = 45_000;
test.describe.configure({ timeout: 120_000 });

// The records themselves say what the page must show, so that a corrected fact breaks no test.
function records<T>(name: string): T[] {
  const folder = new URL(`../../src/content/${name}/`, import.meta.url);
  return readdirSync(folder).map(file => JSON.parse(readFileSync(new URL(file, folder), 'utf8')) as T);
}
const series = records<Series>('series').sort((a, b) => a.order - b.order);
const heroes = heroSeries(series, 'preview');
const [first, second] = heroes as [Series, Series];
const last = heroes.at(-1)!;

const open = (page: Page) => page.goto('index.html');
const headline = (page: Page) => page.getByRole('heading', { level: 1 });
const stage = (page: Page) => page.locator('[data-stage]');
const still = (page: Page) => page.locator('[data-still]');
const switcher = (page: Page) => page.getByRole('group', { name: 'Choose a series' });
const choice = (page: Page, { name }: Series) => switcher(page).getByRole('button', { name, exact: true });
const placard = (page: Page) => page.locator('.hero .placard:visible');
const thumbs = (page: Page) => stage(page).locator('[data-design]:visible');
const rootRoom = (page: Page) => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--room'));
const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
/** "#B7DADD" as the browser writes a computed color. */
const rgb = (hex: string) => `rgb(${[1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16)).join(', ')})`;
const box = async (target: Locator) => {
  const { x, y, width, height } = (await target.boundingBox())!;
  return { left: x, top: y, right: x + width, bottom: y + height };
};
/** The color the bar really shows, near its left end. */
async function barColor(page: Page): Promise<string> {
  const [r, g, b] = await sharp(await page.screenshot({ clip: { x: 2, y: 20, width: 4, height: 4 } })).removeAlpha().raw().toBuffer();
  return `rgb(${r}, ${g}, ${b})`;
}

let errors: string[];
test.beforeEach(({ page }) => {
  errors = [];
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', e => errors.push(e.message));
});
test.afterEach(() => expect(errors).toEqual([]));

test.describe('the hero', () => {
  test('says what MITIN does and stands the first series on the plinth', async ({ page }) => {
    await open(page);
    await expect(page).toHaveTitle('MITIN: imported snacks and drinks for stores');
    await expect(headline(page)).toHaveText('MEETING HAPPINESS!');
    await expect(page.locator('main').getByText('MITIN imports snacks and drinks and supplies stores across the United States and Canada.')).toBeVisible();
    expect(await rootRoom(page)).toBe(rgb(first.room!));
    await expect(stage(page)).toHaveAttribute('data-series', first.id);
    await expect(still(page)).toHaveAttribute('fetchpriority', 'high');
    await expect(thumbs(page)).toHaveCount(first.designs!);
    await expect(placard(page)).toContainText(first.flavor!.value);
    await expect(placard(page).getByText('to confirm', { exact: true })).toHaveCount(1);
  });

  test('the first screen fits the window, and nothing on it covers another thing', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    await page.evaluate(() => document.fonts.ready);
    const { width, height } = page.viewportSize()!;
    for (const item of heroes) {
      await choice(page, item).click();
      await expect(placard(page)).toContainText(item.name);
      const parts = {
        headline: await words(headline(page)),
        sentence: await words(page.locator('.lead p')),
        actions: await words(page.locator('.lead .acts')),
        can: await box(still(page)),
        placard: await box(placard(page)),
        controls: await box(stage(page).locator('.controls')),
        switcher: await box(switcher(page)),
      };
      const names = Object.keys(parts) as (keyof typeof parts)[];
      const bar = await box(page.locator('header'));
      for (const name of names) {
        const { left, top, right, bottom } = parts[name];
        expect(top, `${item.id}: ${name}`).toBeGreaterThanOrEqual(bar.bottom);
        expect(left, `${item.id}: ${name}`).toBeGreaterThanOrEqual(0);
        expect(right, `${item.id}: ${name}`).toBeLessThanOrEqual(width);
        expect(bottom, `${item.id}: ${name}`).toBeLessThanOrEqual(height);
        for (const other of names) {
          if (other !== name) expect(cross(parts[name], parts[other]), `${item.id}: ${name} and ${other}`).toBe(false);
        }
      }
    }
  });

  test('"Start an inquiry" opens the drawer and "Browse the range" leads to Products', async ({ page }) => {
    await open(page);
    await page.locator('.hero').getByRole('button', { name: 'Start an inquiry' }).click();
    await expect(page.locator('#inquiry-list')).toBeVisible();
    await page.keyboard.press('Escape');
    await page.locator('.hero').getByRole('link', { name: 'Browse the range' }).click();
    await expect(page).toHaveTitle('The catalog | MITIN');
  });

  test('choosing the second series changes the wall, the can, the designs, the placard, the link and the lettering', async ({ page }) => {
    await open(page);
    await choice(page, second).click();
    await expect.poll(() => rootRoom(page), { timeout: 1200 }).toBe(rgb(second.room!));
    await expect(choice(page, second)).toHaveAttribute('aria-pressed', 'true');
    await expect(switcher(page).locator('[aria-pressed="true"]')).toHaveCount(1);
    await expect(stage(page)).toHaveAttribute('data-can', `${second.id}-1`);
    await expect(stage(page)).toHaveAccessibleName(`High Up ${second.name}`);
    await expect(still(page)).toHaveAttribute('alt', second.pictures.find(({ design }) => design === 1)!.alt);
    await expect(thumbs(page)).toHaveCount(second.designs!);
    await expect(stage(page).locator('[data-design][aria-pressed="true"]')).toHaveCount(1);
    await expect(placard(page)).toContainText(second.name);
    await expect(placard(page)).toContainText(second.flavor!.value);
    await expect(placard(page).getByRole('link', { name: 'See this series' })).toHaveAttribute('href', new RegExp(`products/sparkling-water/${second.id}/index\\.html$`));
    await thumbs(page).nth(1).click();
    await expect(stage(page)).toHaveAttribute('data-can', `${second.id}-2`);
  });

  test('with reduced motion the wall changes at once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    const room = await choice(page, second).evaluate((button: HTMLElement) => {
      button.click();
      return getComputedStyle(document.documentElement).getPropertyValue('--room');
    });
    expect(room).toBe(rgb(second.room!));
  });

  test('the still of another series shows first, then its 3D can on the same canvas', async ({ page }) => {
    await open(page);
    const canvas = stage(page).locator('canvas[role="img"]');
    await expect(canvas).toBeVisible({ timeout: FIRST_FRAME });
    await canvas.evaluate(el => { el.dataset.testKept = 'yes'; });
    // Notes whether the new series' still was on show before its 3D can.
    await stage(page).evaluate((el, id) => new MutationObserver(() => {
      const still = el.querySelector<HTMLImageElement>('[data-still]')!;
      if (!el.hasAttribute('data-3d') && still.src.includes(id)) el.dataset.testStill = 'seen';
    }).observe(el, { attributeFilter: ['data-3d'] }), second.id);
    await choice(page, second).click();
    await expect(canvas).toHaveAccessibleName(`High Up sparkling water can, ${second.name}, design 1`, { timeout: FIRST_FRAME });
    await expect(canvas).toBeVisible();
    await expect(stage(page)).toHaveAttribute('data-test-still', 'seen');
    await expect(canvas).toHaveAttribute('data-test-kept', 'yes');
  });

  test('five quick changes leave one canvas and the last series', async ({ page }) => {
    await open(page);
    await expect(stage(page).locator('canvas[role="img"]')).toBeVisible({ timeout: FIRST_FRAME });
    await switcher(page).evaluate(async (group, ids) => {
      for (const id of ids) {
        group.querySelector<HTMLElement>(`[data-choose-series="${id}"]`)!.click();
        await new Promise(resolve => setTimeout(resolve, 50));
      }
    }, [heroes[1]!.id, heroes[2]!.id, heroes[3]!.id, heroes[1]!.id, last.id]);
    await expect(placard(page)).toContainText(last.name);
    await expect.poll(() => rootRoom(page)).toBe(rgb(last.room!));
    await expect(stage(page)).toHaveAttribute('data-can', `${last.id}-1`);
    const canvas = page.locator('canvas');
    await expect(stage(page).locator('canvas[role="img"]')).toHaveAccessibleName(`High Up sparkling water can, ${last.name}, design 1`, { timeout: FIRST_FRAME });
    await expect(canvas).toHaveCount(1);
    await expect(canvas).toBeVisible();
    await expect(still(page)).toHaveAttribute('alt', `High Up sparkling water can, ${last.name}, design 1`);
  });

  test('five quick changes while the viewer is still starting end the same way', async ({ page }) => {
    let release = () => {};
    const released = new Promise<void>(resolve => { release = resolve; });
    await page.route(/three-parts/, async route => { await released; await route.continue(); });
    const starting = page.waitForRequest(/three-parts/, { timeout: FIRST_FRAME });
    await open(page);
    await starting;
    for (const item of [heroes[1]!, heroes[2]!, heroes[3]!, first, last]) await choice(page, item).click();
    release();
    await expect(stage(page).locator('canvas[role="img"]')).toHaveAccessibleName(`High Up sparkling water can, ${last.name}, design 1`, { timeout: FIRST_FRAME });
    await expect(page.locator('canvas')).toHaveCount(1);
    await expect(page.locator('canvas')).toBeVisible();
  });
});

/** Where the words of an element really are: a heading's own box is as wide as its column. */
const words = (target: Locator) => target.evaluate(el => {
  const range = document.createRange();
  range.selectNodeContents(el);
  const all = [...range.getClientRects()];
  return {
    left: Math.min(...all.map(({ left }) => left)), top: Math.min(...all.map(({ top }) => top)),
    right: Math.max(...all.map(({ right }) => right)), bottom: Math.max(...all.map(({ bottom }) => bottom)),
  };
});
type Box = Awaited<ReturnType<typeof box>>;
/** Whether two boxes share more than an edge. */
function cross(a: Box, b: Box): boolean {
  return Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
}
