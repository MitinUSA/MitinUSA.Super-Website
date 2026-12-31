import { readFile } from 'node:fs/promises';
import { test, expect, type Page } from '@playwright/test';
import sharp from 'sharp';

// Home starts in the first hero series' room, Kuromi Goth. The style guide is Hangyodon.
const HOME_ROOM = 'rgb(211, 197, 223)';
const GUIDE_ROOM = 'rgb(183, 218, 221)';
const PAPER = 'rgb(244, 241, 234)';
const WHITE = 'rgb(255, 255, 255)';
const EMAIL = 'customerservice@mitinusa.com';

const room = (page: Page) => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--room'));
const guideLink = (page: Page) => page.getByRole('link', { name: 'Style guide' });
const guideTitle = (page: Page) => page.getByRole('heading', { level: 1, name: 'Style guide' });

let errors: string[];
test.beforeEach(({ page }) => {
  errors = [];
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', e => errors.push(e.message));
});
test.afterEach(() => expect(errors).toEqual([]));

test('Tab reaches every control of the top bar, footer and preview strip, each with an outline and 44 px tall', async ({ page }) => {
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
      const { outlineStyle, outlineWidth } = getComputedStyle(el);
      return { stop: el.dataset.testStop, text: el.textContent?.trim(), outlineStyle, outlineWidth, height: el.getBoundingClientRect().height };
    });
    if (focus.stop === undefined) continue;
    reached.add(focus.stop);
    expect(focus, focus.text).toMatchObject({ outlineStyle: 'solid', outlineWidth: '2px' });
    expect(focus.height, focus.text).toBeGreaterThanOrEqual(44);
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
    await expect(menu.getByRole('button', { name: 'Start an inquiry' })).toBeVisible();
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
  expect(html.match(/aria-current="page"/g)).toHaveLength(3);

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

test('the room carries over to the next page with no white or paper frame', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('index.html');
  expect(await room(page)).toBe(HOME_ROOM);
  // Without a graphics card the 3D can's first frame holds the page for seconds, longer than the browser
  // lets a page change wait. The fade is what is filmed here, so the can is drawn first.
  await expect(page.locator('canvas[role="img"]')).toBeVisible({ timeout: 45_000 });
  await page.locator('header').evaluate(el => { el.dataset.testKept = 'yes'; });

  // The window's top-left pixel. The top bar covers it on both pages, and the bar is painted in the room color.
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
  expect(frames).not.toContain(PAPER);
  expect(frames[0]).toBe(HOME_ROOM);
  expect(frames.at(-1)).toBe(GUIDE_ROOM);
  expect(frames.filter(color => color !== HOME_ROOM && color !== GUIDE_ROOM).length, 'frames between the two rooms').toBeGreaterThan(0);

  await expect(guideTitle(page)).toBeVisible();
  expect(await room(page)).toBe(GUIDE_ROOM);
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

test('"Copy address" copies, says so, and then offers to copy again', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('index.html');
  const copy = page.locator('footer [data-copy]');
  await expect(copy).toHaveText('Copy address');
  await copy.click();
  await expect(copy).toHaveText('Copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(EMAIL);
  await expect(copy).toHaveText('Copy address');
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
