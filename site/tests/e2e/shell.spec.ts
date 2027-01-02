import { readFile } from 'node:fs/promises';
import { test, expect, type Page } from '@playwright/test';
import sharp from 'sharp';
import type { Brand, Product, Series } from '../../src/lib/catalog.ts';
import { footItems, navItems } from '../../src/lib/nav.ts';
import { WALLS } from '../../src/lib/palette.ts';
import { ADDRESS, pagesBuilt, type PageId } from '../../src/lib/site-pages.ts';
import type { Text } from '../../src/lib/texts.ts';
import { BROWSER } from './browser.ts';
import { records, rgb, roomColor, seriesOf, sideways } from './pages.ts';

// Home starts in the first hero series' room, Kuromi Goth. The style guide is Hangyodon.
const HOME_ROOM = 'rgb(210, 172, 255)';
const HOME_LETTERING = 'rgb(95, 50, 137)';
const GUIDE_ROOM = 'rgb(255, 184, 119)';
const WHITE = 'rgb(255, 255, 255)';
const INK = 'rgb(20, 19, 15)';
const GREEN = 'rgb(7, 85, 67)';
const GRAPHITE = 'rgb(91, 88, 79)';
const LINE = 'rgb(228, 225, 216)';
// The grounds of the look before this one. Nothing may bring them back.
const PAPER = 'rgb(244, 241, 234)';
const CHALK = 'rgb(251, 250, 246)';
const SERIES = 'products/sparkling-water/hangyodon/index.html';
const EMAIL = 'customerservice@mitinusa.com';

const guideLink = (page: Page) => page.getByRole('link', { name: 'Style guide' });
const guideTitle = (page: Page) => page.getByRole('heading', { level: 1, name: 'Style guide' });

let errors: string[];
test.beforeEach(({ page }) => {
  errors = [];
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', e => errors.push(e.message));
});
test.afterEach(() => expect(errors).toEqual([]));

test('Tab reaches every control of the top bar, footer and preview strip, each with an outline that shows on its ground, 44 px tall and wide', async ({ page }) => {
  await page.goto('index.html');
  const expected = await page.evaluate(() => {
    const controls = [...document.querySelectorAll<HTMLElement>(':is(header, footer, .tag) :is(a, button)')].filter(el => el.checkVisibility());
    controls.forEach((el, i) => { el.dataset.testStop = String(i); });
    return controls.map((el, i) => ({ stop: String(i), text: el.textContent?.trim() }));
  });
  expect(expected.length).toBeGreaterThanOrEqual(7);
  // The page's own controls stand between the bar and the footer.
  const own = await page.locator('main :is(a, button, [tabindex]):visible').count();

  const reached = new Set<string>();
  for (let i = 0; i < expected.length + own + 5; i += 1) {
    await page.keyboard.press('Tab');
    const focus = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const { outlineStyle, outlineWidth, outlineColor } = getComputedStyle(el);
      const { width, height } = el.getBoundingClientRect();
      return { stop: el.dataset.testStop, text: el.textContent?.trim(), outlineStyle, outlineWidth, outlineColor, dark: Boolean(el.closest('footer, .tag')), width, height };
    });
    if (focus.stop === undefined) continue;
    reached.add(focus.stop);
    expect(focus, focus.text).toMatchObject({ outlineStyle: 'solid', outlineWidth: '3px', outlineColor: focus.dark ? WHITE : INK });
    expect(Math.min(focus.width, focus.height), focus.text).toBeGreaterThanOrEqual(44);
  }
  expect(expected.filter(({ stop }) => !reached.has(stop))).toEqual([]);
});

test('the footer names the address, Faire and the trademark notice', async ({ page }) => {
  await page.goto('index.html');
  const footer = page.locator('footer');
  await expect(footer.getByText(EMAIL, { exact: true })).toBeVisible();
  await expect(footer.locator(`a[href="mailto:${EMAIL}"]`)).toBeVisible();
  await expect(footer.locator('a[href="https://mitin.faire.com"]')).toBeVisible();
  await expect(footer.getByText('MEETING HAPPINESS!', { exact: true })).toBeVisible();
  await expect(footer.getByText('Character and franchise names belong to their owners and appear here only as product names.', { exact: true })).toBeVisible();
});

test('the bar has the color of the room, and is White on a White page', async ({ page }) => {
  for (const [address, color] of [['index.html', HOME_ROOM], ['products/index.html', WHITE], [SERIES, GUIDE_ROOM]] as const) {
    await page.goto(address);
    await expect(page.locator('.bar'), address).toHaveCSS('background-color', color);
    // The logo's symbol reads on any wall, because it always sits on White.
    const chip = page.locator('.bar .brand img').locator('..');
    await expect(chip, address).toHaveCSS('background-color', WHITE);
    const { width, height } = (await chip.boundingBox())!;
    expect(width, address).toBeCloseTo(height, 1);
  }
});

test('"Start an inquiry" in the bar is Ink with white words and square corners', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) < 960, 'the narrow bar has it in the menu');
  await page.goto('index.html');
  const link = page.locator('header').getByRole('link', { name: 'Start an inquiry' });
  await expect(link).toHaveCSS('background-color', INK);
  await expect(link).toHaveCSS('color', WHITE);
  await expect(link).toHaveCSS('border-radius', '0px');
});

test('the footer is MITIN Green with white words, and the tagline large', async ({ page }) => {
  await page.goto('index.html');
  const footer = page.locator('footer');
  await expect(footer).toHaveCSS('background-color', GREEN);
  await expect(footer).toHaveCSS('color', WHITE);
  // From one edge of the window to the other.
  expect((await footer.boundingBox())!.width).toBe(await page.evaluate(() => document.documentElement.clientWidth));
  const colors = await footer.locator('a, button, p, h2').evaluateAll(all => all.map(el => getComputedStyle(el).color));
  // "MITIN" stands on the green too; only the symbol is on White.
  expect([...new Set(colors)]).toEqual([WHITE]);

  await page.evaluate(() => document.fonts.ready);
  const tagline = footer.getByText('MEETING HAPPINESS!', { exact: true });
  await expect(tagline).toBeVisible();
  const { size, left, right } = await tagline.evaluate(el => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const { left, right } = range.getBoundingClientRect();
    return { size: parseFloat(getComputedStyle(el).fontSize), left, right };
  });
  const { width } = page.viewportSize()!;
  expect(size).toBeGreaterThanOrEqual(56);
  if (width === 1440) expect(size).toBeGreaterThan(120);
  expect(left).toBeGreaterThanOrEqual(0);
  expect(right).toBeLessThanOrEqual(width);
});

test('the root carries the whole wall: all four properties, on Home and on a series page', async ({ page }) => {
  const walls = [
    ['index.html', '--room:#D2ACFF;--deep:#5F3289;--soft:#EBDCFE;--floor:#BA94E6'],
    [SERIES, '--room:#FFB877;--deep:#784401;--soft:#FEE9D6;--floor:#E6A05F'],
  ] as const;
  for (const [address, style] of walls) {
    await page.goto(address);
    expect((await page.locator('html').getAttribute('style'))!.replaceAll(' ', '').replace(/;$/, ''), address).toBe(style);
    // Registered, so the browser reads them as colors and can move them. The change takes --t-repaint.
    const moving = await page.evaluate(() => {
      const root = getComputedStyle(document.documentElement);
      return { properties: root.transitionProperty.split(', '), times: new Set(root.transitionDuration.split(', ')).size, soft: root.getPropertyValue('--soft') };
    });
    expect(moving.properties.sort()).toEqual(['--deep', '--floor', '--room', '--soft']);
    expect(moving.times).toBe(1);
    expect(moving.soft).toMatch(/^rgb/);
  }
});

test('the first stops of the bar have an Ink focus ring', async ({ page }) => {
  await page.goto('index.html');
  let stops = 0;
  for (let i = 0; i < 6 && stops < 3; i += 1) {
    await page.keyboard.press('Tab');
    const ring = await page.evaluate(() => {
      const el = document.activeElement!;
      const { outlineStyle, outlineWidth, outlineColor } = getComputedStyle(el);
      return { inBar: Boolean(el.closest('header')), outlineStyle, outlineWidth: parseFloat(outlineWidth), outlineColor };
    });
    if (!ring.inBar) continue;   // the skip link comes first
    stops += 1;
    expect(ring).toMatchObject({ outlineStyle: 'solid', outlineColor: INK });
    expect(ring.outlineWidth).toBeGreaterThanOrEqual(2);
  }
  expect(stops).toBe(3);
});

test('leaving a series page for Products turns the room White', async ({ page }) => {
  await page.goto(SERIES);
  expect(await roomColor(page)).toBe(GUIDE_ROOM);
  await page.locator('footer').getByRole('link', { name: 'Products' }).click();
  await expect(page).toHaveTitle('The catalog | MITIN');
  await expect.poll(() => roomColor(page)).toBe(WHITE);
  expect(await page.evaluate(() => document.documentElement.style.getPropertyValue('--room'))).toBe('#FFFFFF');
});

test('the open phone menu is the wall, its links the lettering', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) >= 960, 'the wide bar has no menu');
  await page.goto('index.html');
  await page.getByRole('button', { name: 'Menu' }).click();
  const menu = page.getByRole('dialog', { name: 'Menu' });
  await expect(menu).toHaveCSS('background-color', HOME_ROOM);
  const links = menu.getByRole('navigation').getByRole('link');
  expect(await links.count()).toBeGreaterThan(0);
  for (const link of await links.all()) await expect(link).toHaveCSS('color', HOME_LETTERING);
  await expect(menu.locator('.brand img').locator('..')).toHaveCSS('background-color', WHITE);
});

test('the inquiry drawer is White on any wall', async ({ page }) => {
  await page.goto('index.html');
  await page.locator('header [data-open-list]:visible').first().click();
  await expect(page.getByRole('dialog', { name: 'Inquiry list' })).toHaveCSS('background-color', WHITE);
});

test('nothing is Paper or Chalk any more', async ({ page }) => {
  for (const address of ['index.html', 'products/index.html', SERIES]) {
    await page.goto(address);
    const old = await page.evaluate(colors => [...document.querySelectorAll('*')].flatMap(el =>
      [undefined, '::before', '::after'].flatMap(part => {
        const { backgroundColor, color } = getComputedStyle(el, part);
        return colors.includes(backgroundColor) || colors.includes(color) ? `${el.tagName}.${el.className}${part ?? ''}` : [];
      })), [PAPER, CHALK]);
    expect(old, address).toEqual([]);
  }
});

test('Graphite and Line are on White only', async ({ page }) => {
  let seen = 0;
  const sweep = async (name: string) => {
    const found = await page.evaluate(([graphite, line]) => [...document.body.querySelectorAll('*')].flatMap(el => {
      if (!el.checkVisibility({ visibilityProperty: true })) return [];
      const style = getComputedStyle(el);
      const words = style.color === graphite && [...el.childNodes].some(node => node.nodeType === Node.TEXT_NODE && node.textContent!.trim());
      const border = (['Top', 'Right', 'Bottom', 'Left'] as const)
        .some(side => parseFloat(style[`border${side}Width`]) > 0 && [graphite, line].includes(style[`border${side}Color`]));
      if (!words && !border) return [];
      let ground = 'none';
      for (let at: Element | null = el; at && ground === 'none'; at = at.parentElement) {
        const { backgroundColor } = getComputedStyle(at);
        if (backgroundColor !== 'rgba(0, 0, 0, 0)') ground = backgroundColor;
      }
      return [{ el: `${el.tagName}.${el.className}: ${el.textContent!.trim().slice(0, 40)}`, ground }];
    }), [GRAPHITE, LINE]);
    seen += found.length;
    expect(found.filter(({ ground }) => ground !== WHITE), name).toEqual([]);
  };
  await page.goto('index.html');
  await sweep('Home');
  await page.goto('products/index.html');
  await sweep('Products, Explore');
  await page.getByRole('button', { name: 'Buyer list', exact: true }).click();
  await expect(page.locator('.buyers').first()).toBeVisible();
  await sweep('Products, Buyer list');
  for (const state of ['full', 'partial', 'lineup'] as const) {
    await page.goto(`products/sparkling-water/${seriesOf(state).id}/index.html`);
    await sweep(`a series page, ${state}`);
  }
  expect(seen, 'the sweep finds what it looks for').toBeGreaterThan(0);
});

test('the address in the footer stays on one line', async ({ page }) => {
  await page.goto('index.html');
  await page.evaluate(() => document.fonts.ready);
  const { height } = (await page.locator('footer').getByText(EMAIL, { exact: true }).boundingBox())!;
  expect(height).toBeLessThan(40);
});

test('the bar offers the inquiry list, and nothing is wider than the window', async ({ page }) => {
  for (const address of ['index.html', 'styleguide/index.html']) {
    await page.goto(address);
    const bar = page.locator('header');
    await expect(bar.locator('[data-open-list] [data-inquiry-count]')).toHaveText('0');
    await expect(bar.locator('[data-open-list]').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});

test('the phone menu fills the screen, closes with Escape and gives the focus back', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) >= 960, 'the wide bar has no menu');
  await page.goto('index.html');
  const button = page.getByRole('button', { name: 'Menu' });
  const menu = page.getByRole('dialog', { name: 'Menu' });

  const openAndClose = async () => {
    await button.click();
    await expect(menu).toBeVisible();
    expect(await menu.boundingBox()).toEqual({ x: 0, y: 0, ...page.viewportSize() });
    await expect(menu.getByRole('link', { name: 'Start an inquiry' })).toBeVisible();
    await expect(menu.getByText(EMAIL, { exact: true })).toBeVisible();
    await expect(menu.locator('a[href="https://mitin.faire.com"]')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(button).toBeFocused();
  };
  await openAndClose();

  // The bar is carried over to the next page, so its button must open the new page's menu.
  await guideLink(page).click();
  await expect(guideTitle(page)).toBeVisible();
  await openAndClose();

  // A link inside the menu leads away and takes the menu with it.
  await button.click();
  await menu.getByRole('link', { name: 'MITIN, home' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'MEETING HAPPINESS!' })).toBeVisible();
  await expect(menu).toBeHidden();
});

test('the phone menu closes when the window becomes wide', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 900 });
  await page.goto('index.html');
  await page.getByRole('button', { name: 'Menu' }).click();
  const menu = page.getByRole('dialog', { name: 'Menu' });
  await expect(menu).toBeVisible();
  await page.setViewportSize({ width: 960, height: 900 });
  await expect(menu).toBeHidden();
  await expect(page.locator('header nav')).toBeVisible();
});

test('the link to the page being read is marked, also after a page change', async ({ page }) => {
  const marked = page.locator('header [aria-current], footer [aria-current], #menu [aria-current]');
  // Before any script: the page itself says it.
  const html = await (await page.request.get('products/index.html')).text();
  // In the bar, the menu and the footer, and the catalog's own tab.
  expect(html.match(/aria-current="page"/g)).toHaveLength(4);

  await page.goto('index.html');
  await expect(marked).toHaveCount(0);
  await page.locator('footer').getByRole('link', { name: 'Products' }).click();
  await expect(page).toHaveTitle('The catalog | MITIN');
  await expect(marked).toHaveText(['Products', 'Products', 'Products']);
  for (const link of await marked.all()) await expect(link).toHaveAttribute('aria-current', 'page');
  await page.locator('header').getByRole('link', { name: 'MITIN, home' }).click();
  await expect(page).toHaveTitle('MITIN: imported snacks and drinks for stores');
  await expect(marked).toHaveCount(0);
});

test('on every page under Products the bar and the phone menu mark it, with the look of the mark and not as the page itself', async ({ page }) => {
  const wide = page.viewportSize()!.width >= 960;
  const links = page.locator(':is(header .links, #menu nav) a', { hasText: 'Products' });
  const marks = () => links.evaluateAll(all => all.map(link => link.getAttribute('aria-current')));
  const look = () => links.evaluateAll(all => all.map(link => {
    const { backgroundImage, backgroundSize, backgroundPosition, textDecorationLine, textDecorationThickness, textUnderlineOffset } = getComputedStyle(link);
    return { backgroundImage: backgroundImage.replace(/rgb[^)]*\)/g, 'color'), backgroundSize, backgroundPosition, textDecorationLine, textDecorationThickness, textUnderlineOffset };
  }));
  await page.goto('products/index.html');
  expect(await marks()).toEqual(['page', 'page']);
  const marked = await look();
  for (const address of ['products/sparkling-water/index.html', 'products/kitkat/index.html', 'products/ramen/index.html', 'products/sparkling-water/hangyodon/index.html']) {
    // Before any script: the page itself says it.
    const html = await (await page.request.get(address)).text();
    expect(html.match(/<a [^>]*aria-current="true"[^>]*>Products<\/a>/g), address).toHaveLength(2);
    await page.goto(address);
    await page.waitForLoadState('networkidle');
    expect(await marks(), address).toEqual(['true', 'true']);
    expect(await look(), address).toEqual(marked);
    await expect(page.locator(':is(header .links, #menu nav) [aria-current]')).toHaveCount(2);
  }
  // The bar stays when the page changes, and its mark goes along.
  await page.locator('.pager a').last().click();
  await expect(page).not.toHaveTitle(/^Hangyodon/);
  await expect.poll(marks).toEqual(['true', 'true']);
  if (!wide) await page.getByRole('button', { name: 'Menu' }).click();
  await page.locator(wide ? 'header .links' : '#menu nav').getByRole('link', { name: 'Products' }).click();
  await expect(page).toHaveTitle('The catalog | MITIN');
  await expect.poll(marks).toEqual(['page', 'page']);
  await page.locator('header').getByRole('link', { name: 'MITIN, home' }).click();
  await expect(page).toHaveTitle('MITIN: imported snacks and drinks for stores');
  await expect.poll(marks).toEqual([null, null]);
});

/** The pages the preview has, by the same rule as the site. */
const BUILT = pagesBuilt({
  series: records<Series>('series'), products: records<Product>('products'), brands: records<Brand>('brands'), texts: records<Text>('texts'),
}, 'preview');
const EVERY = new Set(Object.keys(ADDRESS) as PageId[]);
/** Adds the links of the pages that are still to come, in their places, to a bar or a footer. */
const addMissing = (page: Page, nav: string, labels: string[]) => page.locator(nav).evaluate((el, labels) => {
  const old = [...el.children] as HTMLElement[];
  el.replaceChildren(...labels.map(label => {
    const found = old.find(link => link.textContent === label);
    if (found) return found;
    const link = old[0]!.cloneNode(true) as HTMLElement;
    link.textContent = label;
    return link;
  }));
}, labels);

test('the bar, the phone menu and the footer have the links of the pages that are built, and each leads to a file', async ({ page }) => {
  await page.goto('index.html');
  for (const [nav, items] of [['header .links', navItems(BUILT)], ['#menu nav', navItems(BUILT)], ['footer .foot-nav', footItems(BUILT)]] as const) {
    const links = page.locator(`${nav} a`);
    await expect(links).toHaveText(items.map(({ label }) => label));
    for (const [i, { href }] of items.entries()) {
      // The preview writes every address as a relative one that names the file.
      await expect(links.nth(i)).toHaveAttribute('href', `${href.slice(1)}index.html`);
      expect((await page.request.get(await links.nth(i).evaluate((a: HTMLAnchorElement) => a.href))).status(), href).toBe(200);
    }
  }
});

test('the bar has room for its four links: one line, nothing touching, nothing cut off', async ({ page }, { project }) => {
  test.skip(project.name !== 'desktop', 'one browser window is resized');
  await page.goto('index.html');
  await page.evaluate(() => document.fonts.ready);
  const labels = navItems(EVERY).map(({ label }) => label);
  await addMissing(page, 'header .links', labels);
  await page.locator('header [data-inquiry-count]').evaluate(el => { el.textContent = '42'; });
  for (const width of [960, 980, 1024, 1100, 1180, 1181, 1280, 1366, 1440, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(page.locator('header .links a')).toHaveText(labels);
    const { bar, inner, parts } = await page.locator('header').evaluate(el => {
      const { paddingLeft, paddingRight } = getComputedStyle(el);
      const box = el.getBoundingClientRect();
      const parts = [...el.querySelectorAll<HTMLElement>('a, button')].filter(part => part.checkVisibility()).map(part => {
        const range = document.createRange();
        range.selectNodeContents(part);
        const { left, right, top, bottom, height } = part.getBoundingClientRect();
        const words = range.getBoundingClientRect();
        return { text: part.textContent!.trim(), left, right, top, bottom, height, words: { left: words.left, right: words.right, height: words.height } };
      });
      return { bar: { top: box.top, bottom: box.bottom, height: box.height }, inner: [box.left + parseFloat(paddingLeft), box.right - parseFloat(paddingRight)] as const, parts };
    });
    const said = `${width} px`;
    expect(bar.height, said).toBe(72);
    expect(parts.length, said).toBe(7);   // the logo, four links, the list and the button
    for (const [i, part] of parts.entries()) {
      const name = `${part.text}, ${said}`;
      expect(part.height, name).toBe(44);
      expect(part.words.height, `${name}: one line`).toBeLessThan(45);
      expect(part.top, name).toBeGreaterThanOrEqual(bar.top);
      expect(part.bottom, name).toBeLessThanOrEqual(bar.bottom);
      expect(part.words.left, name).toBeGreaterThanOrEqual(part.left - .5);
      expect(part.words.right, name).toBeLessThanOrEqual(part.right + .5);
      expect(part.left, name).toBeGreaterThanOrEqual(inner[0] - .5);
      expect(part.right, name).toBeLessThanOrEqual(inner[1] + .5);
      if (i > 0) expect(part.left - parts[i - 1]!.right, `between ${parts[i - 1]!.text} and ${name}`).toBeGreaterThanOrEqual(17.5);
    }
    expect(await sideways(page), said).toBe(0);
  }
});

test('the footer has room for its six links', async ({ page }, { project }) => {
  await page.goto('index.html');
  await page.evaluate(() => document.fonts.ready);
  const labels = footItems(EVERY).map(({ label }) => label);
  await addMissing(page, 'footer .foot-nav', labels);
  const { width, height } = page.viewportSize()!;
  for (const at of project.name === 'desktop' ? [320, 600, 640, 959, 960, 1180, 1181, width] : [width]) {
    await page.setViewportSize({ width: at, height });
    const said = `${at} px`;
    await expect(page.locator('footer .foot-nav a')).toHaveText(labels);
    // The blocks beside each other, and the links among themselves.
    for (const group of ['.foot-top > *', '.foot-nav a']) {
      const { inner, boxes } = await page.locator('footer').evaluate((el, group) => {
        const { paddingLeft, paddingRight } = getComputedStyle(el);
        const box = el.getBoundingClientRect();
        const boxes = [...el.querySelectorAll(group)].filter(part => part.checkVisibility()).map(part => {
          const range = document.createRange();
          range.selectNodeContents(part);
          const own = part.getBoundingClientRect(), words = range.getBoundingClientRect();
          return { text: part.textContent!.trim().slice(0, 20), left: own.left, right: Math.max(own.right, words.right), top: own.top, bottom: own.bottom, height: own.height };
        });
        return { inner: [box.left + parseFloat(paddingLeft), box.right - parseFloat(paddingRight)] as const, boxes };
      }, group);
      for (const [i, a] of boxes.entries()) {
        expect(a.left, `${a.text}, ${said}`).toBeGreaterThanOrEqual(inner[0] - .5);
        expect(a.right, `${a.text}, ${said}`).toBeLessThanOrEqual(inner[1] + .5);
        if (group === '.foot-nav a') expect(a.height, `${a.text}, ${said}`).toBe(44);
        for (const b of boxes.slice(i + 1)) {
          const apart = a.right <= b.left + .5 || b.right <= a.left + .5 || a.bottom <= b.top + .5 || b.bottom <= a.top + .5;
          expect(apart, `${a.text} and ${b.text}, ${said}`).toBe(true);
        }
      }
    }
    expect((await page.locator('footer').getByText(EMAIL, { exact: true }).boundingBox())!.height, said).toBeLessThan(40);
    expect(await sideways(page), said).toBe(0);
  }
});

test('with several links in the bar the mark moves to the page being read', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) < 960, 'the narrow bar has no links');
  await page.goto('index.html');
  await addMissing(page, 'header .links', navItems(EVERY).map(({ label }) => label));
  // The bar stays when the page changes, and the added links with it. One leads to the style guide, the others nowhere.
  await page.locator('header .links a').evaluateAll(links => links.forEach(link => {
    if (link.textContent !== 'Products') link.setAttribute('href', link.textContent === 'About' ? 'styleguide/index.html' : `${link.textContent}.html`);
  }));
  const marked = page.locator('header .links [aria-current]');
  await expect(marked).toHaveCount(0);
  for (const [label, title] of [['About', 'Style guide | MITIN'], ['Products', 'The catalog | MITIN'], ['About', 'Style guide | MITIN']] as const) {
    await page.locator('header .links').getByRole('link', { name: label }).click();
    await expect(page).toHaveTitle(title);
    await expect(marked).toHaveText([label]);
    await expect(marked).toHaveAttribute('aria-current', 'page');
  }
});

test('"Start an inquiry" leads to Wholesale, in the bar and in the phone menu, and carries no mark there', async ({ page }) => {
  await page.goto('index.html');
  const wide = page.viewportSize()!.width >= 960;
  if (!wide) await page.getByRole('button', { name: 'Menu' }).click();
  const place = page.locator(wide ? 'header' : '#menu');
  await expect(place.getByRole('button', { name: 'Start an inquiry' })).toHaveCount(0);
  await place.getByRole('link', { name: 'Start an inquiry' }).click();
  await expect(page).toHaveTitle('Wholesale | MITIN');
  await expect(page.locator('#menu')).toBeHidden();
  await expect(page.getByRole('dialog', { name: 'Inquiry list' })).toBeHidden();
  for (const link of await page.locator(':is(header, #menu) .btn').all()) await expect(link).not.toHaveAttribute('aria-current');
});

test('the room carries over to the next page with no white frame', async ({ page }) => {
  test.skip(BROWSER === 'webkit', 'WebKit on Linux paints no new page while any page change fades, also on a page of two boxes, so what is filmed is not what Safari shows. The next test asks for what can be asked there.');
  test.setTimeout(90_000);
  await page.goto('index.html');
  expect(await roomColor(page)).toBe(HOME_ROOM);
  // Without a graphics card the 3D can's first frame holds the page for seconds, longer than the browser
  // lets a page change wait. The fade is what is filmed here, so the can is drawn first.
  await expect(page.locator('canvas[role="img"]')).toBeVisible({ timeout: 45_000 });
  await page.locator('header').evaluate(el => { el.dataset.testKept = 'yes'; });

  // The window's top left corner. The top bar covers it on both pages, and the bar is painted in the room color.
  // Each color once for as long as it lasts.
  const frames: string[] = [];
  const film = async () => {
    const latest = Date.now() + 30_000;
    while (frames.at(-1) !== GUIDE_ROOM && Date.now() < latest) {
      const [r, g, b] = await sharp(await page.screenshot({ clip: { x: 0, y: 0, width: 8, height: 8 } })).removeAlpha().raw().toBuffer();
      const color = `rgb(${r}, ${g}, ${b})`;
      if (color !== frames.at(-1)) frames.push(color);
    }
  };
  await Promise.all([film(), guideLink(page).click()]);

  expect(frames).not.toContain(WHITE);
  expect(frames[0]).toBe(HOME_ROOM);
  expect(frames.at(-1)).toBe(GUIDE_ROOM);
  expect(frames.filter(color => color !== HOME_ROOM && color !== GUIDE_ROOM).length, 'frames between the two rooms').toBeGreaterThan(0);

  await expect(guideTitle(page)).toBeVisible();
  expect(await roomColor(page)).toBe(GUIDE_ROOM);
  await expect(page.locator('header')).toHaveAttribute('data-test-kept', 'yes');
});

test('the room of the next page comes in steps, and the bar is the same one', async ({ page }) => {
  await page.goto('index.html');
  await page.locator('header').evaluate(el => { el.dataset.testKept = 'yes'; });
  await page.evaluate(() => {
    const rooms: string[] = [];
    Object.assign(window, { testRooms: rooms });
    document.addEventListener('astro:after-swap', () => requestAnimationFrame(function note() {
      const color = getComputedStyle(document.querySelector('.bar')!).backgroundColor;
      if (color !== rooms.at(-1)) rooms.push(color);
      requestAnimationFrame(note);
    }));
  });
  const rooms = () => page.evaluate(() => (window as unknown as { testRooms: string[] }).testRooms);
  await guideLink(page).click();
  await expect.poll(async () => (await rooms()).at(-1)).toBe(GUIDE_ROOM);
  expect((await rooms()).filter(color => color !== HOME_ROOM && color !== GUIDE_ROOM).length, 'steps between the two rooms').toBeGreaterThan(0);
  expect(await rooms()).not.toContain(WHITE);
  await expect(guideTitle(page)).toBeVisible();
  await expect(page.locator('header')).toHaveAttribute('data-test-kept', 'yes');
});

test('moving the focus along the top bar does not scroll the page', async ({ page }) => {
  await page.goto('styleguide/index.html');
  await page.evaluate(() => scrollTo(0, 2000));
  for (const control of await page.locator('header :is(a, button):visible').all()) {
    await control.focus();
    expect(await page.evaluate(() => scrollY)).toBe(2000);
  }
});

test('a page left while scrolled down fades where it was, not from its top', async ({ page }) => {
  await page.goto('styleguide/index.html');
  await page.evaluate(() => {
    scrollTo(0, 2000);
    document.addEventListener('astro:after-swap', () => requestAnimationFrame(() => {
      const root = document.documentElement;
      root.dataset.testLeftAt = getComputedStyle(root, '::view-transition-old(main)').translate;
    }));
  });
  await page.getByRole('link', { name: 'MITIN, home' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-test-left-at', '0px -2000px');
});

test('with reduced motion the new room is there on the first frame and nothing fades', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('index.html');
  await page.evaluate(() => document.addEventListener('astro:after-swap', () => requestAnimationFrame(() => {
    const root = document.documentElement;
    root.dataset.testRoom = getComputedStyle(root).getPropertyValue('--room');
    // Scroll-linked animations (the bar's line) do not play by themselves.
    root.dataset.testRunning = String(document.getAnimations().filter(a => a.timeline === document.timeline).length);
  })));
  await guideLink(page).click();
  await expect(page.locator('html')).toHaveAttribute('data-test-room', GUIDE_ROOM);
  await expect(page.locator('html')).toHaveAttribute('data-test-running', '0');
});

test('when copying is refused, the address is selected for copying by hand', async ({ page }) => {
  await page.addInitScript(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('refused')); });
  await page.goto('index.html');
  const copy = page.locator('footer [data-copy]');
  await copy.click();
  await expect.poll(() => page.evaluate(() => getSelection()?.toString())).toBe(EMAIL);
  await expect(copy).toHaveText('Copy address');
  await expect(page.locator('footer').getByRole('status')).toContainText('selected');
});

test('the style guide shows the five colors and the ten walls with their four roles', async ({ page }) => {
  await page.goto('styleguide/index.html');
  await expect(page.locator('.colors li')).toHaveText([/--white\s*#FFFFFF/, /--ink\s*#14130F/, /--graphite\s*#5B584F/, /--line\s*#E4E1D8/, /--green\s*#075543/]);
  const walls = page.locator('[data-wall-sample]');
  await expect(walls).toHaveCount(WALLS.length);
  for (const [i, { family, room, deep, soft, floor }] of WALLS.entries()) {
    const wall = walls.nth(i);
    await expect(wall.getByRole('heading')).toHaveText(family);
    for (const value of [room, deep, soft, floor]) await expect(wall).toContainText(value);
    await expect(wall).toHaveCSS('background-color', rgb(room));
    await expect(wall.getByRole('heading')).toHaveCSS('color', rgb(deep));
  }
});

test('the preview strip is in the preview only', async ({ page }) => {
  await page.goto('index.html');
  await expect(page.getByText('Preview. Wording and product facts are drafts.', { exact: true })).toBeVisible();
  const html = await readFile(new URL('../../dist/site/index.html', import.meta.url), 'utf8');
  expect(html).toContain('<footer');
  expect(html).not.toContain('Preview.');
  expect(html).not.toContain('styleguide');
});

test.describe('scripts off', () => {
  test.use({ javaScriptEnabled: false });
  test('links still lead to pages, and no dead button is shown', async ({ page }) => {
    await page.goto('index.html');
    await expect(page.locator('button:visible')).toHaveCount(0);
    await guideLink(page).click();
    await expect(guideTitle(page)).toBeVisible();
    await page.getByRole('link', { name: 'MITIN, home' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'MEETING HAPPINESS!' })).toBeVisible();
  });
});
