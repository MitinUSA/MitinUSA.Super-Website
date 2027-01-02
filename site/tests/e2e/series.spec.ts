import { existsSync } from 'node:fs';
import { test, expect, type Locator, type Page } from '@playwright/test';
import { pagePictures, seriesPage, visible, wallFacts, type Series } from '../../src/lib/catalog.ts';
import { partnerOf, wallOf } from '../../src/lib/palette.ts';
import { doorLettering, hasTail } from '../../src/lib/lettering.ts';
import { expectTag, lastLine, orderedRecords, rgb, roomColor, seriesOf, sideways } from './pages.ts';

// The first frame is slow here: these machines draw WebGL without a graphics card.
const FIRST_FRAME = 45_000;
test.describe.configure({ timeout: 120_000 });

// The records themselves say what a page must show, so that a corrected fact breaks no test.
const records = orderedRecords<Series>('series');
const record = (id: string) => records.find(series => series.id === id)!;
const pictured = (series: Series, kind: string) => series.pictures.some(picture => picture.kind === kind);

const open = (page: Page, id: string) => page.goto(`products/sparkling-water/${id}/index.html`);
const room = (page: Page) => page.locator('.room');
const lettering = (page: Page) => page.getByRole('heading', { level: 1 });
const stage = (page: Page) => page.locator('[data-stage]');
const thumbs = (page: Page) => stage(page).locator('[data-design]');
/** The can, or the lineup photo of a series without one. */
const product = (page: Page) => room(page).locator('[data-still], .print img');
/** The flavor and the brand at the lower left, and the other facts at the lower right. */
const who = (page: Page) => room(page).locator('.who');
const flavor = (page: Page) => who(page).getByRole('heading', { level: 2 });
const facts = (page: Page) => room(page).locator('.facts');
const fact = (page: Page, label: string) =>
  facts(page).locator('dl > div').filter({ has: page.getByText(label, { exact: true }) }).locator('dd');
const labels = (page: Page) => facts(page).locator('dt').allTextContents();
/** The one on the first screen. The section on White has another. */
const addButton = (page: Page) => room(page).getByRole('button', { name: /^Add to inquiry list/ });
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
/** How many lines the name takes. */
const linesOf = (page: Page) => lettering(page).evaluate(el => {
  const tops = [...el.querySelectorAll('span')].flatMap(line => {
    const range = document.createRange();
    range.selectNodeContents(line);
    return [...range.getClientRects()].map(({ top }) => Math.round(top));
  });
  return new Set(tops).size;
});
/** How much of the name's height the product stands in front of. */
async function covered(page: Page): Promise<number> {
  const name = await box(lettering(page)), object = await box(product(page));
  return Math.max(0, name.bottom - object.top) / (name.bottom - name.top);
}


let errors: string[];
test.beforeEach(({ page }) => {
  errors = [];
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', e => errors.push(e.message));
});
test.afterEach(() => expect(errors).toEqual([]));

const STATES = ['full', 'partial', 'lineup'] as const;

for (const state of STATES) {
  test(`${state}: the name is the lettering of the series' own wall`, async ({ page }) => {
    const series = seriesOf(state);
    await open(page, series.id);
    await expect(page).toHaveTitle(`${series.name}, High Up sparkling water | MITIN`);
    expect(await roomColor(page)).toBe(rgb(series.room!));
    await expect(lettering(page)).toHaveCount(1);
    await expect(lettering(page)).toHaveText(series.name);
    await expect(lettering(page)).toHaveCSS('color', rgb(wallOf(series.room)!.deep));
    await expect(lettering(page)).toHaveCSS('font-weight', '800');
  });

  test(`${state}: the flavor and the brand, the other facts of the record, and the button, without a box`, async ({ page }) => {
    const series = seriesOf(state);
    await open(page, series.id);
    await expect(flavor(page)).toContainText(series.flavor!.value);
    await expect(who(page).locator('.maker')).toHaveText(series.brand);
    const others = wallFacts(series).filter(({ label }) => label !== 'Flavor');
    expect(await labels(page)).toEqual(others.map(({ label }) => label));
    await expect(facts(page).locator('dd')).toHaveText(others.map(({ value }) => value));
    // At most once on the whole page, and that is with the facts.
    for (const place of [page.locator('main'), facts(page)]) await expectTag(place, [series, ...pagePictures(series, 'preview').all]);
    const grounds = await room(page).locator('.who, .about, .facts, .facts dl').evaluateAll(all => all.map(el => {
      const { backgroundColor, backgroundImage, borderStyle } = getComputedStyle(el);
      return `${backgroundColor} ${backgroundImage} ${borderStyle}`;
    }));
    expect(grounds).toHaveLength(4);
    expect([...new Set(grounds)]).toEqual(['rgba(0, 0, 0, 0) none none']);
    await expect(addButton(page)).toHaveCSS('background-color', rgb('#14130F'));
    await expect(addButton(page)).toHaveCSS('color', rgb('#FFFFFF'));
    await expect(page.locator('main').locator('.plinth, .placard, .daylight')).toHaveCount(0);
  });
}

test.describe('sizes', () => {
  // These set the window themselves, and have no 3D, which would only slow them down.
  test.beforeEach(async ({ page }, { project }) => {
    test.skip(project.name !== 'desktop', 'it sets the window itself');
    await page.emulateMedia({ reducedMotion: 'reduce' });
  });
  const at = async (page: Page, id: string, width: number, height: number) => {
    await page.setViewportSize({ width, height });
    await open(page, id);
    await page.evaluate(() => document.fonts.ready);
  };

  for (const state of ['full', 'partial'] as const) {
    for (const [width, height, least, most] of [[1440, 900, .56, .2], [1280, 720, .56, .2], [390, 844, .42, 0]] as const) {
      test(`${state}: the can is the largest thing at ${width}x${height}`, async ({ page }) => {
        await at(page, seriesOf(state).id, width, height);
        const can = await box(product(page));
        expect((can.bottom - can.top) / height).toBeGreaterThanOrEqual(least);
        expect(Math.abs((can.left + can.right) / 2 - width / 2)).toBeLessThan(2);
        expect(await covered(page)).toBeLessThanOrEqual(most);
      });
    }
  }

  for (const id of [seriesOf('lineup').id, 'marvel-5gs']) {
    test(`lineup: the photo of ${id} is as wide as the wall allows, and nothing chooses or turns a design`, async ({ page }) => {
      for (const [width, height] of [[1440, 900], [1024, 768], [1024, 700], [390, 844]] as const) {
        await at(page, id, width, height);
        const { left, right } = await box(product(page));
        expect(right - left, `${width}`).toBeGreaterThanOrEqual(.7 * width);
        expect(right - left, `${width}`).toBeLessThanOrEqual(1100);
        expect(Math.abs((left + right) / 2 - width / 2), `${width}`).toBeLessThan(2);
        expect(await covered(page), `${width}`).toBeLessThanOrEqual(width >= 960 ? .2 : 0);
        await expect(page.locator('[data-stage], [data-design], [data-turn]')).toHaveCount(0);
      }
    });
  }

  for (const id of ['hangyodon', 'snoopy-pastel', 'pompompurin', 'bunny-konbini', 'hello-kitty-50th']) {
    for (const [width, height, least] of [[1440, 900, .56], [1280, 720, .56], [1024, 700, .48], [390, 844, .42]] as const) {
      test(`the product hides no tail of a letter in the name of ${id} at ${width}x${height}`, async ({ page }) => {
        await at(page, id, width, height);
        const object = await box(product(page));
        expect(object.top).toBeGreaterThanOrEqual((await lastLine(lettering(page))).ink);
        if (id !== 'hello-kitty-50th') expect((object.bottom - object.top) / height).toBeGreaterThanOrEqual(least);
      });
    }
  }

  for (const id of ['kuromi-goth', 'transformers']) {
    for (const [width, height] of [[1440, 900], [1024, 700], [390, 844]] as const) {
      test(`the can covers a fifth of the name of ${id} at most, and some of it on a wide wall, at ${width}x${height}`, async ({ page }) => {
        await at(page, id, width, height);
        expect(await covered(page)).toBeLessThanOrEqual(width >= 960 ? .2 : 0);
        if (width >= 960) expect(await covered(page)).toBeGreaterThan(.1);
      });
    }
  }

  for (const id of ['hello-kitty-50th', 'transformers-bumblebee']) {
    for (const [width, height, most] of [[1440, 900, 2], [1024, 700, 2], [390, 844, 3]] as const) {
      test(`the long name of ${id} fits the wall at ${width}x${height}`, async ({ page }) => {
        await at(page, id, width, height);
        expect(await sideways(page)).toBeLessThanOrEqual(0);
        await expectNameInside(page, id);
        expect(await linesOf(page)).toBeLessThanOrEqual(most);
        expect(await covered(page)).toBeLessThanOrEqual(.2);
      });
    }
  }

  test('in a narrow window the words stand clear of the designs and of each other, and so do the pager\'s', async ({ page }) => {
    const apart = (a: Awaited<ReturnType<typeof box>>, b: typeof a) =>
      a.right <= b.left + 1 || b.right <= a.left + 1 || a.bottom <= b.top + 1 || b.bottom <= a.top + 1;
    for (const { id } of records) {
      for (const width of [320, 390, 640, 768]) {
        await at(page, id, width, 844);
        const controls = stage(page).locator('.controls');
        const parts = [who(page), room(page).locator('.about'), ...(await controls.count() ? [controls] : [])];
        const boxes = await Promise.all(parts.map(box));
        boxes.forEach((a, i) => boxes.slice(i + 1).forEach(b => expect(apart(a, b), `${id} at ${width}`).toBe(true)));
        for (const door of await pager(page).getByRole('link').all()) {
          expect(apart(await box(door.locator('b')), await box(door.locator('img'))), `${id} at ${width}: a door`).toBe(true);
        }
        expect(await sideways(page), `${id} at ${width}`).toBeLessThanOrEqual(0);
      }
    }
  });

  test('at any wide window the first screen fits, and nothing on it covers another thing', async ({ page }) => {
    test.setTimeout(300_000);
    const faults: string[] = [];
    for (const { id } of records) {
      await at(page, id, 1440, 900);
      for (const width of [960, 1024, 1200, 1280, 1366, 1440, 1920]) {
        for (const height of [600, 610, 620, 700, 768, 900, 1080, 1366]) {
          await page.setViewportSize({ width, height });
          const found = await page.evaluate(() => {
            const wrong: string[] = [];
            const wall = document.querySelector('.room')!, bar = document.querySelector('header')!.getBoundingClientRect();
            const part = (selector: string) => [...wall.querySelectorAll(selector)].map(el => {
              const range = document.createRange();
              range.selectNodeContents(el);
              return { selector, box: el.matches('img, button') ? el.getBoundingClientRect() : range.getBoundingClientRect() };
            });
            const parts = ['h1', '.flavor', '.maker', '.about dl', '.to-confirm', '.about button', '.print img, [data-still]', '.controls'].flatMap(part);
            const bottom = innerHeight - parseFloat(getComputedStyle(document.body).paddingBottom);
            for (const [i, { selector, box }] of parts.entries()) {
              if (box.left < 0 || box.right > document.documentElement.clientWidth) wrong.push(`${selector} runs out at the side`);
              if (selector !== 'h1' && (box.top < bar.bottom || box.bottom > bottom)) wrong.push(`${selector} runs out above or below`);
              for (const other of parts.slice(i + 1)) {
                const across = Math.min(box.right, other.box.right) - Math.max(box.left, other.box.left);
                const down = Math.min(box.bottom, other.box.bottom) - Math.max(box.top, other.box.top);
                if (across > 0 && down > 0 && selector !== 'h1') wrong.push(`${selector} and ${other.selector}`);
              }
            }
            const name = wall.querySelector('h1')!.getBoundingClientRect(), object = wall.querySelector('[data-still], .print img')!.getBoundingClientRect();
            const share = (name.bottom - object.top) / name.height;
            if (share > .2) wrong.push(`${Math.round(share * 100)}% of the name is covered`);
            // A word broken inside has a box on each of its lines.
            for (const value of wall.querySelectorAll('dd, .flavor span:last-child')) {
              const text = value.firstChild!;
              for (const { 0: word, index } of text.textContent!.matchAll(/\S+/g)) {
                const range = document.createRange();
                range.setStart(text, index);
                range.setEnd(text, index + word.length);
                if (range.getClientRects().length > 1) wrong.push(`"${word}" is broken`);
              }
            }
            return [...new Set(wrong)];
          });
          const line = await lastLine(lettering(page)), { top } = await box(product(page));
          if (hasTail(line.text) && top < line.ink) found.push(`${Math.round(line.ink - top)}px of a tail in "${line.text}" are hidden`);
          if (found.length) faults.push(`${id} ${width}x${height}: ${found.join(', ')}`);
        }
      }
    }
    expect(faults).toEqual([]);
  });
});

test('a design is chosen and the can turned with the buttons', async ({ page }) => {
  await open(page, 'hangyodon');
  await expect(thumbs(page)).toHaveCount(4);
  await thumbs(page).nth(1).click();
  await expect(stage(page)).toHaveAttribute('data-can', 'hangyodon-2');
  await expect(stage(page).locator('[data-turn]')).toHaveCount(2);
  const right = stage(page).getByRole('button', { name: 'Turn right' });
  await expect(right).toBeEnabled({ timeout: FIRST_FRAME });
  const before = await stage(page).getAttribute('data-yaw');
  await right.click();
  await expect(stage(page)).not.toHaveAttribute('data-yaw', before!);
});

test('a record with a size and a case size shows them', async ({ page }) => {
  await open(page, 'kuromi-goth');
  expect(await labels(page)).toEqual(['Size', 'Case', 'Designs']);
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

test('a series with a lineup photo only: the photo stands on the wall itself, and is not shown twice', async ({ page }) => {
  for (const id of ['marvel-5gs', 'marvel-low-calories', 'hello-kitty-50th']) {
    await open(page, id);
    const print = room(page).locator('.print');
    await expect.poll(() => print.locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    await expect(print).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(page.locator('.lineup')).toHaveCount(0);
    await expect(stage(page)).toHaveCount(0);
    await expect(page.locator('[data-design], [data-turn]')).toHaveCount(0);
  }
});

test('a series without a flavor on record has no heading for it', async ({ page }) => {
  await open(page, records.find(({ flavor }) => !flavor)!.id);
  await expect(flavor(page)).toHaveCount(0);
  await expect(who(page).locator('.maker')).toBeVisible();
});

test('one cut-out and an unknown number of designs: one thumbnail at most, and no count', async ({ page }) => {
  await open(page, 'badtz-maru');
  await expect(stage(page)).toBeVisible();
  expect(await thumbs(page).count()).toBeLessThanOrEqual(1);
  expect(await labels(page)).toEqual([]);
  await expect(page.locator('.lineup')).toHaveCount(0);
});

test('every design stands side by side on the same wall, on a floor band', async ({ page }) => {
  for (const state of ['full', 'partial'] as const) {
    const series = seriesOf(state);
    await open(page, series.id);
    const cans = page.locator('.lineup img');
    await expect(cans).toHaveCount(series.designs!);
    await cans.first().scrollIntoViewIfNeeded();
    await expect.poll(() => cans.first().evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    await expect(page.getByRole('img', { name: `${series.name}, every design side by side` })).toBeVisible();
    await expect(page.locator('.lineup')).toHaveCSS('background-color', rgb(series.room!));
    // On a phone they stand two and two, each pair on its own band.
    const band = page.locator(page.viewportSize()!.width < 640 ? '.lineup .can-box' : '.lineup .ledge').first();
    expect(await band.evaluate(el => getComputedStyle(el).backgroundImage)).toContain(rgb(wallOf(series.room)!.floor));
  }
});

test('the carton shows only where there is a picture of it, on a wall it stands out against', async ({ page }) => {
  await open(page, 'kuromi-goth');
  await page.locator('.carton img').scrollIntoViewIfNeeded();
  await expect.poll(() => page.locator('.carton img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  const partner = partnerOf(record('kuromi-goth').room!);
  await expect(page.locator('.carton-wall')).toHaveCSS('background-color', rgb(partner.room));
  expect(await page.locator('.carton-wall').evaluate(el => getComputedStyle(el).backgroundImage)).toContain(rgb(partner.floor));
  await open(page, 'hangyodon');
  await expect(page.locator('.lineup')).toHaveCount(1);
  await expect(page.locator('.carton')).toHaveCount(0);
});

test('the invitation to add the series stands on White', async ({ page }) => {
  await open(page, 'kuromi-goth');
  await expect(page.locator('.order')).toHaveCSS('background-color', rgb('#FFFFFF'));
  await expect(page.locator('.order').getByRole('button', { name: 'Add to inquiry list: Kuromi Goth' })).toHaveCSS('background-color', rgb('#14130F'));
});

// A word breaks only for a visitor's wider letters. At the edges of the windows that room.css treats apart, too.
test('no name in the pager breaks inside a word', async ({ page }) => {
  const own = page.viewportSize()!;
  const windows = own.width === 1440 ? [own.width, 320, 359, 360, 640, 650, 662, 1080, 1081] : [own.width];
  /** The words that stand on more than one line. */
  const broken = () => pager(page).locator('b').evaluateAll(names => names.flatMap(({ firstChild }) => {
    const text = firstChild as Text, range = document.createRange();
    return [...text.data.matchAll(/\S+/g)].filter(({ 0: word, index }) => {
      range.setStart(text, index);
      range.setEnd(text, index + word.length);
      return new Set([...range.getClientRects()].map(({ top }) => Math.round(top))).size > 1;
    }).map(([word]) => word);
  }));
  const wrong: string[] = [];
  for (const { id, name } of orderedRecords<Series>('series').filter(series => seriesPage(series, 'preview'))) {
    await page.goto(`products/sparkling-water/${id}/index.html`);
    await page.evaluate(() => document.fonts.ready);
    for (const width of windows) {
      await page.setViewportSize({ width, height: own.height });
      for (const word of await broken()) wrong.push(`${word}, on the page of ${name}, ${width}`);
    }
  }
  // Names no series has: one long word, the longest in the middle, and two as wide as each other, or nearly.
  for (const name of ['Transformersclub', 'The Transformers Club', 'Bumblebee Bumblebee', 'Hangyodon Bumblebee', 'Chocolate Blueberry']) {
    await pager(page).getByRole('link').evaluateAll((doors, { name, style, classes }) => {
      for (const door of doors as HTMLElement[]) {
        for (const one of style.split(';')) door.style.setProperty(...one.split(':') as [string, string]);
        const shown = door.querySelector('b')!;
        [shown.textContent, shown.className] = [name, classes.join(' ')];
      }
    }, { name, ...doorLettering(name) });
    for (const width of windows) {
      await page.setViewportSize({ width, height: own.height });
      for (const word of await broken()) wrong.push(`${word}, in "${name}", ${width}`);
    }
  }
  expect(wrong).toEqual([]);
});

test('the pager is two walls, each in its own series\' colors', async ({ page }) => {
  await open(page, records[1]!.id);
  const doors = pager(page).getByRole('link');
  await expect(doors).toHaveCount(2);
  for (const [i, series] of [records[0]!, records[2]!].entries()) {
    const wall = wallOf(series.room)!;
    await expect(doors.nth(i)).toHaveCSS('background-color', rgb(wall.room));
    expect(await doors.nth(i).evaluate(el => getComputedStyle(el).backgroundImage)).toContain(rgb(wall.floor));
    await expect(doors.nth(i).getByText(series.name, { exact: true })).toHaveCSS('color', rgb(wall.deep));
  }
  expect(records[0]!.room).not.toBe(records[2]!.room);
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
    const object = await box(product(page));
    expect(object.top, id).toBeGreaterThanOrEqual((await box(page.locator('header'))).bottom);
    expect(object.left, id).toBeGreaterThanOrEqual(0);
    expect(object.right, id).toBeLessThanOrEqual(width);
    // On a low phone the facts may reach below the window. The can may not.
    expect((width >= 960 ? await box(room(page)) : object).bottom, id).toBeLessThanOrEqual(height);
  }
});

test('the words stand on both sides of the can on a wide window and under it on a phone', async ({ page }) => {
  await open(page, 'hangyodon');
  const can = await box(product(page)), left = await box(who(page)), right = await box(addButton(page));
  if (page.viewportSize()!.width >= 960) {
    expect(left.right).toBeLessThan(can.left);
    expect(right.left).toBeGreaterThan(can.right);
  } else {
    expect(left.top).toBeGreaterThanOrEqual((await box(stage(page).locator('.controls'))).bottom);
    expect(right.top).toBeGreaterThanOrEqual(left.top);
  }
});

test('the series goes on the inquiry list', async ({ page }) => {
  await open(page, 'hangyodon');
  await addButton(page).click();
  await expect(page.locator('header [data-inquiry-count]')).toHaveText('1');
  // Both buttons of the page say so.
  await expect(page.locator('main [data-add="hangyodon"]')).toHaveText(['On your list', 'On your list']);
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
    await expectTag(page.locator('main'), [series, ...pagePictures(series, 'preview').all]);
    expect(errors, series.id).toEqual([]);
  }
});

test('the public build has a page for each confirmed series with a cleared picture, and none for a series on hold', () => {
  test.skip(test.info().project.name !== 'desktop', 'about files, not a window');
  const shown = visible(records, 'public');
  for (const series of records) {
    const file = new URL(`../../dist/site/products/sparkling-water/${series.id}/index.html`, import.meta.url);
    expect(existsSync(file), series.id).toBe(shown.includes(series) && seriesPage(series, 'public') !== undefined);
  }
  // Not even an empty folder.
  expect(existsSync(new URL('../../dist/site/products/sparkling-water', import.meta.url))).toBe(shown.length > 0);
});
