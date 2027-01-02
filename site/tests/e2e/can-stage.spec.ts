import { test, expect, type Locator, type Page } from '@playwright/test';
import type { Design } from '../../src/scripts/can-stage.ts';
import { BROWSER, type Browser } from './browser.ts';
import { sideways } from './pages.ts';

// The first frame is slow here: these machines draw WebGL without a graphics card.
const FIRST_FRAME = 45_000;
test.describe.configure({ timeout: 120_000 });

// One series with every design cut out, one with only the first two.
const FULL = 'hangyodon';
const PARTIAL = 'pochacco';

const stage = (page: Page, series = FULL) => page.locator(`[data-stage][data-series="${series}"]`);
/** The viewer's canvas. For a moment can.js lays a copy without a role over it, to dissolve a sudden change. */
const canvas = (within: Locator) => within.locator('canvas[role="img"]');
const still = (within: Locator) => within.locator('img').first();
const design = (within: Locator, n: number) => within.getByRole('button', { name: `Design ${n}`, exact: true });
const turn = (within: Locator, way: 'left' | 'right') => within.getByRole('button', { name: `Turn ${way}` });
const src = (within: Locator) => still(within).evaluate((img: HTMLImageElement) => img.currentSrc);
const pressed = (within: Locator) =>
  within.locator('[data-design][aria-pressed="true"]').evaluateAll(all => all.map(el => (el as HTMLElement).dataset.design));

/** Opens the style guide at a stage and waits until its can turns. */
async function openRunning(page: Page, series = FULL): Promise<Locator> {
  await page.goto('styleguide/index.html');
  const found = stage(page, series);
  await found.scrollIntoViewIfNeeded();
  await expect(turn(found, 'right')).toBeEnabled({ timeout: FIRST_FRAME });
  await expect(canvas(found)).toBeVisible();
  return found;
}

/** The viewer goes to the first stage near the screen. Without that one, the second gets it. */
const hideFullStage = (page: Page) => page.addInitScript(id => {
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelector<HTMLElement>(`[data-stage][data-series="${id}"]`)!.style.display = 'none';
  });
}, FULL);

/** How many different colors a 40x40 sample from the middle of an element's screenshot holds. */
async function colorsAtCentre(page: Page, target: Locator): Promise<number> {
  const png = (await target.screenshot()).toString('base64');
  return page.evaluate(async data => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const copy = Object.assign(document.createElement('canvas'), { width: 40, height: 40 });
    const context = copy.getContext('2d')!;
    context.drawImage(image, image.width / 2 - 20, image.height / 2 - 20, 40, 40, 0, 0, 40, 40);
    return new Set(new Uint32Array(context.getImageData(0, 0, 40, 40).data.buffer)).size;
  }, png);
}

// About these machines, not the page: taking a screenshot of WebGL is slow, and drawing without a
// graphics card lacks an extension that three.js asks for (and does without).
const MACHINE = /GPU stall due to ReadPixels|KHR_parallel_shader_compile extension not supported/;

// Astro asks for the next page's styles before it changes to it. On a busy machine the browser sometimes
// notes, seconds later, that this request was not used. The styles themselves are on the page.
const EARLY_STYLES = /\.css was preloaded using link preload but not used/;

/**
 * What only one browser says, about itself and not the page. Anything else that it says still fails the test.
 * Firefox notes that it fills the textures of the can's reflections with nothing before three.js draws into them, stops
 * counting such notes at 32, and notes each 3D context that is given back: by the site when the page is left, through
 * three.js, and by the test that takes it away. One that is lost by itself would name no file.
 */
const OF_THE_BROWSER: Record<Browser, RegExp[]> = {
  chromium: [],
  firefox: [
    /^\[JavaScript Warning: "WebGL warning: (generateMipmap|drawElementsInstanced): Tex image TEXTURE_CUBE_MAP_(POSITIVE|NEGATIVE)_[XYZ] level \d is incurring lazy initialization\."\]$/,
    /^\[JavaScript Warning: "After reporting 32, no further warnings will be reported for this WebGL context\."\]$/,
    /^\[JavaScript Warning: "WebGL context was lost\." \{file: "(http:\S+\/assets\/three-parts\.[\w-]+\.js|debugger eval code[^"]*)" line: \d+\}\]$/,
  ],
  webkit: [],
};
const KNOWN = [MACHINE, EARLY_STYLES, ...OF_THE_BROWSER[BROWSER]];
let problems: string[];
test.beforeEach(({ page }) => {
  problems = [];
  page.on('console', m => ['error', 'warning'].includes(m.type()) && problems.push(m.text()));
  page.on('pageerror', e => problems.push(e.message));
});
test.afterEach(() => expect(problems.filter(text => !KNOWN.some(known => known.test(text)))).toEqual([]));

test('the still shows first, then the 3D can takes its place without moving the page', async ({ page }) => {
  await page.addInitScript(() => {
    (window as any).shift = 0;
    new PerformanceObserver(list => {
      for (const entry of list.getEntries() as any[]) if (!entry.hadRecentInput) (window as any).shift += entry.value;
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto('styleguide/index.html');
  const full = stage(page);
  await full.scrollIntoViewIfNeeded();
  await expect(still(full)).toHaveAttribute('alt', 'High Up sparkling water can, Hangyodon, design 1');
  await expect(full).toHaveAttribute('data-can', 'hangyodon-1');
  await expect(full).toHaveAttribute('data-yaw', '-14');
  const before = await full.boundingBox();

  await expect(canvas(full)).toBeVisible({ timeout: FIRST_FRAME });
  await expect(turn(full, 'right')).toBeEnabled();
  await expect(still(full)).toBeAttached();
  await expect(still(full)).toBeHidden();
  await expect(canvas(full)).toHaveAccessibleName('High Up sparkling water can, Hangyodon, design 1');
  await expect.poll(() => colorsAtCentre(page, canvas(full)), { timeout: FIRST_FRAME }).toBeGreaterThan(20);
  expect((await full.boundingBox())!.height).toBe(before!.height);
  expect(await page.evaluate(() => (window as any).shift)).toBeLessThan(0.1);
});

test('choosing a design changes the can and the pressed button', async ({ page }) => {
  const full = await openRunning(page);
  expect(await pressed(full)).toEqual(['1']);
  await design(full, 3).click();
  await expect(full).toHaveAttribute('data-can', 'hangyodon-3');
  await expect(design(full, 3)).toHaveAttribute('aria-pressed', 'true');
  expect(await pressed(full)).toEqual(['3']);
  await expect(canvas(full)).toHaveAccessibleName('High Up sparkling water can, Hangyodon, design 3', { timeout: FIRST_FRAME });
  await expect(canvas(full)).toBeVisible();
});

test('the turn buttons step by 10 degrees and stop at 20', async ({ page }) => {
  const full = await openRunning(page);
  await turn(full, 'right').click();
  await turn(full, 'right').click();
  await expect(full).toHaveAttribute('data-yaw', '6');
  for (let i = 0; i < 8; i++) await turn(full, 'right').click();
  await expect(full).toHaveAttribute('data-yaw', '20');
  for (let i = 0; i < 6; i++) await turn(full, 'left').click();
  await expect(full).toHaveAttribute('data-yaw', '-20');
});

test('without WebGL the still stays, and choosing a design changes it', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = (kind: string) => {
      if (kind === 'webgl2') (window as any).refused = true;
      return null;
    };
  });
  await page.goto('styleguide/index.html');
  const full = stage(page);
  await full.scrollIntoViewIfNeeded();
  const first = await src(full);
  // The viewer has asked for its context and been refused, so the fallback has done its work.
  await expect.poll(() => page.evaluate(() => (window as any).refused), { timeout: FIRST_FRAME }).toBe(true);
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(still(full)).toBeVisible();
  await expect(turn(full, 'left')).toBeDisabled();
  await expect(turn(full, 'right')).toBeDisabled();
  await design(full, 3).click();
  await expect(full).toHaveAttribute('data-can', 'hangyodon-3');
  await expect.poll(() => src(full)).not.toBe(first);
  await expect(still(full)).toHaveAttribute('alt', 'High Up sparkling water can, Hangyodon, design 3');
  await expect(still(full)).not.toHaveAttribute('srcset');
  expect(await still(full).evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await expect(still(full)).toBeVisible();
});

test('with reduced motion the still stays, and no viewer code is requested', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const files = requested(page);
  await page.goto('styleguide/index.html');
  const full = stage(page);
  await full.scrollIntoViewIfNeeded();
  await page.waitForTimeout(2500);   // nothing should happen, so there is nothing to wait for
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(still(full)).toBeVisible();
  await design(full, 2).click();
  await expect(still(full)).toHaveAttribute('alt', 'High Up sparkling water can, Hangyodon, design 2');
  expect(viewerFiles(files)).toEqual([]);
});

test('impatient clicking while the viewer starts leaves one canvas showing the last choice', async ({ page }) => {
  await recordContexts(page);
  const viewer = await hold(page, /three-parts/);
  await page.goto('styleguide/index.html');
  const full = stage(page);
  // The picture of an earlier choice arrives last of all.
  const slowFile = (await island(full)).find(({ design }) => design === 4)!.file;
  const slow = await hold(page, url => url.pathname.endsWith(slowFile));
  await full.scrollIntoViewIfNeeded();
  await expect.poll(() => liveContexts(page), { timeout: FIRST_FRAME }).toBe(1);
  await expect(page.locator('canvas')).toHaveCount(0);   // begun, and not finished

  await clickDesigns(full, [2, 3, 4, 1, 3]);
  await expect(full).toHaveAttribute('data-can', 'hangyodon-3');
  await expect(turn(full, 'right')).toBeDisabled();      // still not finished
  viewer.release();
  await expect(turn(full, 'right')).toBeEnabled({ timeout: FIRST_FRAME });
  slow.release();
  await page.evaluate(async file => {
    const picture = new Image();
    picture.src = file;
    await picture.decode();
  }, slowFile);
  await expect(page.locator('canvas')).toHaveCount(1);
  await expect(canvas(full)).toHaveAccessibleName('High Up sparkling water can, Hangyodon, design 3', { timeout: FIRST_FRAME });
  await expect(still(full)).toHaveAttribute('alt', 'High Up sparkling water can, Hangyodon, design 3');
  expect(await pressed(full)).toEqual(['3']);
});

test('impatient clicking on a running can ends on the last choice', async ({ page }) => {
  const full = await openRunning(page);
  await clickDesigns(full, [2, 3, 1, 4, 2]);
  await expect(full).toHaveAttribute('data-can', 'hangyodon-2');
  await expect(canvas(full)).toHaveAccessibleName('High Up sparkling water can, Hangyodon, design 2', { timeout: FIRST_FRAME });
  await expect(page.locator('canvas')).toHaveCount(1);
});

test('a design without a cut-out shows its part of the lineup photo, and the 3D can comes back after it', async ({ page }) => {
  await hideFullStage(page);
  const partial = await openRunning(page, PARTIAL);
  await design(partial, 3).click();
  await expect(partial).toHaveAttribute('data-can', 'pochacco-3');
  await expect(canvas(partial)).toBeHidden();
  await expect(still(partial)).toBeVisible();
  expect(await src(partial)).toContain('pochacco');
  await expect(still(partial)).toHaveAttribute('alt', 'High Up sparkling water can, Pochacco, design 3, shown together with the others');
  await expect(turn(partial, 'left')).toBeDisabled();
  await expect(turn(partial, 'right')).toBeDisabled();
  // One can wide, not the whole lineup.
  const box = (await still(partial).boundingBox())!;
  expect(box.width / box.height).toBeCloseTo(1449 / 4 / 565, 1);

  await design(partial, 2).click();
  await expect(partial).toHaveAttribute('data-can', 'pochacco-2');
  await expect(turn(partial, 'right')).toBeEnabled({ timeout: FIRST_FRAME });
  await expect(canvas(partial)).toBeVisible();
  await expect(still(partial)).toBeHidden();
  await expect(page.locator('canvas')).toHaveCount(1);
});

test('designs follow the lineup photo, also where the file names do not', async ({ page }) => {
  await page.goto('styleguide/index.html');
  const friends = stage(page, 'sanrio-friends');
  const [first, second, third] = await island(friends);
  expect(first).toMatchObject({ id: 'sanrio-friends-1', design: 1, view: 'lineup-crop', column: 0, columns: 3 });
  expect(second).toMatchObject({ id: 'sanrio-friends-2', design: 2, view: 'cutout' });
  expect(second!.file).toContain('sanrio-friends-1');
  expect(third).toMatchObject({ id: 'sanrio-friends-3', design: 3, view: 'cutout' });
  expect(third!.file).toContain('sanrio-friends-2');
  // It starts with the first cut-out.
  await expect(friends).toHaveAttribute('data-can', 'sanrio-friends-2');
  await expect(still(friends)).toHaveAttribute('alt', 'High Up sparkling water can, Sanrio Friends, design 2');
});

test('with several stages on a page only the first gets the viewer', async ({ page }) => {
  await openRunning(page);
  const partial = stage(page, PARTIAL);
  await partial.scrollIntoViewIfNeeded();
  await design(partial, 2).click();
  await expect(still(partial)).toHaveAttribute('alt', 'High Up sparkling water can, Pochacco, design 2');
  await page.waitForTimeout(1500);   // longer than the wait before a viewer starts
  await expect(page.locator('canvas')).toHaveCount(1);
  await expect(still(partial)).toBeVisible();
  await expect(turn(partial, 'right')).toBeDisabled();
});

test('when the browser takes the 3D can away the still shows again', async ({ page }) => {
  const full = await openRunning(page);
  await design(full, 2).click();
  await expect(canvas(full)).toHaveAccessibleName('High Up sparkling water can, Hangyodon, design 2', { timeout: FIRST_FRAME });
  await canvas(full).evaluate((el: HTMLCanvasElement) => el.getContext('webgl2')!.getExtension('WEBGL_lose_context')!.loseContext());
  await expect(still(full)).toBeVisible();
  await expect(still(full)).toHaveAttribute('alt', 'High Up sparkling water can, Hangyodon, design 2');
  await expect(turn(full, 'right')).toBeDisabled();
  await design(full, 4).click();
  await expect(still(full)).toHaveAttribute('alt', 'High Up sparkling water can, Hangyodon, design 4');
});

test('leaving and returning three times leaves one canvas and no live viewer behind', async ({ page }) => {
  await recordContexts(page);
  await openRunning(page);
  await page.evaluate(() => { (window as any).testKept = true; });
  for (let i = 0; i < 3; i++) {
    await leave(page);
    await comeBack(page);
    await expect(turn(stage(page), 'right')).toBeEnabled({ timeout: FIRST_FRAME });
  }
  await expect(page.locator('canvas')).toHaveCount(1);
  await expect.poll(() => liveContexts(page)).toBe(1);
  expect(await page.evaluate(() => (window as any).testKept), 'no full page load happened').toBe(true);
});

test('leaving while the viewer is still starting gives it up', async ({ page }) => {
  await recordContexts(page);
  // three.js is held back until the page has been left and opened again.
  const viewer = await hold(page, /three-parts/);
  await page.goto('styleguide/index.html');
  await stage(page).scrollIntoViewIfNeeded();
  await expect.poll(() => liveContexts(page), { timeout: FIRST_FRAME }).toBe(1);
  await leave(page);
  await comeBack(page);
  await expect.poll(() => liveContexts(page), { timeout: FIRST_FRAME }).toBe(2);
  viewer.release();
  await expect(turn(stage(page), 'right')).toBeEnabled({ timeout: FIRST_FRAME });
  await expect(page.locator('canvas')).toHaveCount(1);
  await expect.poll(() => liveContexts(page), { timeout: FIRST_FRAME }).toBe(1);
});

test('every control of the stage is at least 44 px tall and reachable by keyboard', async ({ page }) => {
  const full = await openRunning(page);
  for (const button of await full.getByRole('button').all()) {
    const { width, height } = (await button.boundingBox())!;
    expect(Math.min(width, height)).toBeGreaterThanOrEqual(44);
  }
  await design(full, 1).focus();
  await page.keyboard.press('Tab');
  await expect(design(full, 2)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(full).toHaveAttribute('data-can', 'hangyodon-2');
  expect(await design(full, 2).evaluate(el => getComputedStyle(el).outlineStyle)).toBe('solid');
});

test('the stage fits the page without sideways scrolling', async ({ page }) => {
  await page.goto('styleguide/index.html');
  for (const series of [FULL, PARTIAL]) {
    const beyond = await stage(page, series).evaluate(el => {
      const { right } = el.parentElement!.getBoundingClientRect();
      return [...el.querySelectorAll('button')].filter(button => button.getBoundingClientRect().right > right).length;
    });
    expect(beyond).toBe(0);
  }
  expect(await sideways(page)).toBeLessThanOrEqual(0);
});

test('a page without a stage requests no viewer code', async ({ page }) => {
  const files = requested(page);
  await page.goto('products/index.html', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);   // longer than the wait before a viewer starts
  expect(files.length).toBeGreaterThan(0);
  expect(viewerFiles(files)).toEqual([]);
});

/** What the page hands to the stage's script. */
const island = (within: Locator): Promise<Design[]> =>
  within.locator('[data-designs]').evaluate(el => JSON.parse(el.textContent!));

/** Clicks from inside the page, 50 ms apart, so that the clicks do not wait for anything. */
const clickDesigns = (within: Locator, numbers: number[]) => within.evaluate(async (el, all) => {
  for (const n of all) {
    el.querySelector<HTMLElement>(`[data-design="${n}"]`)!.click();
    await new Promise(resolve => setTimeout(resolve, 50));
  }
}, numbers);

/** Keeps the matching files from arriving until they are released. */
async function hold(page: Page, files: RegExp | ((url: URL) => boolean)): Promise<{ release: () => void }> {
  let release = () => {};
  const released = new Promise<void>(resolve => { release = resolve; });
  await page.route(files, async route => { await released; await route.continue(); });
  return { release };
}

async function leave(page: Page): Promise<void> {
  // To Products, which has no stage of its own.
  await page.locator('footer').getByRole('link', { name: 'Products' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'The catalog' })).toBeVisible();
  await expect(page.locator('canvas')).toHaveCount(0);
}
async function comeBack(page: Page): Promise<void> {
  await page.getByRole('link', { name: 'Style guide' }).click();
  await stage(page).scrollIntoViewIfNeeded();
}

/** Notes every WebGL context the page makes, to see that the old ones are given back. */
const recordContexts = (page: Page) => page.addInitScript(() => {
  const made = new Set<WebGL2RenderingContext>();
  (window as any).contexts = made;
  const original = HTMLCanvasElement.prototype.getContext as any;
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args: any[]) {
    const context = original.apply(this, args);
    if (args[0] === 'webgl2' && context) made.add(context);
    return context;
  } as any;
});
const liveContexts = (page: Page) => page.evaluate(() =>
  [...(window as any).contexts as Set<WebGL2RenderingContext>].filter(context => !context.isContextLost()).length);

function requested(page: Page): string[] {
  const files: string[] = [];
  page.on('request', request => files.push(new URL(request.url()).pathname.split('/').at(-1)!));
  return files;
}
const viewerFiles = (files: string[]) => files.filter(name => /three|can\./.test(name));
