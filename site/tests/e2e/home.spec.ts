import { readdirSync, readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { test, expect, type Locator, type Page } from '@playwright/test';
import sharp from 'sharp';
import { heroSeries, seriesState, showcaseSeries, type Brand, type Product, type Series } from '../../src/lib/catalog.ts';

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
const products = records<Product>('products').sort((a, b) => a.order - b.order);
const brands = records<Brand>('brands');
const shownCans = showcaseSeries(series, 'preview', heroes)!;
const tiles = series.filter(item => !heroes.includes(item) && seriesState(item, 'preview') !== 'none').slice(0, 6);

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
/** "#FFB877" as the browser writes a computed color. */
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

const skipLink = (page: Page) => page.getByRole('link', { name: 'Skip the exhibit' });
const lettering = (page: Page) => page.locator('[data-lettering]:visible');
const captions = (page: Page) => page.locator('[data-caption]:visible');
/** What the exhibit says about a series, in order, straight from its record. */
const facts = (item: Series) => [
  ...(item.flavor ? [item.flavor.value] : []),
  ...(item.size ? [item.size.value] : []),
  ...(item.designs ? [/ designs?/] : []),
];
/** How far the page scrolls while the room is held still. */
const travel = (page: Page) => page.locator('[data-home]').evaluate((room: HTMLElement) => room.offsetHeight - room.querySelector<HTMLElement>('[data-pin]')!.offsetHeight);
/** Scrolls there at once, and waits until the scene has followed. */
const scrollTo = (page: Page, top: number) => page.evaluate(async top => {
  window.scrollTo({ top, behavior: 'instant' });
  for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame);
}, top);
/** The scene is there once it has written its first number. */
const sceneReady = (page: Page) => expect.poll(() => page.locator('.hero').getAttribute('style'), { timeout: FIRST_FRAME }).toContain('--t');

test.describe('the exhibit', () => {
  test('holds the room for two to two and a half screens, and the name and captions arrive in turn', async ({ page }) => {
    await open(page);
    await sceneReady(page);
    const length = await travel(page);
    const { height, width } = page.viewportSize()!;
    expect(length / height).toBeGreaterThanOrEqual(2);
    expect(length / height).toBeLessThanOrEqual(2.5);
    await expect(headline(page)).toBeVisible();
    await expect(lettering(page).locator(':scope > span')).toHaveCSS('opacity', '0');

    await scrollTo(page, length * 0.4);
    await expect(headline(page)).toHaveCSS('opacity', '0');
    await expect(page.locator('.lead')).toBeHidden();
    await expect(lettering(page)).toHaveText(first.name);
    await expect(lettering(page).locator(':scope > span')).toHaveCSS('opacity', '1');
    await expect(lettering(page)).toHaveCSS('color', rgb(first.lettering!));
    await expect(captions(page).last()).toHaveCSS('opacity', '0');

    await scrollTo(page, length);
    await expect(captions(page).last()).toHaveCSS('opacity', '1');
    await expect(captions(page)).toContainText(facts(first));
    // The can stands in the middle of the room.
    const can = await box(still(page));
    expect(Math.abs((can.left + can.right) / 2 - width / 2)).toBeLessThan(3);
    // The room has not moved.
    expect((await box(page.locator('[data-pin]'))).top).toBeCloseTo(0, 0);
    expect(await sideways(page)).toBe(0);
  });

  test('no caption covers the lettering, the can or a control, at any point and for any series', async ({ page }) => {
    await open(page);
    await sceneReady(page);
    for (const item of heroes) {
      await scrollTo(page, 0);
      await choice(page, item).click();
      await expect(lettering(page)).toHaveText(item.name);
      await expect(captions(page)).toHaveCount(facts(item).length);
      const length = await travel(page);
      for (let i = 0; i < 10; i++) {
        await scrollTo(page, length * i / 9);
        const where = `${item.name}, position ${i + 1} of 10`;
        const [name, can, controls, skip] = await Promise.all([box(lettering(page)), box(still(page)), box(page.locator('.exhibit-stand .designs:visible')), box(skipLink(page))]);
        const all = await Promise.all((await captions(page).all()).map(box));
        const arrived = await captions(page).evaluateAll(all => all.map(caption => Number(getComputedStyle(caption).opacity) > 0));
        for (const [n, caption] of all.entries()) {
          // One that has not arrived cannot be seen. It waits in its place, and never on the lettering's.
          expect(cross(caption, name), `${where}: caption ${n + 1} and the lettering`).toBe(false);
          expect(arrived[n] && cross(caption, can), `${where}: caption ${n + 1} and the can`).toBe(false);
          expect(arrived[n] && cross(caption, controls), `${where}: caption ${n + 1} and the designs`).toBe(false);
          expect(cross(await words(captions(page).nth(n)), skip), `${where}: caption ${n + 1} and the link`).toBe(false);
          expect(caption.left).toBeGreaterThanOrEqual(0);
          expect(caption.right).toBeLessThanOrEqual(page.viewportSize()!.width);
        }
        // Where captions stand side by side, none covers another.
        if (page.viewportSize()!.width >= 960) {
          for (const [n, a] of all.entries()) for (const b of all.slice(n + 1)) expect(cross(a, b), `${where}: two captions`).toBe(false);
        }
        const letters = await words(lettering(page));
        expect(letters.right, `${where}: the lettering fits`).toBeLessThanOrEqual(page.viewportSize()!.width);
        expect(name.top, `${where}: the lettering is under the bar`).toBeGreaterThanOrEqual((await box(page.locator('.bar'))).bottom - 1);
      }
    }
  });

  test('another series chosen in the middle of the scene brings its own name and captions', async ({ page }) => {
    await open(page);
    await sceneReady(page);
    const length = await travel(page);
    await scrollTo(page, length);
    await choice(page, second).click();
    await expect(lettering(page)).toHaveText(second.name);
    await expect(lettering(page).locator(':scope > span')).toHaveCSS('opacity', '1');
    await expect(captions(page)).toContainText(facts(second));
    await expect(captions(page).last()).toHaveCSS('opacity', '1');
    expect(await travel(page)).toBe(length);
    await expect(headline(page)).toHaveCSS('opacity', '0');
    await expect(page.locator('.lead')).toBeHidden();
  });

  test('"Skip the exhibit" is reached by keyboard and leads to the next section', async ({ page }) => {
    await open(page);
    await sceneReady(page);
    for (let i = 0; i < 40 && !await skipLink(page).evaluate(el => el === document.activeElement); i++) await page.keyboard.press('Tab');
    await expect(skipLink(page)).toBeFocused();
    await expect(skipLink(page)).toBeInViewport({ ratio: 1 });
    await expect(skipLink(page)).toHaveCSS('opacity', '1');
    await expect(skipLink(page)).toHaveCSS('outline-style', 'solid');
    expect((await box(skipLink(page))).bottom - (await box(skipLink(page))).top).toBeGreaterThanOrEqual(44);
    await page.keyboard.press('Enter');
    const next = page.locator('#collection');
    await expect(next).toBeFocused();
    await expect.poll(async () => Math.abs((await box(next)).top)).toBeLessThan(2);
    await expect(next.getByRole('heading', { level: 2 })).toBeInViewport();
  });

  test('the bar is White below the room and shows the room at the top', async ({ page }) => {
    await open(page);
    await sceneReady(page);
    await expect.poll(() => barColor(page)).toBe(rgb(first.room!));
    await scrollTo(page, await travel(page));
    await expect.poll(() => barColor(page)).toBe(rgb(first.room!));
    await page.locator('#collection').evaluate(el => el.scrollIntoView({ behavior: 'instant' }));
    await expect.poll(() => barColor(page)).toBe(rgb('#FFFFFF'));
    await scrollTo(page, 0);
    await expect.poll(() => barColor(page)).toBe(rgb(first.room!));
  });

  test('leaving in the middle of the scene and coming back leaves nothing behind', async ({ page }) => {
    await open(page);
    await sceneReady(page);
    await choice(page, second).click();
    await scrollTo(page, await travel(page) * 0.6);
    // The link is on the page but out of sight in the middle of the scene, so it is followed by script.
    await page.locator('.hero .more').first().evaluate((link: HTMLElement) => link.click());
    await expect(headline(page)).toHaveText(first.name);
    await expect.poll(() => rootRoom(page)).toBe(rgb(first.room!));
    await expect(page.locator('.pin-spacer')).toHaveCount(0);
    const bar = page.locator('.bar');
    await expect(bar).not.toHaveAttribute('data-paper');
    await expect(bar).not.toHaveAttribute('style');
    const own = await page.evaluate(() => document.documentElement.getAttribute('style'));
    expect(own).not.toContain(second.room!);
    expect(await page.evaluate(() => document.body.getAttribute('style'))).toBeNull();

    await page.goBack();
    await expect(headline(page)).toHaveText('MEETING HAPPINESS!', { timeout: FIRST_FRAME });
    await sceneReady(page);
    await scrollTo(page, 0);
    await expect(headline(page)).toBeVisible();
    await expect(headline(page)).toHaveCSS('opacity', '1');
    await expect.poll(() => rootRoom(page)).toBe(rgb(first.room!));
    await expect(page.locator('.pin-spacer')).toHaveCount(0);
  });

  test.describe('with reduced motion', () => {
    test.use({ contextOptions: { reducedMotion: 'reduce' } });
    test('stands as stills with the same words, and loads no scroll library', async ({ page }) => {
      const loaded: string[] = [];
      page.on('request', request => loaded.push(request.url()));
      await open(page);
      await expect(lettering(page)).toHaveText(first.name);
      await expect(captions(page)).toContainText(facts(first));
      for (const caption of await captions(page).all()) await expect(caption).toHaveCSS('opacity', '1');
      await expect(page.locator('.stop img:visible')).toHaveCount(facts(first).length);
      await expect(page.locator('.pin-spacer')).toHaveCount(0);
      expect(await page.locator('.hero').getAttribute('style')).toBeNull();
      expect(loaded.filter(url => /gsap|ScrollTrigger/i.test(url))).toEqual([]);
      // Another series changes the stills with it.
      await choice(page, second).click();
      await expect(lettering(page)).toHaveText(second.name);
      await expect(captions(page)).toContainText(facts(second));
      expect(await sideways(page)).toBe(0);
    });

    test('every name keeps the margin on the right', async ({ page }) => {
      await open(page);
      await page.evaluate(() => document.fonts.ready);
      for (const item of heroes) {
        await choice(page, item).click();
        await expect(lettering(page)).toHaveText(item.name);
        const [words, wall] = await lettering(page).evaluate(el => {
          const ends = [...el.querySelectorAll('span span')].map(line => {
            const range = document.createRange();
            range.selectNodeContents(line);
            return range.getBoundingClientRect().right;
          });
          return [Math.max(...ends), el.getBoundingClientRect().right];
        });
        expect(words, item.name).toBeLessThanOrEqual(wall!);
      }
    });
  });

  test('when the scroll library does not arrive, the stills show', async ({ page }) => {
    await page.route(/ScrollTrigger|gsap/i, route => route.abort());
    await open(page);
    await expect(page.locator('.stop img:visible')).toHaveCount(facts(first).length);
    await expect(captions(page).last()).toHaveCSS('opacity', '1');
    errors = errors.filter(text => !/ERR_FAILED/.test(text));
  });
});

/** Windows as phones with their browser's bars showing and small laptops give them, beside the six projects'. */
const WINDOWS = [[320, 568], [360, 640], [375, 553], [375, 667], [390, 664], [393, 660], [412, 740], [960, 540], [960, 600], [1000, 600], [1024, 600], [1100, 620], [1280, 600],
  // And three that a wider search found.
  [320, 720], [640, 660], [960, 900],
  // Where the sentence takes three lines.
  [344, 700], [360, 680], [360, 740], [374, 680]] as const;
/** The short ones the scene must fit all the same, and the ones it cannot, which show the stills. */
const SCENE_IN = ['375x667', '390x664', '393x660', '412x740', '960x600', '1000x600', '1024x600', '1100x620', '1280x600', '640x660', '960x900', '360x680', '360x740', '374x680'];

test.describe('in short and narrow windows', () => {
  // The test sets the size itself, so one project is enough.
  test.beforeEach(({}, { project }) => test.skip(project.name !== 'desktop'));

  for (const [width, height] of WINDOWS) {
    test(`nothing touches another thing at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      const scene = SCENE_IN.includes(`${width}x${height}`);
      if (scene) await sceneReady(page);
      else await expect(page.locator('.stop img:visible')).toHaveCount(facts(first).length);

      for (const item of [first, last]) {
        await scrollTo(page, 0);
        await choice(page, item).click();
        await expect(placard(page)).toContainText(item.name);
        await expect(skipLink(page)).toHaveCSS('opacity', '1');
        const actions = page.locator('.lead .acts > *');
        const apart: Record<string, Box> = {
          headline: await words(headline(page)),
          sentence: await words(page.locator('.lead p')),
          inquiry: await box(actions.first()),
          range: await box(actions.last()),
          placard: await box(placard(page)),
          // The can, and the plinth's front under it: beside the can the stage is only wall.
          can: await box(still(page)),
          controls: await box(stage(page).locator('.controls')),
          switcher: await box(switcher(page)),
          skip: await box(skipLink(page)),
        };
        if (width >= 960) {
          // The plinth as it is drawn: its top, 32 px high, and its front.
          apart.plinth = await page.locator('.home .plinth').evaluate(el => {
            const { left, right, bottom } = el.getBoundingClientRect();
            return { left, right, bottom, top: bottom - parseFloat(getComputedStyle(el, '::after').height) - 32 };
          });
        }
        const onTheStage = (...pair: string[]) => pair.includes('plinth') && pair.some(name => ['can', 'controls', 'switcher'].includes(name));
        const names = Object.keys(apart);
        for (const [i, a] of names.entries()) for (const b of names.slice(i + 1)) {
          if (!onTheStage(a, b)) expect(cross(apart[a]!, apart[b]!), `${item.name}: ${a} and ${b}`).toBe(false);
        }
        // What the held room cuts off, no scrolling brings back.
        const room = await box(page.locator('[data-pin]'));
        for (const name of ['sentence', 'inquiry', 'range', 'skip']) {
          expect(apart[name]!.bottom, `${item.name}: ${name} ends inside the room`).toBeLessThanOrEqual(room.bottom + 0.5);
          if (scene) expect(apart[name]!.bottom, `${item.name}: ${name} ends inside the window`).toBeLessThanOrEqual(height + 0.5);
        }
        for (const target of [actions.first(), actions.last(), skipLink(page)]) await target.click({ trial: true });

        if (!scene) continue;
        const length = await travel(page);
        for (let i = 0; i < 10; i++) {
          await scrollTo(page, length * i / 9);
          const others = {
            lettering: await words(lettering(page)), can: await box(still(page)), designs: await box(page.locator('.exhibit-stand .designs:visible')),
            left: await box(stage(page).locator('.turn-left')), right: await box(stage(page).locator('.turn-right')),
            switcher: await box(switcher(page)), skip: await box(skipLink(page)),
          };
          await expect(skipLink(page)).toBeInViewport({ ratio: 1 });
          for (const caption of await captions(page).all()) {
            if (await caption.evaluate(el => Number(getComputedStyle(el).opacity) === 0)) continue;
            const place = await box(caption);
            for (const [name, other] of Object.entries(others)) expect(cross(place, other), `${item.name}, position ${i + 1} of 10: a caption and ${name}`).toBe(false);
            expect(place.bottom).toBeLessThanOrEqual(height);
          }
        }
      }
      expect(await sideways(page)).toBe(0);
    });
  }

  for (const [width, height] of [[320, 568], [344, 700], [360, 740], [374, 740], [390, 844], [1024, 768]] as const) {
    test(`text keeps its size at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      // Every element that holds words of its own.
      const smallest = async (target: Locator) => {
        const sizes = await target.evaluateAll(all => all.flatMap(el => [el, ...el.querySelectorAll('*')])
          .filter(el => [...el.childNodes].some(node => node.nodeType === Node.TEXT_NODE && node.textContent!.trim()))
          .map(el => parseFloat(getComputedStyle(el).fontSize)));
        expect(sizes.length, 'elements with words').toBeGreaterThan(0);
        return Math.min(...sizes);
      };
      expect(await smallest(page.locator('.lead p')), 'sentence').toBeGreaterThanOrEqual(16);
      expect(await smallest(page.locator('.hero .placard dl')), 'placard').toBeGreaterThanOrEqual(15);
      expect(await smallest(page.locator('[data-caption]')), 'captions').toBeGreaterThanOrEqual(16);
    });
  }

  test('a phone whose bars hide while it scrolls keeps the version it began with', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 629 });
    await open(page);
    await expect(page.locator('.stop img:visible')).toHaveCount(facts(first).length);
    await page.setViewportSize({ width: 375, height: 712 });
    await expect(page.locator('.stop img:visible')).toHaveCount(facts(first).length);
    // Another width is another window.
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('.stop img:visible')).toHaveCount(0);
    await sceneReady(page);
    await page.setViewportSize({ width: 320, height: 568 });
    await expect(page.locator('.stop img:visible')).toHaveCount(facts(first).length);
    expect(await page.locator('.hero').getAttribute('style')).not.toContain('--t');
  });
});

const collection = (page: Page) => page.locator('#collection');
const rail = (page: Page) => collection(page).locator('[data-rail]');
const showcase = (page: Page) => page.locator('[data-showcase]');
const wallOf = (page: Page) => showcase(page).evaluate(el => getComputedStyle(el).backgroundColor);
const brandsSection = (page: Page) => page.locator('main section').filter({ has: page.getByRole('heading', { level: 2, name: 'Brands', exact: true }) });
const wholesale = (page: Page) => page.locator('main section').filter({ has: page.getByRole('heading', { name: 'Bring the collection to your shelves.' }) });

test.describe('the sections below', () => {
  test('have one h1 and a heading each, in order', async ({ page }) => {
    await open(page);
    await expect(headline(page)).toHaveCount(1);
    await expect(page.locator('main').getByRole('heading', { level: 2 })).toHaveText([first.name, 'The collection', shownCans.name, 'Brands', 'Bring the collection to your shelves.']);
    await expect(collection(page).getByRole('heading', { level: 3 })).toHaveText(['High Up', 'KitKat Japan', 'Ramen']);
  });

  test('the rail holds six series that the hero does not, moves by button and by keyboard, and never the page', async ({ page }) => {
    await open(page);
    await expect(rail(page).getByRole('heading', { level: 4 })).toHaveText(tiles.map(({ name }) => name));
    for (const { id, name } of tiles) {
      await expect(rail(page).getByRole('link', { name, exact: true })).toHaveAttribute('href', new RegExp(`products/sparkling-water/${id}/`));
    }
    await expect(rail(page).getByText('to confirm', { exact: true })).toHaveCount(tiles.length);
    const at = () => rail(page).evaluate(el => el.scrollLeft);
    const previous = collection(page).getByRole('button', { name: 'Previous series' });
    const next = collection(page).getByRole('button', { name: 'Next series' });
    await expect(previous).toHaveAttribute('aria-disabled', 'true');
    await next.click();
    await expect.poll(at).toBeGreaterThan(100);
    await expect(previous).toHaveAttribute('aria-disabled', 'false');
    await next.focus();
    await expect(async () => {
      await page.keyboard.press('Enter');
      await expect(next).toHaveAttribute('aria-disabled', 'true', { timeout: 1500 });
    }).toPass({ timeout: 20_000 });
    await expect(next).toBeFocused();
    await rail(page).getByRole('link').last().evaluate(el => scrollBy({ top: el.getBoundingClientRect().top - innerHeight / 2, behavior: 'instant' }));
    await expect(rail(page).getByRole('link').last()).toBeInViewport({ ratio: 1 });
    // The Tab key reaches the first tile again, and brings it into the row.
    await rail(page).getByRole('link').first().focus();
    await expect(rail(page).getByRole('link').first()).toBeInViewport({ ratio: 1 });
    expect(await sideways(page)).toBe(0);
  });

  test('every category leads to its part of the catalog, and names what it shows', async ({ page }) => {
    await open(page);
    await expect(collection(page).getByRole('link', { name: 'All High Up series' })).toHaveAttribute('href', /products\/(index\.html)?#high-up$/);
    for (const [name, id] of [['KitKat Japan', 'kitkat'], ['Ramen', 'ramen']] as const) {
      const wall = collection(page).locator(`[data-category="${id}"]`);
      await expect(wall.getByRole('link', { name })).toHaveAttribute('href', new RegExp(`products/(index\\.html)?#${id}$`));
      const pictures = wall.locator('img');
      const count = await pictures.count();
      expect(count).toBeGreaterThanOrEqual(2);
      expect(count).toBeLessThanOrEqual(3);
      const names = await pictures.evaluateAll(all => all.map(img => (img as HTMLImageElement).alt));
      await expect(wall.locator('.names li')).toContainText(names);
      for (const shown of names) expect(products.some(product => product.name === shown && product.category === id), shown).toBe(true);
      await expect(wall.getByText('to confirm', { exact: true })).toHaveCount(count);
    }
    await collection(page).getByRole('link', { name: 'Ramen' }).click();
    await expect(headline(page)).toHaveText('The catalog');
    await expect(page.locator('[data-group="ramen"]')).toBeVisible();
    await expect(page.locator('[data-group="high-up"]')).toBeHidden();
    expect(await page.evaluate(() => scrollY), 'the page opens at its top').toBe(0);
  });

  test('a can chosen in the showcase paints its wall and not the page', async ({ page }) => {
    await open(page);
    const cans = showcase(page).getByRole('group').getByRole('button');
    await expect(cans).toHaveCount(shownCans.designs!);
    for (const [i, can] of (await cans.all()).entries()) await expect(can).toHaveAccessibleName(`Design ${i + 1}`);
    await expect(cans.first()).toHaveAttribute('aria-pressed', 'true');
    const [root, before] = [await rootRoom(page), await wallOf(page)];
    await cans.nth(2).click();
    await expect(cans.nth(2)).toHaveAttribute('aria-pressed', 'true');
    await expect(cans.first()).toHaveAttribute('aria-pressed', 'false');
    const tint = await cans.nth(2).evaluate(el => el.style.getPropertyValue('--tint'));
    expect(tint).toMatch(/^#[0-9A-F]{6}$/);
    await expect.poll(() => wallOf(page)).toBe(rgb(tint));
    expect(await wallOf(page)).not.toBe(before);
    expect(await rootRoom(page)).toBe(root);
    for (const fact of [shownCans.flavor, shownCans.size, shownCans.caseSize]) if (fact) await expect(showcase(page).locator('.placard')).toContainText(fact.value);
    await expect(showcase(page).getByText('to confirm', { exact: true })).toHaveCount(1);
    await expect(showcase(page).getByRole('link', { name: 'See this series' })).toHaveAttribute('href', new RegExp(shownCans.id));
    await showcase(page).getByRole('button', { name: `Add to inquiry list: ${shownCans.name}` }).click();
    await expect(page.locator('header [data-inquiry-count]')).toHaveText('1');
  });

  test('brands and the wholesale invitation say what their records say', async ({ page }) => {
    await open(page);
    await expect(brandsSection(page).getByRole('listitem')).toHaveCount(brands.length);
    for (const { name } of brands) await expect(brandsSection(page).getByText(name, { exact: true })).toBeVisible();
    await expect(brandsSection(page).getByText('to confirm', { exact: true })).toHaveCount(brands.length);
    const boxed = series.find(item => item.pictures.some(({ kind }) => kind === 'carton'))!;
    const caption = wholesale(page).locator('figcaption');
    await expect(caption).toContainText([boxed.brand, boxed.name].join(' '));
    if (boxed.caseSize) await expect(caption).toContainText(boxed.caseSize.value);
    const faire = wholesale(page).getByRole('link', { name: 'MITIN on Faire' });
    await expect(faire).toHaveAttribute('href', 'https://mitin.faire.com');
    await expect(faire).toHaveAttribute('rel', 'noopener');
    await wholesale(page).getByRole('button', { name: 'Start an inquiry' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
  });

  test('what starts below the screen rises once as it comes into view', async ({ page }) => {
    await open(page);
    const risers = page.locator('[data-rise]');
    expect(await risers.count()).toBeGreaterThanOrEqual(6);
    const lowest = risers.last();
    await expect(lowest).toHaveCSS('opacity', '0');
    await lowest.scrollIntoViewIfNeeded();
    await expect(lowest).toHaveCSS('opacity', '1');
    await expect(lowest).toHaveCSS('translate', /^(none|0px)$/);
    await scrollTo(page, 0);
    await expect(lowest).toHaveCSS('opacity', '1');
  });

  test('controls are 44 px tall, show the keyboard focus, and the page scans clean', async ({ page }) => {
    await open(page);
    await page.locator('footer').scrollIntoViewIfNeeded();
    const low = await page.locator('main :is(a, button):visible').evaluateAll(all => all
      .map(el => ({ text: el.textContent?.trim(), height: el.getBoundingClientRect().height }))
      .filter(({ height }) => height < 43.9));
    expect(low).toEqual([]);
    const plain = await page.locator('main :is(a, button):visible').evaluateAll(all => all.filter(el => {
      (el as HTMLElement).focus({ preventScroll: true });
      return el === document.activeElement && el.matches(':focus-visible') && getComputedStyle(el).outlineStyle !== 'solid';
    }).length);
    expect(plain).toBe(0);
    for (const part of await page.locator('[data-rise]').all()) {
      await part.evaluate(el => el.scrollIntoView({ behavior: 'instant' }));
      await expect(part).toHaveCSS('opacity', '1');
    }
    for (const top of ['0', 'end']) {
      await scrollTo(page, top === '0' ? 0 : await travel(page));
      // The link fades in with the scene. A color halfway is no color to judge.
      if (top === 'end') await expect(skipLink(page)).toHaveCSS('opacity', '1');
      const { violations } = await new AxeBuilder({ page: page as any }).analyze();
      expect(violations.map(({ id, nodes }) => ({ id, where: nodes.map(({ target }) => target) }))).toEqual([]);
    }
    expect(await sideways(page)).toBe(0);
  });

  test.describe('with reduced motion', () => {
    test.use({ contextOptions: { reducedMotion: 'reduce' } });
    test('nothing waits to rise', async ({ page }) => {
      await open(page);
      for (const opacity of await page.locator('[data-rise]').evaluateAll(all => all.map(el => getComputedStyle(el).opacity))) expect(opacity).toBe('1');
      const { violations } = await new AxeBuilder({ page: page as any }).analyze();
      expect(violations.map(({ id, nodes }) => ({ id, where: nodes.map(({ target }) => target) }))).toEqual([]);
    });
  });
});

test('the public Home has its words and the invitation, and nothing that waits for the owner', async () => {
  const html = readFileSync(new URL('../../dist/site/index.html', import.meta.url), 'utf8');
  expect(html).toMatch(/<h1[^>]*>\s*<span[^>]*>MEETING<\/span>\s*<span[^>]*>HAPPINESS!<\/span>/);
  expect(html).toContain('Bring the collection to your shelves.');
  expect(html).not.toContain('to confirm');
  for (const part of ['data-choose-series', 'data-stage', 'data-exhibit', 'data-skip-scene', 'id="collection"', 'data-showcase', '>Brands<', '<figure']) expect(html, part).not.toContain(part);
  for (const { name } of [...series, ...products]) expect(html, name).not.toContain(name);
});

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false });
  test('Home says and shows everything', async ({ page }) => {
    await open(page);
    await expect(headline(page)).toHaveText('MEETING HAPPINESS!');
    await expect(page.locator('main').getByText('MITIN imports snacks and drinks', { exact: false })).toBeVisible();
    await expect(still(page)).toBeVisible();
    await expect(lettering(page)).toHaveText(first.name);
    await expect(captions(page)).toContainText(facts(first));
    for (const caption of await captions(page).all()) await expect(caption).toHaveCSS('opacity', '1');
    for (const part of await page.locator('main section').all()) await expect(part).toBeVisible();
    for (const opacity of await page.locator('[data-rise]').evaluateAll(all => all.map(el => getComputedStyle(el).opacity))) expect(opacity).toBe('1');
    await expect(showcase(page).getByRole('heading', { level: 2 })).toHaveText(shownCans.name);
    await expect(showcase(page).locator('.can img')).toHaveCount(shownCans.designs!);
    await expect(page.locator('button:visible')).toHaveCount(0);
    expect(await sideways(page)).toBe(0);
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
