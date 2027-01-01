// The opening wall of Wholesale, About and Contact, and the texts under it. They are measured on the style
// guide, which has every kind of them; the last tests look at the pages themselves.
import { test, expect, type Locator, type Page } from '@playwright/test';
import { heroSeries, type Series } from '../../src/lib/catalog.ts';
import { invitation } from '../../src/lib/home-walls.ts';
import { wallOf } from '../../src/lib/palette.ts';
import { BARE_WALLS } from '../../src/lib/site-pages.ts';
import type { Text } from '../../src/lib/texts.ts';
import { lastLine, orderedRecords, records, rgb, sideways } from './pages.ts';

const GUIDE = 'styleguide/index.html';
const LOWEST = 420, HIGHEST = .62, SHARE = .7, NARROW = 640, WIDE = 960, MEASURE = 68;

const series = orderedRecords<Series>('series');
const [hero] = heroSeries(series, 'preview');
const invited = invitation(series, 'preview');
const SAMPLES = [
  { name: 'can', title: 'About MITIN', room: hero!.room! },
  { name: 'carton', title: 'Wholesale', room: invited.room },
  { name: 'bare', title: 'Contact', room: BARE_WALLS.contact },
] as const;

const sample = (page: Page, name: string) => page.locator(`[data-opening-sample="${name}"] > .opening`);
const product = (wall: Locator) => wall.locator('.cut, img:not(.cut img)');
async function open(page: Page): Promise<void> {
  await page.goto(GUIDE);
  await page.evaluate(() => document.fonts.ready);
}

/** Where the wall, its letters and its product are in the window, and the height of the top bar above them. */
const places = (wall: Locator) => wall.evaluate(el => {
  const range = document.createRange();
  range.selectNodeContents(el.querySelector('h1')!);
  const box = ({ left, right, top, bottom, width, height }: DOMRect) => ({ left, right, top, bottom, width, height });
  const shown = el.querySelector('.cut, img:not(.cut img)');
  return {
    wall: box(el.getBoundingClientRect()),
    letters: box(range.getBoundingClientRect()),
    title: box(el.querySelector('h1')!.getBoundingClientRect()),
    size: parseFloat(getComputedStyle(el.querySelector('h1')!).fontSize),
    product: shown && box(shown.getBoundingClientRect()),
    bar: document.querySelector('.bar')!.getBoundingClientRect().height,
    window: { width: innerWidth, height: innerHeight },
  };
});

/** Every rule of the wall's measures, for each sample, in the window as it is. */
async function checkWalls(page: Page, when: string): Promise<void> {
  for (const { name } of SAMPLES) {
    const wall = sample(page, name), said = `${name}, ${when}`;
    const at = await places(wall);
    expect(at.wall.height, said).toBeGreaterThanOrEqual(LOWEST - .01);
    expect(at.wall.height, said).toBeLessThanOrEqual(Math.max(LOWEST, HIGHEST * at.window.height) + .01);
    expect(at.wall.width, `${said}: from edge to edge`).toBeCloseTo(await page.evaluate(() => document.documentElement.clientWidth), 0);

    // The letters are large, whole, and clear of the bar that stands on the wall.
    expect(at.size, said).toBeGreaterThanOrEqual(36);
    expect(at.letters.left, said).toBeGreaterThanOrEqual(at.wall.left);
    expect(at.letters.right, said).toBeLessThanOrEqual(at.wall.right);
    expect(at.title.top, said).toBeGreaterThanOrEqual(at.wall.top + at.bar - .01);
    expect(at.title.bottom, said).toBeLessThanOrEqual(at.wall.bottom);
    if (!at.product) continue;

    // A carton is twice as wide as high: where a phone's wall is too narrow for 70% of its height, it takes the width.
    const narrow = name === 'carton' && at.window.width < NARROW && at.product.width >= .9 * at.wall.width;
    if (!narrow) expect(at.product.height / at.wall.height, said).toBeGreaterThanOrEqual(SHARE);
    expect(at.product.left, said).toBeGreaterThanOrEqual(at.wall.left);
    expect(at.product.right, said).toBeLessThanOrEqual(at.wall.right);
    expect(at.product.top, said).toBeGreaterThanOrEqual(at.wall.top + at.bar);
    expect(at.product.bottom, said).toBeLessThan(at.wall.bottom);
    if (at.window.width >= WIDE) expect(at.letters.right, `${said}: lettering beside the product`).toBeLessThan(at.product.left);
    else expect((await lastLine(wall.locator('h1'))).ink, `${said}: lettering above the product`).toBeLessThan(at.product.top);
  }
}

test('the wall keeps its height, its product is large, and the lettering is clear of it', async ({ page }) => {
  await open(page);
  await checkWalls(page, 'this window');
  expect(await sideways(page)).toBe(0);
});

test('the same in more windows: narrow, low, high and very wide', async ({ page }, { project }) => {
  test.skip(project.name !== 'desktop', 'one browser window is resized');
  await open(page);
  const sizes = [[320, 568], [375, 667], [430, 932], [600, 800], [640, 900], [700, 1100], [844, 390], [959, 1200], [960, 540], [960, 1300], [1180, 820], [1920, 1080], [2560, 1440]] as const;
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await checkWalls(page, `${width} x ${height}`);
  }
});

test('the walls are the ones asked for, with the title as lettering, the picture of a record, and its shadow', async ({ page }) => {
  await open(page);
  for (const { name, title, room } of SAMPLES) {
    const wall = sample(page, name);
    await expect(wall).toHaveCSS('background-color', rgb(room));
    const heading = wall.getByRole('heading', { level: 1, name: title, exact: true });
    await expect(heading).toHaveCSS('color', rgb(wallOf(room)!.deep));
    await expect(heading).toHaveCSS('font-weight', '800');
    await expect(product(wall)).toHaveCount(name === 'bare' ? 0 : 1);
    await expect(wall.locator('img')).toHaveCount(name === 'bare' ? 0 : 1);
  }
  const files = { can: hero!.pictures.find(({ kind, design }) => kind === 'cutout' && design === 1)!, carton: invited.boxed!.picture };
  for (const [name, { file, alt }] of Object.entries(files)) {
    const wall = sample(page, name), img = wall.locator('img');
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
    expect(await img.evaluate((el: HTMLImageElement) => el.currentSrc)).toContain(file.split('/')[1]!.replace(/\w+$/, ''));
    await expect(img).toHaveAttribute('alt', name === 'carton' ? `${invited.boxed!.series.brand} shipping carton, ${invited.boxed!.series.name}` : alt);
    // The shadow lies under the product's foot.
    const shadow = await wall.locator('.stands').evaluate(el => {
      const { backgroundImage, bottom, height } = getComputedStyle(el, '::before');
      const foot = el.getBoundingClientRect().bottom;
      return { backgroundImage, top: foot - parseFloat(bottom) - parseFloat(height), low: foot - parseFloat(bottom), foot };
    });
    expect(shadow.backgroundImage).toContain('radial-gradient');
    expect(shadow.top).toBeLessThan(shadow.foot);
    expect(shadow.low).toBeGreaterThan(shadow.foot);
  }
});

test("as the first part of a page the wall is the page's own, so that its color moves with the bar's", async ({ page }) => {
  await open(page);
  const wall = sample(page, 'bare');
  await expect(wall).not.toHaveCSS('background-color', await page.locator('.bar').evaluate(el => getComputedStyle(el).backgroundColor));
  await page.evaluate(() => document.querySelector('main')!.prepend(document.querySelector('[data-opening-sample="bare"] > .opening')!));
  const own = page.locator('main > .opening');
  await expect(own).toHaveCSS('background-color', await page.locator('.bar').evaluate(el => getComputedStyle(el).backgroundColor));
  await expect(own.locator('h1')).toHaveCSS('color', rgb('#784401'));   // the style guide's wall is tangerine
  // It begins at the window's top, and the bar stands on it.
  expect((await own.boundingBox())!.y).toBe(0);
});

const [first, second] = heroSeries(series, 'preview');
for (const { title, address, room } of [
  { title: 'About MITIN', address: 'about/index.html', room: (first?.room ?? BARE_WALLS.about) },
  { title: 'Wholesale', address: 'wholesale/index.html', room: invited.room },
  { title: 'Contact', address: 'contact/index.html', room: (second ?? first)!.room! },
]) {
  test(`${title} opens on its wall, which is the page's own, and the rest of the page is on White`, async ({ page }) => {
    await page.goto(address);
    const wall = page.locator('main > .opening:first-child');
    await expect(wall.getByRole('heading', { level: 1, name: title, exact: true })).toHaveCSS('color', rgb(wallOf(room)!.deep));
    await expect(wall).toHaveCSS('background-color', rgb(room));
    await expect(page.locator('.bar')).toHaveCSS('background-color', rgb(room));
    expect((await wall.boundingBox())!.y).toBe(0);
    const grounds = await page.locator('main > :not(.opening)').evaluateAll(all => all.flatMap(part => [part, ...part.querySelectorAll(':not(.btn)')])
      .map(el => getComputedStyle(el).backgroundColor));
    expect([...new Set(grounds)].filter(color => !['rgba(0, 0, 0, 0)', 'rgb(255, 255, 255)'].includes(color))).toEqual([]);
  });
}

test('each text is a paragraph on White with its heading, "to confirm", and lines of at most 68 characters', async ({ page }) => {
  await open(page);
  const texts = (['about', 'privacy'] as const).flatMap(name => records<Text>('texts').filter(({ page }) => page === name).sort((a, b) => a.order - b.order));
  const shown = page.locator('[data-text]');
  await expect(shown).toHaveCount(texts.length);
  for (const [i, { heading, body, status }] of texts.entries()) {
    const text = shown.nth(i);
    await expect(text.getByRole('heading', { level: 2 })).toHaveText(heading ? [heading] : []);
    await expect(text.getByText(body, { exact: true })).toBeVisible();
    await expect(text.getByText('to confirm', { exact: true })).toHaveCount(status === 'hold' ? 1 : 0);
  }
  const lines = await shown.locator('p:not(.to-confirm)').evaluateAll(all => all.flatMap(el => {
    const node = el.firstChild!, range = document.createRange(), found: number[] = [];
    let top = NaN;
    for (let i = 0; i < node.textContent!.length; i += 1) {
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const at = range.getBoundingClientRect().top;
      if (at !== top) found.push(0);
      top = at;
      found[found.length - 1]! += 1;
    }
    return found;
  }));
  // The space a line breaks at is not seen.
  expect(Math.max(...lines)).toBeLessThanOrEqual(MEASURE + 1);
  if (page.viewportSize()!.width >= 768) expect(Math.max(...lines), 'not needlessly narrow').toBeGreaterThan(50);
});
