import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { test, expect, type Locator, type Page } from '@playwright/test';
import sharp from 'sharp';
import { designPictures, hasCollection, heroSeries, seriesState, showcaseSeries, smallPicture, visible, wallFacts, type Brand, type Product, type Series } from '../../src/lib/catalog.ts';
import { invitation } from '../../src/lib/home-walls.ts';
import { hasTail, widest } from '../../src/lib/lettering.ts';
import { partnerOf, wallOf as wallOfRoom } from '../../src/lib/palette.ts';
import { pagesBuilt } from '../../src/lib/site-pages.ts';
import { CONTENT, LEAST_DOTS, NARROW_WINDOW, PHONES, cardPictures, excused, expectTag, lastLine, records, rgb, roomColor, scrollThrough, sharpness, sideways, tagsIn, tile, tooSoft, waits } from './pages.ts';

// The first frame is slow here: these machines draw WebGL without a graphics card.
const FIRST_FRAME = 45_000;
test.describe.configure({ timeout: 120_000 });

// The records themselves say what the page must show, so that a corrected fact breaks no test.
const series = records<Series>('series').sort((a, b) => a.order - b.order);
const heroes = heroSeries(series, 'preview');
const [first, second] = heroes as [Series, Series];
const last = heroes.at(-1)!;
const products = records<Product>('products').sort((a, b) => a.order - b.order);
const brands = records<Brand>('brands');
const shownCans = showcaseSeries(series, 'preview', heroes)!;
const tiles = series.filter(item => !heroes.includes(item) && seriesState(item, 'preview') !== 'none').slice(0, 6);

/** What the label of a series in the hero, and the showcase, stand for: the series and the picture of each design. */
const withDesigns = (item: Series) => [item, ...designPictures(item, 'preview')];

const open = (page: Page) => page.goto('index.html');
const headline = (page: Page) => page.getByRole('heading', { level: 1 });
const stage = (page: Page) => page.locator('[data-stage]');
const still = (page: Page) => page.locator('[data-still]');
const switcher = (page: Page) => page.getByRole('group', { name: 'Choose a series' });
const choice = (page: Page, { name }: Series) => switcher(page).getByRole('button', { name, exact: true });
/** The shown series' name, brand, facts and link, on the wall. */
const label = (page: Page) => page.locator('.hero .label:visible');
const thumbs = (page: Page) => stage(page).locator('[data-design]:visible');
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

const actions = (page: Page) => page.locator('.lead .acts');
const SENTENCE = 'MITIN imports snacks and drinks and supplies stores across the United States and Canada.';

test.describe('the hero', () => {
  test('says what MITIN does and shows the first series', async ({ page }) => {
    await open(page);
    await expect(page).toHaveTitle('MITIN: imported snacks and drinks for stores');
    await expect(headline(page)).toHaveText('MEETING HAPPINESS!');
    // On a phone the sentence follows in the exhibit.
    await expect(page.locator('main').getByText(SENTENCE).filter({ visible: true })).toHaveCount(1);
    await expect(page.locator('.lead p')).toBeVisible({ visible: page.viewportSize()!.width >= 960 });
    expect(await roomColor(page)).toBe(rgb(first.room!));
    await expect(stage(page)).toHaveAttribute('data-series', first.id);
    await expect(still(page)).toHaveAttribute('fetchpriority', 'high');
    await expect(thumbs(page)).toHaveCount(first.designs!);
    await expect(label(page)).toContainText(first.flavor!.value);
    await expectTag(label(page), withDesigns(first));
  });

  test('the facts are the ones on record, without the brand and the series, which stand above them', async ({ page }) => {
    await open(page);
    await expect(label(page).locator('.series-name')).toHaveText(first.name);
    await expect(label(page).locator('.maker')).toHaveText(first.brand);
    const facts = wallFacts(first);
    await expect(label(page).locator('dt')).toHaveText(facts.map(({ label }) => label));
    await expect(label(page).locator('dd')).toHaveText(facts.map(({ value }) => value));
    const wide = page.viewportSize()!.width >= 960;
    for (const [i, { label: name }] of facts.entries()) {
      await expect(label(page).locator('dd').nth(i)).toBeVisible({ visible: wide || name === 'Flavor' });
    }
  });

  test('is one flat wall: no plinth, no placard, no daylight, no box behind the words', async ({ page }) => {
    await open(page);
    await expect(page.locator('[data-pin] :is(.daylight, .plinth, .placard)')).toHaveCount(0);
    const grounds = await page.locator('.hero :is(.label, .facts, .facts dl, .lead), [data-caption]').evaluateAll(all => all.map(el => {
      const { backgroundColor, backgroundImage, borderStyle } = getComputedStyle(el);
      return `${backgroundColor} ${backgroundImage} ${borderStyle}`;
    }));
    expect(grounds.length).toBeGreaterThan(5);
    expect([...new Set(grounds)]).toEqual(['rgba(0, 0, 0, 0) none none']);
  });

  test('the switcher has a dot of at least 44 px for every series, in the color of its wall', async ({ page }) => {
    await open(page);
    const dots = switcher(page).getByRole('button');
    await expect(dots).toHaveCount(heroes.length);
    for (const [i, item] of heroes.entries()) {
      await expect(dots.nth(i)).toHaveAccessibleName(item.name);
      await expect(dots.nth(i)).toHaveAttribute('aria-pressed', String(i === 0));
      const { width, height } = (await dots.nth(i).boundingBox())!;
      // Firefox gives 43.99998 for 44 where a dot stands at a fraction of a pixel.
      expect(Math.min(width, height), item.name).toBeGreaterThanOrEqual(43.999);
      await dots.nth(i).click();
      await expect(switcher(page).locator('[aria-pressed="true"]')).toHaveCount(1);
      await expect(switcher(page).locator('[aria-pressed="true"] i')).toHaveCSS('background-color', rgb(item.room!));
      // The ring of the chosen one.
      expect(await dots.nth(i).evaluate(el => getComputedStyle(el, '::before').borderTopColor)).toBe(rgb('#14130F'));
      expect(await dots.nth((i + 1) % heroes.length).evaluate(el => getComputedStyle(el, '::before').content)).toBe('none');
    }
  });

  test('the first screen fits the window, and nothing on it covers another thing', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    await page.evaluate(() => document.fonts.ready);
    const { width, height } = page.viewportSize()!;
    for (const item of heroes) {
      await choice(page, item).click();
      await expect(label(page)).toContainText(item.name);
      const tagline = await words(headline(page));
      expect(tagline.left, 'the tagline').toBeGreaterThanOrEqual(0);
      expect(tagline.right, 'the tagline').toBeLessThanOrEqual(width);
      const parts: Record<string, Box> = {
        headline: await box(headline(page)),
        actions: await box(actions(page)),
        can: await box(still(page)),
        label: await box(label(page)),
        controls: await box(stage(page).locator('.controls')),
        switcher: await box(switcher(page)),
      };
      if (width >= 960) parts.sentence = await box(page.locator('.lead p'));
      const names = Object.keys(parts);
      const bar = await box(page.locator('header'));
      for (const name of names) {
        const { left, top, right, bottom } = parts[name]!;
        expect(top, `${item.id}: ${name}`).toBeGreaterThanOrEqual(bar.bottom);
        expect(left, `${item.id}: ${name}`).toBeGreaterThanOrEqual(0);
        expect(right, `${item.id}: ${name}`).toBeLessThanOrEqual(width);
        expect(bottom, `${item.id}: ${name}`).toBeLessThanOrEqual(height);
        for (const other of names) {
          // On a wide wall the can stands in front of the letters.
          if (width >= 960 && [name, other].sort().join() === 'can,headline') continue;
          if (other !== name) expect(cross(parts[name]!, parts[other]!), `${item.id}: ${name} and ${other}`).toBe(false);
        }
      }
    }
  });

  test('"Start an inquiry" leads to Wholesale and "Browse the range" to Products', async ({ page }) => {
    await open(page);
    await page.locator('.hero').getByRole('link', { name: 'Start an inquiry' }).click();
    await expect(page).toHaveTitle('Wholesale | MITIN');
    await open(page);
    await page.locator('.hero').getByRole('link', { name: 'Browse the range' }).click();
    await expect(page).toHaveTitle('The catalog | MITIN');
  });

  test('choosing the second series changes the wall, the can, the designs, the name, the facts and the link', async ({ page }) => {
    await open(page);
    await choice(page, second).click();
    const wall = wallOfRoom(second.room!)!;
    expect(await page.evaluate(() => ['--room', '--deep', '--soft', '--floor'].map(name => document.documentElement.style.getPropertyValue(name))))
      .toEqual([wall.room, wall.deep, wall.soft, wall.floor]);
    await page.waitForTimeout(900);   // the repaint is over by then
    await expect(page.locator('[data-home]')).toHaveCSS('background-color', rgb(wall.room), { timeout: 1 });
    await expect(headline(page)).toHaveCSS('color', rgb(wall.deep), { timeout: 1 });
    await expect(choice(page, second)).toHaveAttribute('aria-pressed', 'true');
    await expect(switcher(page).locator('[aria-pressed="true"]')).toHaveCount(1);
    await expect(stage(page)).toHaveAttribute('data-can', `${second.id}-1`);
    await expect(stage(page)).toHaveAccessibleName(`High Up ${second.name}`);
    await expect(still(page)).toHaveAttribute('alt', second.pictures.find(({ design }) => design === 1)!.alt);
    await expect(thumbs(page)).toHaveCount(second.designs!);
    await expect(stage(page).locator('[data-design][aria-pressed="true"]')).toHaveCount(1);
    await expect(label(page).locator('.series-name')).toHaveText(second.name);
    await expect(label(page).locator('dd')).toHaveText(wallFacts(second).map(({ value }) => value));
    await expect(label(page).getByRole('link', { name: `See this series: ${second.name}`, exact: true })).toHaveAttribute('href', new RegExp(`products/sparkling-water/${second.id}/index\\.html$`));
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
    await expect(label(page)).toContainText(last.name);
    await expect.poll(() => roomColor(page)).toBe(rgb(last.room!));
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
/** The shown series' name, also before the scene, when it is hidden. */
const lettering = (page: Page) => page.locator('[data-exhibit]:not([hidden]) [data-lettering]');
/** What the exhibit says about the series. */
const captions = (page: Page) => page.locator('[data-exhibit] [data-caption]:visible');
/** Those, and on a phone the sentence about MITIN before them. */
const allCaptions = (page: Page) => page.locator('[data-caption]:visible');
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
    await expect(lettering(page)).toBeHidden();

    await scrollTo(page, length * 0.4);
    await expect(headline(page)).toHaveCSS('opacity', '0');
    await expect(page.locator('.lead')).toBeHidden();
    await expect(lettering(page)).toBeVisible();
    await expect(lettering(page)).toHaveText(first.name);
    await expect(lettering(page).locator(':scope > span')).toHaveCSS('opacity', '1');
    await expect(lettering(page)).toHaveCSS('color', rgb(first.lettering!));
    await expect(lettering(page)).toHaveCSS('font-weight', '800');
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
        const [name, can, controls, skip] = await Promise.all([box(lettering(page)), box(still(page)), box(stage(page).locator('.designs:visible')), box(skipLink(page))]);
        const all = await Promise.all((await allCaptions(page).all()).map(box));
        const arrived = await allCaptions(page).evaluateAll(all => all.map(caption => Number(getComputedStyle(caption).opacity) > 0));
        for (const [n, caption] of all.entries()) {
          // One that has not arrived cannot be seen. It waits in its place, and never on the lettering's.
          expect(cross(caption, name), `${where}: caption ${n + 1} and the lettering`).toBe(false);
          expect(arrived[n] && cross(caption, can), `${where}: caption ${n + 1} and the can`).toBe(false);
          expect(arrived[n] && cross(caption, controls), `${where}: caption ${n + 1} and the designs`).toBe(false);
          expect(cross(await words(allCaptions(page).nth(n)), skip), `${where}: caption ${n + 1} and the link`).toBe(false);
          expect(caption.left).toBeGreaterThanOrEqual(0);
          expect(caption.right).toBeLessThanOrEqual(page.viewportSize()!.width);
        }
        // Where captions stand side by side, none covers another.
        if (page.viewportSize()!.width >= 960) {
          for (const [n, a] of all.entries()) for (const b of all.slice(n + 1)) expect(cross(a, b), `${where}: two captions`).toBe(false);
        }
        // On a wide wall the can covers the lowest fifth of the letters at most, and on a phone none.
        const cover = name.bottom - can.top;
        if (i === 9) expect(cover, `${where}: the can over the lettering`).toBeLessThanOrEqual(page.viewportSize()!.width >= 960 ? .2 * (name.bottom - name.top) : 1);
        const letters = await words(lettering(page));
        expect(letters.right, `${where}: the lettering fits`).toBeLessThanOrEqual(page.viewportSize()!.width);
        expect(name.top, `${where}: the lettering is under the bar`).toBeGreaterThanOrEqual((await box(page.locator('.bar'))).bottom - 1);
      }
    }
  });

  test.describe('at a size of its own', () => {
    test.beforeEach(({}, { project }) => test.skip(project.name !== 'desktop', 'it sets the window itself'));
    for (const [width, height] of [[1440, 900], [1280, 720], [1024, 700], [390, 844]] as const) {
      test(`the can hides no tail of a letter in the lettering, and a fifth of the others at most, at ${width}x${height}`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await open(page);
        await page.evaluate(() => document.fonts.ready);
        await sceneReady(page);
        await scrollTo(page, await travel(page) / 2);
        // The dots change the series in the middle of the scene.
        for (const item of heroes) {
          await choice(page, item).click();
          await expect(lettering(page)).toHaveText(item.name);
          await expect(lettering(page).locator(':scope > span')).toHaveCSS('opacity', '1');
          const line = await lastLine(lettering(page)), name = await box(lettering(page)), can = await box(still(page));
          if (width < 960 || hasTail(line.text)) expect(can.top, item.name).toBeGreaterThanOrEqual(line.ink);
          else expect(name.bottom - can.top, item.name).toBeLessThanOrEqual(.2 * (name.bottom - name.top) + .5);
        }
        expect(heroes.filter(({ name }) => hasTail(name)).map(({ id }) => id)).toEqual(expect.arrayContaining(['hangyodon', 'snoopy-pastel']));
      });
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

  test('on a phone the sentence about MITIN comes before the captions, and makes way for them', async ({ page }) => {
    await open(page);
    await sceneReady(page);
    const sentence = page.locator('[data-caption="sentence"]');
    if (page.viewportSize()!.width >= 960) return expect(sentence).toBeHidden();
    const length = await travel(page);
    await expect(sentence).toHaveText(SENTENCE);
    await expect(sentence).toHaveCSS('opacity', '0');
    await scrollTo(page, length * .31);
    await expect(sentence).toHaveCSS('opacity', '1');
    await expect(actions(page)).toBeHidden();
    await scrollTo(page, length * .45);
    await expect(sentence).toHaveCSS('opacity', '0');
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

  test('"Skip the exhibit" leads to a heading too, where that is all there is to lead to', async ({ page }) => {
    await open(page);
    await sceneReady(page);
    // As the build writes it when Home has no collection.
    await skipLink(page).evaluate((link: HTMLAnchorElement) => { link.hash = '#showcase-title'; });
    await skipLink(page).focus();
    await page.keyboard.press('Enter');
    const heading = showcase(page).getByRole('heading', { level: 2 });
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport();
    expect((await box(heading)).top).toBeGreaterThanOrEqual((await box(page.locator('.bar'))).bottom);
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
    await expect.poll(() => roomColor(page)).toBe(rgb(first.room!));
    await expect(page.locator('.pin-spacer')).toHaveCount(0);
    const bar = page.locator('.bar');
    await expect(bar).not.toHaveAttribute('data-white');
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
    await expect.poll(() => roomColor(page)).toBe(rgb(first.room!));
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
  // Phones a little narrower or higher than the usual ones.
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
        await expect(label(page)).toContainText(item.name);
        await expect(skipLink(page)).toHaveCSS('opacity', '1');
        const tagline = await words(headline(page));
        expect(tagline.left, 'the tagline').toBeGreaterThanOrEqual(0);
        expect(tagline.right, 'the tagline').toBeLessThanOrEqual(width);
        const [inquiry, range] = [actions(page).locator('> *').first(), actions(page).locator('> *').last()];
        const apart: Record<string, Box> = {
          headline: await box(headline(page)),
          inquiry: await box(inquiry),
          range: await box(range),
          label: await box(label(page)),
          // Beside the can the stage is only wall.
          can: await box(still(page)),
          controls: await box(stage(page).locator('.controls')),
          switcher: await box(switcher(page)),
          skip: await box(skipLink(page)),
        };
        if (width >= 960) {
          apart.sentence = await box(page.locator('.lead p'));
          expect(apart.headline!.bottom - apart.can!.top, `${item.name}: the can over the headline`).toBeLessThanOrEqual(.2 * (apart.headline!.bottom - apart.headline!.top));
          // In front of the letters, as measured. For the rest of them the can starts below.
          apart.headline!.bottom = Math.min(apart.headline!.bottom, apart.can!.top);
        }
        const names = Object.keys(apart);
        for (const [i, a] of names.entries()) for (const b of names.slice(i + 1)) {
          expect(cross(apart[a]!, apart[b]!), `${item.name}: ${a} and ${b}`).toBe(false);
        }
        // What the held room cuts off, no scrolling brings back.
        const room = await box(page.locator('[data-pin]'));
        for (const name of ['label', 'inquiry', 'range', 'skip']) {
          expect(apart[name]!.bottom, `${item.name}: ${name} ends inside the room`).toBeLessThanOrEqual(room.bottom + 0.5);
          if (scene) expect(apart[name]!.bottom, `${item.name}: ${name} ends inside the window`).toBeLessThanOrEqual(height + 0.5);
        }
        for (const target of [inquiry, range, skipLink(page)]) await target.click({ trial: true });

        if (!scene) continue;
        const length = await travel(page);
        for (let i = 0; i < 10; i++) {
          await scrollTo(page, length * i / 9);
          const others = {
            lettering: await words(lettering(page)), can: await box(still(page)), designs: await box(stage(page).locator('.designs:visible')),
            left: await box(stage(page).locator('.turn-left')), right: await box(stage(page).locator('.turn-right')),
            switcher: await box(switcher(page)), skip: await box(skipLink(page)),
          };
          await expect(skipLink(page)).toBeInViewport({ ratio: 1 });
          for (const caption of await allCaptions(page).all()) {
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
      expect(await smallest(page.locator('.hero .facts dl')), 'facts').toBeGreaterThanOrEqual(16);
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

/** Window sizes, with the least share of the window's height the can takes, and what else must hold there. */
const FIRST_SCREENS = [
  { size: [1440, 900], can: .56, inside: true, covered: .2 },
  { size: [1280, 720], can: .56, inside: true, covered: .2 },
  { size: [1024, 768], can: .56, covered: .2 },
  { size: [960, 900], can: .56, covered: .2 },
  { size: [960, 1020], can: .56, covered: .2 },
  { size: [960, 1060], can: .56, covered: .2 },
  { size: [1024, 1366], can: .56, covered: .2 },
  { size: [1200, 610], can: .48 },
  { size: [1024, 700], can: .48 },
  { size: [390, 844], can: .42, inside: true, covered: 0 },
  { size: [360, 640], can: .36, covered: 0 },
] as const;

test.describe('the first screen', () => {
  test.beforeEach(({}, { project }) => test.skip(project.name !== 'desktop', 'it sets the window itself'));

  for (const { size: [width, height], can: share, ...more } of FIRST_SCREENS) {
    test(`shows the can large, with nothing in its way, at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      await page.evaluate(() => document.fonts.ready);
      await expect(headline(page)).toHaveCSS('font-weight', '800');
      await expect(headline(page)).toHaveCSS('color', rgb(first.lettering!));
      const [meeting, happiness] = await headline(page).locator('span').evaluateAll(all => all.map(el => el.getBoundingClientRect().top)) as [number, number];
      if (width >= 960) expect(happiness).toBeCloseTo(meeting, 0);
      else expect(happiness).toBeGreaterThan(meeting + 20);

      const dots = await box(switcher(page));
      for (const item of heroes) {
        await choice(page, item).click();
        await expect(label(page)).toContainText(item.name);
        const [can, letters] = [await box(still(page)), await box(headline(page))];
        expect((can.bottom - can.top) / height, `${item.name}: the can's height`).toBeGreaterThanOrEqual(share);
        if ('covered' in more) expect(letters.bottom - can.top, `${item.name}: the can over the tagline`).toBeLessThanOrEqual(more.covered * (letters.bottom - letters.top) + .5);
        const parts = {
          facts: await box(label(page)), thumbnails: await box(stage(page).locator('.controls')),
          actions: await box(actions(page)), switcher: await box(switcher(page)),
        };
        expect(parts.switcher.top, `${item.name}: the dots stay where they are`).toBeCloseTo(dots.top, 0);
        const all = Object.entries(parts);
        for (const [i, [name, part]] of all.entries()) {
          for (const [other, place] of all.slice(i + 1)) expect(cross(part, place), `${item.name}: ${name} and ${other}`).toBe(false);
          const over = Math.min(Math.min(part.right, can.right) - Math.max(part.left, can.left), Math.min(part.bottom, can.bottom) - Math.max(part.top, can.top));
          expect(over, `${item.name}: ${name} over the can`).toBeLessThanOrEqual(4);
          if ('inside' in more) {
            expect(Math.min(part.left, part.top), `${item.name}: ${name}`).toBeGreaterThanOrEqual(0);
            expect(part.right, `${item.name}: ${name}`).toBeLessThanOrEqual(width);
            expect(part.bottom, `${item.name}: ${name}`).toBeLessThanOrEqual(height);
          }
        }
      }
    });
  }

  const longest = series.map(({ name }) => name).sort((a, b) => widest([b]) - widest([a]))[0]!;
  for (const [width, height] of [[320, 568], [360, 640], [390, 844]] as const) {
    test(`every name keeps clear of "See this series" at ${width}x${height}, the longest on record as well`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      await page.evaluate(() => document.fonts.ready);
      const apart = async (item: Series, name = item.name) => {
        const [title, link, flavor] = [label(page).locator('.series-name'), label(page).getByRole('link', { name: 'See this series' }), label(page).locator('[data-fact="flavor"] dd')];
        const [letters, linked] = [await words(title), await words(link)];
        expect(cross(letters, linked), `${name} and the link`).toBe(false);
        expect(letters.right, name).toBeLessThanOrEqual(width);
        await expectTag(label(page), withDesigns(item));
        for (const below of [flavor, ...(waits(withDesigns(item)) ? [label(page).getByText('to confirm', { exact: true })] : [])]) {
          expect((await box(below)).top, `${name}: the flavor's line is under the link`).toBeGreaterThanOrEqual(linked.bottom - 1);
        }
        expect(cross(await box(label(page)), await box(switcher(page))), `${name}: the label and the dots`).toBe(false);
        expect((await box(label(page))).bottom, `${name}: the label and the actions`).toBeLessThanOrEqual((await box(actions(page))).top);
      };
      for (const item of heroes) {
        await choice(page, item).click();
        await expect(label(page)).toContainText(item.name);
        await apart(item);
      }
      expect(longest).toBe('Hello Kitty 50th Anniversary');
      // As the build writes it when this series is in the hero.
      await label(page).locator('.series-name').evaluate((el, name) => { el.textContent = name; }, longest);
      await page.locator('[data-home]').evaluate((el: HTMLElement, value) => el.style.setProperty('--widest', value), widest([longest]).toFixed(2));
      await apart(last, longest);
      const parts = [await box(still(page)), await box(stage(page).locator('.controls')), await box(switcher(page)), await box(label(page)), await box(actions(page))];
      for (const [i, part] of parts.entries()) if (i > 0) expect(part.top, `part ${i + 1} is below the one before`).toBeGreaterThanOrEqual(parts[i - 1]!.bottom - 1);
      expect(parts.at(-1)!.bottom).toBeLessThanOrEqual((await box(page.locator('[data-pin]'))).bottom + .5);
      if (height === 844) expect(parts.at(-1)!.bottom).toBeLessThanOrEqual(height);
    });
  }

  test('the shown series has one heading, on the first screen and all through the exhibit', async ({ page }) => {
    await open(page);
    await sceneReady(page);
    for (const item of [first, second]) {
      await scrollTo(page, 0);
      await choice(page, item).click();
      for (const part of [0, .5, 1]) {
        await scrollTo(page, await travel(page) * part);
        await expect(page.locator('[data-home]').getByRole('heading', { level: 2 })).toHaveText([item.name]);
      }
      await expect(lettering(page)).toHaveAttribute('aria-hidden', 'true');
    }
  });

  for (const [width, height] of [[1200, 610], [1024, 700], [1440, 900], [390, 844]] as const) {
    test(`the exhibit's lettering is not there before the scene at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      await expect(lettering(page)).toBeHidden();
      await sceneReady(page);
      await expect(lettering(page)).toBeHidden();
      await scrollTo(page, await travel(page) / 2);
      await expect(lettering(page)).toBeVisible();
      await expect(lettering(page)).toHaveText(first.name);
      await scrollTo(page, 0);
      await expect(lettering(page)).toBeHidden();
    });
  }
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
    expect(await tagsIn(rail(page).getByRole('listitem'))).toEqual(tiles.map(item => Number(waits([item, ...cardPictures(item)]))));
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

  test('every category leads to its page of the catalog, and names what it shows', async ({ page }) => {
    await open(page);
    await expect(collection(page).getByRole('link', { name: 'All High Up series' })).toHaveAttribute('href', /products\/sparkling-water\/index\.html$/);
    for (const [name, id] of [['KitKat Japan', 'kitkat'], ['Ramen', 'ramen']] as const) {
      const wall = collection(page).locator(`[data-category="${id}"]`);
      await expect(wall.getByRole('link', { name })).toHaveAttribute('href', new RegExp(`products/${id}/index\\.html$`));
      const pictures = wall.locator('img');
      const count = await pictures.count();
      expect(count).toBeGreaterThanOrEqual(2);
      expect(count).toBeLessThanOrEqual(3);
      const names = await pictures.evaluateAll(all => all.map(img => (img as HTMLImageElement).alt));
      // Each name stands there alone, or with "to confirm".
      await expect(wall.locator('.names li')).toHaveText(names.map(shown => {
        const product = products.find(product => product.name === shown && product.category === id)!;
        expect(product, shown).toBeDefined();
        return waits([product, smallPicture(product, 'preview')!]) ? `${shown} to confirm` : shown;
      }));
    }
    await collection(page).getByRole('link', { name: 'Ramen' }).click();
    await expect(headline(page)).toHaveText('Ramen');
    expect(await page.evaluate(() => scrollY), 'the page opens at its top').toBe(0);
  });

  test('every tile of the collection is a wall with a floor, and its product is large on it', async ({ page }) => {
    await open(page);
    for (const item of tiles) {
      const field = rail(page).getByRole('listitem').filter({ has: page.getByRole('heading', { name: item.name, exact: true }) }).locator('.field');
      const { wall, band, share, inside } = await tile(field);
      expect(wall, item.name).toBe(rgb(item.room!));
      expect(band, item.name).toContain(rgb(wallOfRoom(item.room)!.floor));
      expect(share, item.name).toBeGreaterThanOrEqual(.62);
      expect(inside, item.name).toBe(true);
    }
    // Two walls that belong to no single product.
    for (const [id, room] of [['kitkat', '#FFE25C'], ['ramen', '#D2ACFF']] as const) {
      const part = collection(page).locator(`[data-category="${id}"]`);
      const names = await part.locator('.field img').evaluateAll(all => all.map(img => (img as HTMLImageElement).alt));
      const files = id === 'ramen' ? names.map(name => products.find(product => product.name === name)!.pictures[0]!.file) : [];
      const { wall, band, share } = await tile(part.locator('.field'), files);
      expect(wall, id).toBe(rgb(room));
      expect(band, id).toContain(rgb(wallOfRoom(room)!.floor));
      expect(share, id).toBeGreaterThanOrEqual(.62);
    }
    for (const name of await collection(page).locator(':is(h3, h4)').all()) {
      await expect(name).toHaveCSS('color', rgb('#14130F'));
      expect(await name.evaluate(el => el.closest('.field') === null)).toBe(true);
    }
  });

  test('list pictures have enough dots for each pixel, on a phone and in a narrow window', async ({ browser, baseURL }) => {
    test.skip(test.info().project.name !== 'desktop', 'it sets the window itself');
    // A tile in the row shows every can of its series, and each of the two walls three products.
    const cans = tiles.reduce((sum, { designs, pictures }) => sum + (designs ?? pictures.filter(({ kind }) => kind === 'cutout').length), 0);
    for (const [inRow, onWalls, least, window] of [...PHONES.map(phone => [2, 1.5, LEAST_DOTS.phone, phone] as const), [.95, .95, LEAST_DOTS.narrow, NARROW_WINDOW] as const]) {
      const page = await browser.newPage({ baseURL, ...window });
      await open(page);
      // The pictures far along the row load only when it is moved, and `scrollThrough` waits for every picture.
      for (const item of await rail(page).getByRole('listitem').all()) {
        await item.evaluate(el => el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }));
        await expect.poll(() => item.locator('img').evaluateAll(all => all.every(img => (img as HTMLImageElement).naturalWidth > 0))).toBe(true);
      }
      await scrollThrough(page);
      const name = `${window.viewport.width} px at ${window.deviceScaleFactor} dots`;
      for (const [pictures, count, dots] of [[rail(page).locator('.field img'), cans, inRow], [collection(page).locator('.wall .field img'), 6, onWalls]] as const) {
        const found = await sharpness(pictures);
        expect(found, name).toHaveLength(count);
        expect(tooSoft(found, dots, least), name).toEqual([]);
        expect(excused(found, dots), name).toEqual([]);
      }
      await page.close();
    }
  });

  test('a can chosen in the showcase paints its wall and not the page', async ({ page }) => {
    await open(page);
    const cans = showcase(page).getByRole('group').getByRole('button');
    await expect(cans).toHaveCount(shownCans.designs!);
    for (const [i, can] of (await cans.all()).entries()) await expect(can).toHaveAccessibleName(`Design ${i + 1}`);
    await expect(cans.first()).toHaveAttribute('aria-pressed', 'true');
    // All four properties move together.
    expect(await showcase(page).evaluate(el => getComputedStyle(el).transitionProperty.split(', ').sort())).toEqual(['--deep', '--floor', '--room', '--soft']);
    const root = await roomColor(page);
    const walls: string[] = [];
    for (const can of await cans.all()) {
      await can.click();
      await expect(can).toHaveAttribute('aria-pressed', 'true');
      await expect(showcase(page).locator('[aria-pressed="true"]')).toHaveCount(1);
      const { room, deep, floor } = wallOfRoom(await can.evaluate(el => el.style.getPropertyValue('--room')))!;
      await expect.poll(() => wallOf(page)).toBe(rgb(room));
      await expect(showcase(page).getByRole('heading', { level: 2 })).toHaveCSS('color', rgb(deep));
      await expect.poll(() => showcase(page).evaluate(el => getComputedStyle(el).getPropertyValue('--floor'))).toBe(rgb(floor));
      expect(await roomColor(page)).toBe(root);
      walls.push(room);
    }
    expect(new Set(walls).size, 'every design has a wall of its own').toBe(walls.length);
    for (const { label, value } of wallFacts(shownCans)) await expect(showcase(page).locator(`[data-fact="${label.toLowerCase()}"] dd`)).toHaveText(value);
    await expectTag(showcase(page), withDesigns(shownCans));
    await expect(showcase(page).getByRole('link', { name: `See this series: ${shownCans.name}`, exact: true })).toHaveAttribute('href', new RegExp(shownCans.id));
    await showcase(page).getByRole('button', { name: `Add to inquiry list: ${shownCans.name}` }).click();
    await expect(page.locator('header [data-inquiry-count]')).toHaveText('1');
  });

  test('the showcase begins on the wall of its first design, and nothing stands in front of its name', async ({ page }) => {
    await open(page);
    const first = showcase(page).getByRole('group').getByRole('button').first();
    await expect(first).toHaveAttribute('aria-pressed', 'true');
    expect(await wallOf(page)).toBe(rgb(await first.evaluate(el => el.style.getPropertyValue('--room'))));
    const { ink } = await lastLine(showcase(page).getByRole('heading', { level: 2 }));
    for (const can of await showcase(page).locator('.can img').all()) expect((await box(can)).top).toBeGreaterThanOrEqual(ink);
  });

  test('the showcase never has the wall of KitKat Japan, of Ramen or of the invitation', async ({ page }) => {
    await open(page);
    const color = (part: Locator) => part.evaluate(el => getComputedStyle(el).backgroundColor);
    const neighbours = [...await Promise.all(['kitkat', 'ramen'].map(id => color(collection(page).locator(`[data-category="${id}"] .field`)))), await color(wholesale(page))];
    expect(neighbours).not.toContain(await wallOf(page));
    for (const can of await showcase(page).getByRole('group').getByRole('button').all()) {
      await can.click();
      const room = rgb(await can.evaluate(el => el.style.getPropertyValue('--room')));
      await expect.poll(() => wallOf(page)).toBe(room);
      expect(neighbours).not.toContain(room);
    }
  });

  test('a showcase with seven designs stays inside the window', async ({ page }) => {
    await open(page);
    // No series has more than four today, so the last one is repeated.
    await showcase(page).locator('.show-cans').evaluate(row => { for (let i = 0; i < 3; i++) row.append(row.lastElementChild!.cloneNode(true)); });
    await expect(showcase(page).locator('.can')).toHaveCount(shownCans.designs! + 3);
    const { width } = page.viewportSize()!;
    const cans = await Promise.all((await showcase(page).locator('.can').all()).map(box));
    for (const { left, right } of cans) {
      expect(left).toBeGreaterThanOrEqual(0);
      expect(right).toBeLessThanOrEqual(width);
    }
    for (const [i, a] of cans.entries()) for (const b of cans.slice(i + 1)) expect(cross(a, b)).toBe(false);
    for (const one of await showcase(page).locator('.can').all()) {
      const [can, picture] = [await box(one), await box(one.locator('img'))];
      expect(picture.left).toBeGreaterThanOrEqual(can.left - 1);
      expect(picture.right).toBeLessThanOrEqual(can.right + 1);
      // Narrower, but not squeezed.
      expect(await one.locator('img').evaluate((el: HTMLImageElement) => getComputedStyle(el).objectFit === 'contain'
        || Math.abs(el.offsetWidth / el.offsetHeight - Number(el.getAttribute('width')) / Number(el.getAttribute('height'))) < .01)).toBe(true);
    }
    expect(await sideways(page)).toBe(0);
  });

  test('the wholesale invitation is a wall its carton stands out against, with the carton large on it', async ({ page }) => {
    await open(page);
    const boxed = series.find(item => item.pictures.some(({ kind }) => kind === 'carton'))!;
    await expect(wholesale(page)).toHaveCSS('background-color', rgb(partnerOf(boxed.room!).room));
    await expect(wholesale(page).getByRole('heading')).toHaveCSS('color', rgb(partnerOf(boxed.room!).deep));
    await expect(wholesale(page).getByRole('link', { name: 'Start an inquiry' })).toHaveCSS('background-color', rgb('#14130F'));
    const [carton, wall] = [await box(wholesale(page).locator('img')), await box(wholesale(page))];
    if (page.viewportSize()!.width === 1440) expect((carton.right - carton.left) / (wall.right - wall.left)).toBeGreaterThanOrEqual(.38);
  });

  test('brands and the wholesale invitation say what their records say', async ({ page }) => {
    await open(page);
    await expect(brandsSection(page).getByRole('listitem')).toHaveCount(brands.length);
    for (const brand of brands) {
      const entry = brandsSection(page).getByRole('listitem').filter({ has: page.getByText(brand.name, { exact: true }) });
      await expect(entry).toBeVisible();
      await expectTag(entry, [brand]);
    }
    const boxed = series.find(item => item.pictures.some(({ kind }) => kind === 'carton'))!;
    const caption = wholesale(page).locator('figcaption');
    await expect(caption).toContainText([boxed.brand, boxed.name].join(' '));
    if (boxed.caseSize) await expect(caption).toContainText(boxed.caseSize.value);
    const faire = wholesale(page).getByRole('link', { name: 'MITIN on Faire' });
    await expect(faire).toHaveAttribute('href', 'https://mitin.faire.com');
    await expect(faire).toHaveAttribute('rel', 'noopener');
    await wholesale(page).getByRole('link', { name: 'Start an inquiry' }).click();
    await expect(page).toHaveTitle('Wholesale | MITIN');
  });

  test('nothing waits for the scroll to appear', async ({ page }) => {
    await open(page);
    await expect(page.locator('[data-rise], [data-waiting]')).toHaveCount(0);
    const below = page.locator('main > section:not([data-home])');
    expect(await below.count()).toBe(4);
    expect(await below.evaluateAll(all => all.flatMap(section => [section, ...section.querySelectorAll('*')]).filter(el => {
      const { opacity, transform, translate } = getComputedStyle(el);
      return opacity !== '1' || transform !== 'none' || translate !== 'none';
    }).map(el => el.className))).toEqual([]);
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
    test('the page scans clean', async ({ page }) => {
      await open(page);
      const { violations } = await new AxeBuilder({ page: page as any }).analyze();
      expect(violations.map(({ id, nodes }) => ({ id, where: nodes.map(({ target }) => target) }))).toEqual([]);
    });
  });
});

test('the public Home has its words and the invitation, each section the records call for, and nothing that waits for the owner', async () => {
  const html = readFileSync(new URL('../../dist/site/index.html', import.meta.url), 'utf8');
  expect(html).toMatch(/<h1[^>]*>\s*<span[^>]*>MEETING<\/span>\s*<span[^>]*>HAPPINESS!<\/span>/);
  const [hero] = html.match(/<section[^>]*data-home[\s\S]*?<\/section>/)!;
  expect(hero).toMatch(/<a[^>]*href="\/wholesale\/"[^>]*>Start an inquiry<\/a>/);
  expect(hero).toMatch(/<a[^>]*href="[^"]*products\/[^"]*"[^>]*>Browse the range<\/a>/);
  expect(html).toContain('Bring the collection to your shelves.');
  expect(html).not.toContain('to confirm');
  const shown = heroSeries(series, 'public');
  expect(html).toMatch(new RegExp(`<html[^>]*style="--room:${shown[0]?.room ?? '#FFFFFF'};`));
  for (const [part, there] of [
    ['data-stage', shown.length > 0], ['data-exhibit', shown.length > 0], ['data-skip-scene', shown.length > 0],
    // One series needs no switcher.
    ['data-choose-series', shown.length > 1],
    ['id="collection"', hasCollection(series, products, 'public')],
    ['data-showcase', showcaseSeries(series, 'public', shown) !== null],
    // The section and the entry in the menus.
    ['>Brands<', pagesBuilt(CONTENT, 'public').has('brands')],
    // Not "<figure": the exhibit has some too.
    ['class="wrap with-carton"', invitation(visible(series, 'public'), 'public').boxed !== undefined],
  ] as const) expect(html.includes(part), part).toBe(there);
  // The longest first: "Transformers Ukiyoe" is not the series "Transformers".
  const all = [...series, ...products].sort((a, b) => b.name.length - a.name.length);
  const inOneLine = html.replace(/<\/span>\s*<span[^>]*>/g, ' ')   // a long name stands in two
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code))).replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  const named = new Set(inOneLine.match(new RegExp(all.map(({ name }) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g')));
  expect(all.filter(({ name, status }) => status === 'hold' && named.has(name)).map(({ name }) => name)).toEqual([]);
});

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false });
  test('Home says and shows everything', async ({ page }) => {
    await open(page);
    await expect(headline(page)).toHaveText('MEETING HAPPINESS!');
    await expect(page.locator('main').getByText(SENTENCE).filter({ visible: true })).toHaveCount(1);
    await expect(still(page)).toBeVisible();
    await expect(lettering(page)).toHaveText(first.name);
    await expect(captions(page)).toContainText(facts(first));
    for (const caption of await captions(page).all()) await expect(caption).toHaveCSS('opacity', '1');
    for (const part of await page.locator('main section').all()) await expect(part).toBeVisible();
    await expect(showcase(page).getByRole('heading', { level: 2 })).toHaveText(shownCans.name);
    await expect(showcase(page).locator('.can img')).toHaveCount(shownCans.designs!);
    await expect(page.locator('button:visible')).toHaveCount(0);
    expect(await sideways(page)).toBe(0);
  });
});

/** Where the words of an element really are: a heading's own box is as wide as its column. */
const words = (target: Locator) => target.evaluate(el => {
  // Without the words that are there for a screen reader only.
  const texts = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, text => text.parentElement!.closest('.unseen') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT);
  const all: DOMRect[] = [];
  while (texts.nextNode()) {
    const range = document.createRange();
    range.selectNodeContents(texts.currentNode);
    all.push(...range.getClientRects());
  }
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
