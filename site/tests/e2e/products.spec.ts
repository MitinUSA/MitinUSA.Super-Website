import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { test, expect, type Page } from '@playwright/test';
import { catalogGroups, countText, seriesState, smallPicture, visible, type Product, type Series } from '../../src/lib/catalog.ts';
import cans from '../../src/data/cans.json' with { type: 'json' };
import lineups from '../../src/data/lineups.json' with { type: 'json' };
import { wallOf } from '../../src/lib/palette.ts';
import { PHONE } from './browser.ts';
import { LEAST_DOTS, NARROW_WINDOW, PHONES, cardPictures, excused, orderedRecords, rgb, roomColor, scrollThrough, seriesOf, sharpness, sideways, tagsIn, tile, tooSoft, waits } from './pages.ts';

// The records themselves say what the page must show, so that a corrected fact breaks no test.
const series = orderedRecords<Series>('series');
const products = orderedRecords<Product>('products');
const kitkat = products.filter(({ category }) => category === 'kitkat');
const ramen = products.filter(({ category }) => category === 'ramen');
/** What the preview lists, in the order of the page. */
const listed = [...series, ...kitkat, ...ramen];
/** Whether the row of an item says "to confirm": it shows one small picture. */
const rowWaits = (item: Series | Product) => waits([item, smallPicture(item, 'preview')!]);
const has = (item: Series | Product, kind: string) => item.pictures.some(picture => picture.kind === kind);

const open = (page: Page, hash = '') => page.goto(`products/index.html${hash}`);
const group = (page: Page, name: string) => page.getByRole('region', { name, exact: true });
const tabs = (page: Page) => page.getByRole('navigation', { name: 'Catalog' });
const tab = (page: Page, name: string) => tabs(page).getByRole('link', { name, exact: true });
const current = (page: Page) => tabs(page).locator('[aria-current="page"]');
const view = (page: Page, name: string) => page.getByRole('group', { name: 'View' }).getByRole('button', { name, exact: true });
const cards = (page: Page) => page.locator('.card');
const card = (page: Page, name: string) => cards(page).filter({ has: page.getByRole('heading', { name, exact: true }) });
const rows = (page: Page) => page.locator('.buyers tbody tr');
const row = (page: Page, name: string) => rows(page).filter({ has: page.getByRole('rowheader', { name }) });
const count = (page: Page) => page.locator('main [data-shown]');
const pressed = (page: Page) => page.getByRole('group', { name: 'View' }).locator('[aria-pressed="true"]');

/** The pages of one category, each with its tab and what it must show. */
const CATEGORIES = [
  { id: 'high-up', tab: 'High Up', address: 'products/sparkling-water/index.html', heading: 'High Up sparkling water', items: series, counted: countText(series.length, 0) },
  { id: 'kitkat', tab: 'KitKat Japan', address: 'products/kitkat/index.html', heading: 'KitKat Japan', items: kitkat, counted: countText(0, kitkat.length) },
  { id: 'ramen', tab: 'Ramen', address: 'products/ramen/index.html', heading: 'Ramen', items: ramen, counted: countText(0, ramen.length) },
] as const;
const ADDRESSES = ['products/index.html', ...CATEGORIES.map(({ address }) => address)];

let errors: string[];
test.beforeEach(({ page }) => {
  errors = [];
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', e => errors.push(e.message));
});
test.afterEach(() => expect(errors).toEqual([]));

test('every series and product is a card with an Add button, under its category', async ({ page }) => {
  await open(page);
  await expect(page).toHaveTitle('The catalog | MITIN');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('The catalog');
  await expect(page.locator('main')).toContainText('High Up sparkling water, KitKat Japan and ramen. Collect what interests you, then send one inquiry.');
  expect(series.length).toBeGreaterThanOrEqual(20);
  for (const [name, items] of [['High Up', series], ['KitKat Japan', kitkat], ['Ramen', ramen]] as const) {
    await expect(group(page, name).getByRole('heading', { level: 3 })).toHaveText(items.map(item => item.name));
    await expect(group(page, name).locator('.card [data-add]:visible')).toHaveCount(items.length);
  }
  await expect(count(page)).toHaveText(`${series.length} series, ${products.length} products`);
});

test('a card and a row show the facts of the record and nothing for the ones it lacks', async ({ page }) => {
  await open(page);
  const item = series.find(({ size, caseSize, flavor }) => size && caseSize && flavor)!;
  await expect(card(page, item.name)).toContainText(item.flavor!.value);
  await expect(card(page, item.name)).toContainText(item.size!.value);
  await expect(card(page, item.name)).toContainText(item.caseSize!.value);
  const bare = products.find(({ flavor, size, caseSize }) => !flavor && !size && !caseSize)!;
  await expect(card(page, bare.name).locator('.fact')).toHaveCount(0);

  await view(page, 'Buyer list').click();
  await expect(row(page, item.name).getByRole('cell')).toHaveText(
    ['', item.flavor!.value, item.size!.value, item.caseSize!.value, 'Add to inquiry list']);
  await expect(row(page, bare.name).getByRole('cell')).toHaveText(['', '', '', '', 'Add to inquiry list']);
  await expect(group(page, 'High Up').locator('thead th')).toHaveText(['Series', 'Flavor', 'Size', 'Case size', 'Inquiry list']);
});

test('a series card shows every design: the cut-outs, else each can out of the lineup photo', async ({ page }) => {
  await open(page);
  for (const item of series) {
    const cutouts = item.pictures.filter(({ kind }) => kind === 'cutout').length;
    await expect(card(page, item.name).locator('.field .cut'), item.name).toHaveCount(has(item, 'lineup') ? item.designs! : cutouts);
    // The cans out of one photo are one picture to load, and one to a screen reader.
    if (seriesState(item, 'preview') !== 'full' && has(item, 'lineup')) {
      await expect(card(page, item.name).getByRole('img')).toHaveCount(1);
      await expect(card(page, item.name).getByRole('img')).toHaveAccessibleName(`${item.brand} sparkling water cans, ${item.name}, every design side by side`);
      const sources = await card(page, item.name).locator('.field img').evaluateAll(all => all.map(img => (img as HTMLImageElement).srcset + (img as HTMLImageElement).sizes));
      expect(new Set(sources).size, item.name).toBe(1);
    }
  }
  await expect(group(page, 'KitKat Japan').locator('.field img')).toHaveCount(kitkat.length);
  await expect(page.locator(':is(.frame, .mount)')).toHaveCount(0);
});

test('every tile is its own wall with a floor, its product is large on it, and the name stands under it in Ink on White', async ({ page }) => {
  await open(page);
  const states = (['full', 'partial', 'lineup'] as const).map(seriesOf);
  for (const item of new Set([...series.slice(0, 6), ...states, ...kitkat, ...ramen])) {
    const field = card(page, item.name).locator('.field');
    const { wall, band, share, inside } = await tile(field, item.pictures.filter(({ kind }) => kind === 'pack').map(({ file }) => file));
    const { room, floor } = wallOf(item.room)!;
    expect(wall, item.name).toBe(rgb(room));
    expect(band, item.name).toContain(rgb(floor));
    expect(share, `${item.name}: the product's share of the field's height`).toBeGreaterThanOrEqual(.62);
    expect(inside, item.name).toBe(true);
    const name = card(page, item.name).getByRole('heading');
    await expect(name).toHaveCSS('color', rgb('#14130F'));
    expect((await name.boundingBox())!.y, item.name).toBeGreaterThanOrEqual((await field.boundingBox())!.y + (await field.boundingBox())!.height);
  }
  // Nothing between the name and the page is painted.
  expect(await page.locator('.card').evaluateAll(all => all.flatMap(card => [card, ...card.querySelectorAll('.words, .words *')])
    .filter(el => getComputedStyle(el).backgroundColor !== 'rgba(0, 0, 0, 0)').length)).toBe(0);
  await expect(page.locator('body')).toHaveCSS('background-color', rgb('#FFFFFF'));
});

test('fields are equally large, and the cans of a field stand inside it from its left to its right', async ({ page }) => {
  await open(page);
  const { fields, outside } = await page.evaluate(() => {
    const size = (el: Element) => { const { width, height } = el.getBoundingClientRect(); return `${Math.round(width)}x${Math.round(height)}`; };
    return {
      fields: [...document.querySelectorAll('.cards')].map(list => [...new Set([...list.querySelectorAll('.field')].map(size))]),
      outside: [...document.querySelectorAll('.card .cut')].filter(can => {
        const [{ left, right }, wall] = [can.getBoundingClientRect(), can.closest('.field')!.getBoundingClientRect()];
        return left < wall.left || right > wall.right;
      }).length,
    };
  });
  expect(fields.map(sizes => sizes.length)).toEqual([1, 1, 1]);
  expect(outside).toBe(0);
});

test('the first and the last can of a tile are cut out of their picture at the edges that were measured', async ({ page }) => {
  await open(page);
  // One tile out of a lineup photo, one of cut-outs.
  const photo = lineups.lineups.find(({ file }) => file === 'lineups/pochacco.webp')!;
  const ends = ([left, right]: number[]) => ({ ...photo, left: left!, right: right! });
  const cutOut = (file: string) => {
    const { width, height, cx, max_radius_px: radius, top_row: top, bottom_row: bottom } = cans.cans.find(can => can.file === file)!;
    return { width, height, top, bottom, left: Math.max(0, cx - radius), right: Math.min(width, cx + radius) };
  };
  for (const [name, first, last] of [
    ['Pochacco', ends(photo.cans[0]!), ends(photo.cans.at(-1)!)],
    ['Kuromi Goth', cutOut('kuromi-goth-1.webp'), cutOut('kuromi-goth-4.webp')],
  ] as const) {
    const cuts = card(page, name).locator('.field .cut');
    await expect(cuts).toHaveCount(4);
    for (const [where, cut, { width, height, left, right, top, bottom }] of [['first', cuts.first(), first], ['last', cuts.last(), last]] as const) {
      const [can, picture] = await cut.evaluate(el => [el, el.querySelector('img')!].map(part => part.getBoundingClientRect().toJSON() as DOMRect)) as [DOMRect, DOMRect];
      // How large a pixel of the picture is drawn.
      const scale = can.height / (bottom - top);
      for (const [what, is, wanted] of [
        ['width of the can', can.width, (right - left) * scale], ['width', picture.width, width * scale], ['height', picture.height, height * scale],
        ['left', picture.x, can.x - left * scale], ['top', picture.y, can.y - top * scale],
      ] as const) expect(Math.abs(is - wanted), `${name}, ${where} can: ${what}, ${is} for ${wanted}`).toBeLessThanOrEqual(1);
    }
  }
});

test('the swatch of a row in the buyer list is the wall of its record', async ({ page }) => {
  await open(page);
  await view(page, 'Buyer list').click();
  for (const item of [series[0]!, series[1]!, kitkat[0]!, ramen[0]!]) {
    await expect(row(page, item.name).locator('.swatch'), item.name).toHaveCSS('background-color', rgb(item.room!));
  }
});

test('nothing waits for the scroll to appear', async ({ page }) => {
  // A browser with a screen has a pointer, and where it rests a card lifts its cans. Here it is off every card.
  await page.mouse.move(0, 0);
  await open(page);
  await expect(page.locator('[data-rise], [data-waiting]')).toHaveCount(0);
  expect(await page.locator('main *').evaluateAll(all => all.filter(el => {
    const { opacity, transform, translate } = getComputedStyle(el);
    return opacity !== '1' || transform !== 'none' || translate !== 'none';
  }).map(el => el.className))).toEqual([]);
});

test('the tabs are links to the four pages of the catalog, and the one being read is marked', async ({ page }) => {
  for (const [name, address] of [['All', ADDRESSES[0]!], ...CATEGORIES.map(({ tab, address }) => [tab, address] as const)] as const) {
    await page.goto(address);
    await expect(tabs(page).getByRole('link')).toHaveText(['All', 'High Up', 'KitKat Japan', 'Ramen']);
    expect(await tabs(page).getByRole('link').evaluateAll(all => all.map(link => link.getAttribute('href')))).toEqual(ADDRESSES);
    await expect(current(page)).toHaveText([name]);
    await expect(current(page)).toHaveCSS('font-weight', '600');
  }
});

for (const { id, tab: name, address, heading, items, counted } of CATEGORIES) {
  test(`${heading} shows exactly its records in both views, its count and its groups`, async ({ page }) => {
    await open(page);
    await page.evaluate(() => { (window as any).testKept = true; });
    await tab(page, name).click();
    await expect(page).toHaveTitle(`${heading} | MITIN`);
    await expect(page).toHaveURL(new RegExp(`/${address}$`));
    expect(await page.evaluate(() => (window as any).testKept), 'no full page load happened').toBe(true);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    await expect(page.locator('.head p')).toHaveText(`${heading}. Collect what interests you, then send one inquiry.`);
    await expect(count(page)).toHaveText(counted);

    const groups = catalogGroups(series, products, id, 'preview');
    const headed = groups.length > 1;
    // A page with one group has no heading for it: the names of its items come next.
    await expect(page.locator('main').getByRole('heading', { level: 2 })).toHaveText(headed ? groups.map(({ title }) => title) : items.map(item => item.name));
    for (const { id, title, items } of groups) {
      await expect(page.locator(`section#${id}`)).toHaveAccessibleName(title);
      await expect(group(page, title).locator('.card .words').getByRole('heading', { level: headed ? 3 : 2 })).toHaveText(items.map(item => item.name));
    }
    await expect(cards(page).filter({ visible: true })).toHaveCount(items.length);
    await expect(rows(page).filter({ visible: true })).toHaveCount(0);

    await view(page, 'Buyer list').click();
    await expect(cards(page).filter({ visible: true })).toHaveCount(0);
    await expect(rows(page).filter({ visible: true }).locator('.name > :first-child')).toHaveText(items.map(item => item.name));
    for (const { title, items } of groups) {
      await expect(page.getByRole('table', { name: title, exact: true }).locator('tbody tr')).toHaveCount(items.length);
    }
    await view(page, 'Explore').click();
    await expect(cards(page).filter({ visible: true })).toHaveCount(items.length);
  });
}

test('the chosen view goes along from page to page, and is remembered after a reload', async ({ page }) => {
  await open(page);
  await expect(rows(page).filter({ visible: true })).toHaveCount(0);
  await expect(pressed(page)).toHaveText('Explore');
  await view(page, 'Buyer list').click();
  await expect(cards(page).filter({ visible: true })).toHaveCount(0);
  await expect(rows(page).filter({ visible: true })).toHaveCount(series.length + products.length);
  for (const { tab: name, items } of CATEGORIES) {
    await tab(page, name).click();
    await expect(current(page)).toHaveText([name]);
    await expect(pressed(page)).toHaveText('Buyer list');
    await expect(rows(page).filter({ visible: true })).toHaveCount(items.length);
    await expect(cards(page).filter({ visible: true })).toHaveCount(0);
  }
  await page.reload();
  await expect(pressed(page)).toHaveText('Buyer list');
  await expect(rows(page).filter({ visible: true })).toHaveCount(ramen.length);
  await view(page, 'Explore').click();
  await tab(page, 'All').click();
  await expect(current(page)).toHaveText(['All']);
  await expect(pressed(page)).toHaveText('Explore');
  await expect(cards(page).filter({ visible: true })).toHaveCount(series.length + products.length);
});

test('a view chosen far down the page shows the list from its start', async ({ page }) => {
  await open(page);
  test.skip(page.viewportSize()!.width < 960, 'the choice does not stay in view there');
  await page.evaluate(() => scrollTo(0, 3000));
  await view(page, 'Buyer list').click();
  await expect(group(page, 'High Up').getByRole('heading', { level: 2 })).toBeInViewport({ ratio: 1 });
});

/** The heading of a group is in the upper part of the window, and nothing covers it. */
async function expectAtGroup(page: Page, name: string): Promise<void> {
  const heading = group(page, name).getByRole('heading', { level: 2 });
  const place = () => heading.evaluate(el => {
    const { left, top, bottom } = el.getBoundingClientRect();
    return { high: top < innerHeight / 2, clear: [top + 1, bottom - 1].every(y => el.contains(document.elementFromPoint(left + 2, y))) };
  });
  await expect.poll(place, name).toEqual({ high: true, clear: true });
}

for (const chosen of ['cards', 'rows']) {
  test(`an old address with a hash scrolls to that group, with the ${chosen} chosen before`, async ({ page }) => {
    await page.addInitScript(view => sessionStorage.setItem('mitin.catalog-view', view), chosen);
    await open(page, '#kitkat');
    await page.waitForLoadState('networkidle');
    await expectAtGroup(page, 'KitKat Japan');
    // Everything else is still there.
    await expect((chosen === 'cards' ? cards(page) : rows(page)).filter({ visible: true })).toHaveCount(series.length + products.length);
    await page.evaluate(() => { location.hash = '#high-up'; });
    await expectAtGroup(page, 'High Up');
    // By a link from another page, without a full page load.
    await page.goto('index.html');
    await page.locator('footer').getByRole('link', { name: 'Products' }).evaluate((link: HTMLAnchorElement) => { link.href += '#kitkat'; });
    await page.locator('footer').getByRole('link', { name: 'Products' }).click();
    await expect(page).toHaveTitle('The catalog | MITIN');
    await expect(page.locator('html')).not.toHaveAttribute('data-astro-transition');
    await expectAtGroup(page, 'KitKat Japan');
  });
}

test('without session storage the views still change', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'sessionStorage', { get() { throw new DOMException('refused', 'SecurityError'); } });
  });
  await open(page);
  await view(page, 'Buyer list').click();
  await expect(rows(page).first()).toBeVisible();
  await expect(cards(page).first()).toBeHidden();
});

test('adding from a card marks the same item in the buyer list', async ({ page }) => {
  await open(page);
  await card(page, 'Hangyodon').getByRole('button').click();
  await expect(page.locator('header [data-inquiry-count]')).toHaveText('1');
  await view(page, 'Buyer list').click();
  await expect(row(page, 'Hangyodon').getByRole('button')).toHaveText('On your list');
  await expect(row(page, 'Hangyodon').getByRole('button')).toHaveAttribute('aria-pressed', 'true');
  await expect(row(page, 'Kuromi Goth').getByRole('button')).toHaveText('Add to inquiry list');
});

test('a card and a row lead to the series page; a product has none', async ({ page }) => {
  const item = series.find(({ id }) => id === 'hangyodon')!;
  const products = page.locator('header').getByRole('link', { name: 'Products', includeHidden: true });
  await open(page);
  await page.evaluate(() => { (window as any).testKept = true; });
  await expect(products).toHaveAttribute('aria-current', 'page');
  await expect(group(page, 'KitKat Japan').getByRole('link')).toHaveCount(0);
  await expect(group(page, 'Ramen').getByRole('link')).toHaveCount(0);

  // The picture belongs to the link too.
  await card(page, item.name).locator('.field').click({ force: true });
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(item.name);
  await expect.poll(() => roomColor(page)).toBe(rgb(item.room!));
  await expect(products).toHaveAttribute('aria-current', 'true');
  expect(await page.evaluate(() => (window as any).testKept), 'no full page load happened').toBe(true);
});

test('Back from a series returns to the same page and view, at the same place', async ({ page }) => {
  await page.goto('products/sparkling-water/index.html');
  await view(page, 'Buyer list').click();
  const link = row(page, 'Transformers Ukiyoe').getByRole('link');
  await link.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => scrollY);
  expect(before).toBeGreaterThan(0);
  await link.click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Transformers Ukiyoe');
  await page.goBack();
  await expect(pressed(page)).toHaveText('Buyer list');
  await expect(current(page)).toHaveText(['High Up']);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(before, -1);
});

test('a card and a row say "to confirm" once when the record or a picture they show waits, and else not at all', async ({ page }) => {
  await open(page);
  for (const name of ['Explore', 'Buyer list']) {
    await view(page, name).click();
    const items = (name === 'Explore' ? cards(page) : rows(page)).filter({ visible: true });
    await expect(items).toHaveCount(listed.length);
    expect(await tagsIn(items)).toEqual(listed.map(item => Number(name === 'Explore' ? waits([item, ...cardPictures(item)]) : rowWaits(item))));
  }
});

for (const address of ADDRESSES) test(`nothing is wider than the window on ${address}, in both views`, async ({ page }) => {
  await page.goto(address);
  await page.evaluate(() => document.fonts.ready);
  for (const name of ['Explore', 'Buyer list']) {
    await view(page, name).click();
    expect(await sideways(page), name).toBeLessThanOrEqual(0);
    // Nor does a card, a table or the tabs run out of its own column.
    expect(await page.evaluate(() => {
      const column = document.querySelector('.cards:not([hidden]), .buyers:not([hidden])')!.getBoundingClientRect();
      return [...document.querySelectorAll('.catalog :is(a, button, h2, h3, td, th, .field, .shown)')]
        .filter(el => el.checkVisibility())
        .filter(el => {
          const { left, right } = el.getBoundingClientRect();
          return left < column.left - 1 || right > column.right + 1 || (!el.closest('.tools') && el.scrollWidth > el.clientWidth + 1);
        }).map(el => el.textContent);
    }), name).toEqual([]);
  }
});

test('in the buyer list "to confirm" does not lie on the name', async ({ page }) => {
  const count = listed.filter(rowWaits).length;
  test.skip(count === 0, 'no row says "to confirm" with these records; the trial preview has rows that do (tests/fixture/confirmed.test.ts)');
  await open(page);
  await view(page, 'Buyer list').click();
  await page.evaluate(() => document.fonts.ready);
  const tagged = rows(page).filter({ has: page.locator('.to-confirm') });
  await expect(tagged).toHaveCount(count);
  expect(await tagged.evaluateAll(all => all.filter(row => {
    const range = document.createRange();
    range.selectNodeContents(row.querySelector('.name > :first-child')!);
    const tag = row.querySelector('.to-confirm')!.getBoundingClientRect();
    return [...range.getClientRects()].some(line => tag.top < line.bottom - 2 && tag.bottom > line.top + 2 && tag.left < line.right && tag.right > line.left);
  }).map(row => row.textContent))).toEqual([]);
});

for (const address of ADDRESSES) test(`axe finds nothing wrong in either view of ${address}`, async ({ page }) => {
  await page.goto(address);
  for (const name of ['Explore', 'Buyer list']) {
    await view(page, name).click();
    // axe brings a newer Playwright with it, whose types differ a little.
    const { violations } = await new AxeBuilder({ page: page as any }).analyze();
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(node => node.target).join(' ')}`), name).toEqual([]);
  }
});

test('every control is at least 44 px tall and shows the focus ring', async ({ page }) => {
  await open(page);
  for (const name of ['Explore', 'Buyer list']) {
    await view(page, name).click();
    const heights = await page.locator('main :is(a, button):visible').evaluateAll(all =>
      all.map(el => ({ text: el.textContent, height: el.getBoundingClientRect().height })));
    expect(heights.length).toBeGreaterThan(40);
    expect(heights.filter(({ height }) => height < 44)).toEqual([]);
  }
  await tab(page, 'All').focus();
  await page.keyboard.press('Tab');
  await expect(tab(page, 'High Up')).toBeFocused();
  expect(await tab(page, 'High Up').evaluate(el => getComputedStyle(el).outlineStyle)).toBe('solid');
});

test('a control reached with the keyboard is not hidden behind the bar or the tabs', async ({ page }) => {
  await open(page);
  await view(page, 'Buyer list').click();
  await page.evaluate(() => scrollTo(0, 1500));
  const button = page.locator('.buyers button').first();
  await button.focus();
  await expect(button).toBeInViewport({ ratio: 1 });
  expect(await button.evaluate(el => {
    const { left, right, top, bottom } = el.getBoundingClientRect();
    return el.contains(document.elementFromPoint((left + right) / 2, (top + bottom) / 2));
  })).toBe(true);
});

test('the page asks for no 3D and no animation library', async ({ page }) => {
  const scripts: string[] = [];
  page.on('request', request => request.resourceType() === 'script' && scripts.push(new URL(request.url()).pathname.split('/').at(-1)!));
  await open(page);
  await view(page, 'Buyer list').click();
  await expect(rows(page).first()).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(scripts.length).toBeGreaterThan(0);
  expect(scripts.filter(name => /three|gsap|can\.|can-stage/.test(name))).toEqual([]);
});

for (const address of ADDRESSES) test(`every picture of ${address} loads, has its size written down, and waits for the scroll below the first screen`, async ({ page }) => {
  await page.goto(address);
  const pictures = await page.locator('main .catalog img').evaluateAll(all => (all as HTMLImageElement[]).map(img => ({
    sized: Number(img.getAttribute('width')) > 0 && Number(img.getAttribute('height')) > 0,
    eager: img.loading !== 'lazy',
    top: img.getBoundingClientRect().top,
  })));
  expect(pictures.filter(({ sized }) => !sized)).toEqual([]);
  expect(pictures.filter(({ eager }) => eager).length).toBeLessThanOrEqual(12);
  if (test.info().project.name === 'desktop') {
    expect(pictures.filter(({ eager, top }) => !eager && top > 0 && top < 900)).toEqual([]);
  }
  for (const picture of await page.locator('main .field img').all()) {
    await picture.scrollIntoViewIfNeeded();
    await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  }
});

test('no phone takes larger pictures than the one that is weighed, whatever its width and its dots to a pixel', async ({ browser, baseURL }) => {
  test.skip(test.info().project.name !== 'desktop', 'it sets the window itself');
  // check:weight measures a phone of 390 px only.
  for (const address of ['products/index.html', 'index.html']) {
    const taken: number[][] = [];
    for (const [width, ratio] of [[390, 3], [390, 2], [430, 3], [412, 2.625], [412, 3.5], [360, 4]] as const) {
      const page = await browser.newPage({ baseURL, viewport: { width, height: 844 }, deviceScaleFactor: ratio, ...PHONE });
      await page.goto(address);
      taken.push(await page.locator('.field img').evaluateAll(all => Promise.all((all as HTMLImageElement[]).map(async img => {
        img.loading = 'eager';
        await img.decode();
        const [, width] = img.srcset.split(', ').map(one => one.split(' ')).find(([file]) => new URL(file!, document.baseURI).href === img.currentSrc)!;
        return parseInt(width!);
      }))));
      await page.close();
    }
    expect(taken[0]!.length).toBeGreaterThan(20);
    for (const widths of taken) expect(widths.filter((width, i) => !(width <= taken[0]![i]!))).toEqual([]);
  }
});

test('list pictures have enough dots for each pixel, on a phone and in a narrow window', async ({ browser, baseURL }) => {
  test.skip(test.info().project.name !== 'desktop', 'it sets the window itself');
  for (const [dots, least, window] of [...PHONES.map(phone => [1.5, LEAST_DOTS.phone, phone] as const), [.95, LEAST_DOTS.narrow, NARROW_WINDOW] as const]) {
    const page = await browser.newPage({ baseURL, ...window });
    await open(page);
    const name = `${window.viewport.width} px at ${window.deviceScaleFactor} dots`;
    await scrollThrough(page);
    const cardPictures = await sharpness(page.locator('.card .field img'));
    expect(cardPictures.length).toBeGreaterThan(40);
    expect(tooSoft(cardPictures, dots, least), `${name}, Explore`).toEqual([]);
    // Two lineup photos on record are themselves this small, and no other picture may be excused.
    expect(excused(cardPictures, dots), `${name}, Explore`).toEqual(['marvel-5gs', 'marvel-low-calories']);
    await view(page, 'Buyer list').click();
    await scrollThrough(page);
    const rowPictures = await sharpness(page.locator('.buyers .swatch img'));
    expect(rowPictures).toHaveLength(series.length + products.length);
    expect(tooSoft(rowPictures, dots, least), `${name}, Buyer list`).toEqual([]);
    expect(excused(rowPictures, dots), `${name}, Buyer list`).toEqual([]);
    await page.close();
  }
});

test.describe('scripts off', () => {
  test.use({ javaScriptEnabled: false });
  test('both views are there, one under the other, and no dead button', async ({ page }) => {
    await open(page);
    await expect(cards(page).filter({ visible: true })).toHaveCount(series.length + products.length);
    await expect(rows(page).filter({ visible: true })).toHaveCount(series.length + products.length);
    await expect(page.locator('button:visible')).toHaveCount(0);
    await card(page, 'Hangyodon').getByRole('link').click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Hangyodon');
  });

  test('the tabs lead to the pages', async ({ page }) => {
    await open(page);
    for (const { tab: name, heading, items } of CATEGORIES) {
      await tab(page, name).click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
      await expect(current(page)).toHaveText([name]);
      await expect(cards(page).filter({ visible: true })).toHaveCount(items.length);
      await expect(rows(page).filter({ visible: true })).toHaveCount(items.length);
      await expect(page.locator('button:visible')).toHaveCount(0);
    }
  });

  test('a link to a group brings its heading into view, below the bar and the count', async ({ page }) => {
    for (const [id, name] of [['kitkat', 'KitKat Japan'], ['ramen', 'Ramen']] as const) {
      await open(page, `#${id}`);
      const heading = group(page, name).getByRole('heading', { level: 2 });
      await expect(heading).toBeInViewport({ ratio: 1 });
      expect(await heading.evaluate(el => {
        const { left, top, bottom } = el.getBoundingClientRect();
        return [top + 1, bottom - 1].every(y => el.contains(document.elementFromPoint(left + 2, y)));
      }), `${name} is not covered`).toBe(true);
      await page.goto('about:blank');
    }
  });
});

test('the public catalog lists exactly what is confirmed, and with nothing confirmed it is a sentence and how to write to us', () => {
  test.skip(test.info().project.name !== 'desktop', 'about files, not a window');
  const html = readFileSync(new URL('../../dist/site/products/index.html', import.meta.url), 'utf8');
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
  expect(html).toContain('<title>The catalog | MITIN</title>');
  expect(html).not.toContain('to confirm');
  const shown = visible<Series | Product>(listed, 'public');
  const says = (words: string | RegExp, when: boolean) => when ? expect(main).toMatch(words) : expect(main).not.toMatch(words);
  says('The catalog is being prepared. Write to us to ask about the current range.', shown.length === 0);
  says('Write to us</h2>', shown.length === 0);
  for (const part of ['role="group"', 'data-shown', 'class="tabs"', 'class="card', '<table']) says(part, shown.length > 0);
  says('<img', shown.some(item => smallPicture(item, 'public')));
  for (const [words, category] of [[/High Up/, 'high-up'], [/KitKat/, 'kitkat'], [/[Rr]amen/, 'ramen']] as const) says(words, shown.some(item => item.category === category));
  // Each once as a card and once as a row.
  const buttons = [...main.matchAll(/data-add="([^"]*)"/g)].map(([, id]) => id);
  expect(buttons.sort()).toEqual(shown.flatMap(({ id }) => [id, id]).sort());
});
