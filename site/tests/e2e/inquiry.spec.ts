import { readFile } from 'node:fs/promises';
import { test, expect, type Page } from '@playwright/test';

const KEY = 'mitin.inquiry.v1';
const NOT_SAVING = 'Your browser is not saving the list. It is kept until you leave this page.';

const count = (page: Page) => page.locator('header [data-inquiry-count]');
const addButton = (page: Page, id: string) => page.locator(`[data-add="${id}"]`);
const opener = (page: Page) => page.locator('header').getByRole('button', { name: /list/i });
const drawer = (page: Page) => page.getByRole('dialog', { name: 'Inquiry list' });
const lines = (page: Page) => drawer(page).getByRole('listitem');
const saved = (page: Page) => page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? 'null'), KEY);
const box = (page: Page) => drawer(page).evaluate(el => {
  const { x, y, width, height } = el.getBoundingClientRect();
  return { x, y, width, height };
});
const still = (page: Page) => drawer(page).evaluate(async el => {
  await Promise.all(el.getAnimations().map(({ finished }) => finished));
});

let errors: string[];
test.beforeEach(({ page }) => {
  errors = [];
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', e => errors.push(e.message));
});
test.afterEach(() => expect(errors).toEqual([]));

test('an added series is counted on another page and after a reload, and Remove takes it off', async ({ page }) => {
  await page.goto('styleguide/index.html');
  const button = addButton(page, 'hangyodon');
  await expect(button).toHaveAccessibleName('Add to inquiry list: Hangyodon');
  await expect(button).toHaveText('Add to inquiry list');
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await button.click();
  await expect(button).toHaveText('On your list');
  await expect(button).toHaveAccessibleName('On your list: Hangyodon');
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect(count(page)).toHaveText('1');

  await page.goto('index.html');
  await expect(count(page)).toHaveText('1');
  await page.reload();
  await expect(count(page)).toHaveText('1');

  await opener(page).click();
  await expect(lines(page)).toHaveCount(1);
  await expect(lines(page)).toContainText('Hangyodon');
  await expect(lines(page)).toContainText('Sparkling water series');
  await expect(lines(page).getByText('to confirm', { exact: true })).toBeVisible();
  await drawer(page).getByRole('button', { name: 'Remove Hangyodon' }).click();
  await expect(count(page)).toHaveText('0');
  await expect(drawer(page).getByText('Nothing collected yet.', { exact: true })).toBeVisible();
  await expect(drawer(page).getByRole('button', { name: 'Close' })).toBeFocused();
  expect(await saved(page)).toEqual({ v: 1, items: [] });
});

test('a second press on the button takes the item off again', async ({ page }) => {
  await page.goto('styleguide/index.html');
  const button = addButton(page, 'kitkat-01');
  await button.click();
  await button.click();
  await expect(button).toHaveText('Add to inquiry list');
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await expect(count(page)).toHaveText('0');
});

test('the drawer shows a loaded picture of the item', async ({ page }) => {
  await page.goto('styleguide/index.html');
  await addButton(page, 'hangyodon').click();
  await opener(page).click();
  await expect.poll(() => lines(page).locator('img').first().evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
});

test('without a Wholesale page the drawer offers no way to send the list, empty or not', async ({ page }) => {
  await page.goto('styleguide/index.html');
  await opener(page).click();
  await expect(drawer(page).getByText('Nothing collected yet.')).toBeVisible();
  await expect(drawer(page).getByText('Send this list', { exact: true })).toHaveCount(0);
  await page.keyboard.press('Escape');
  await addButton(page, 'hangyodon').click();
  await opener(page).click();
  await expect(lines(page)).toHaveCount(1);
  await expect(drawer(page).getByText('Send this list', { exact: true })).toHaveCount(0);
});

test('"Send this list" is there only while something is on the list, and closes the drawer', async ({ page }) => {
  await page.goto('styleguide/index.html');
  // The link as InquiryDrawer.astro writes it once there is a Wholesale page. Here it leads to a part of this page.
  await page.locator('#inquiry-list').evaluate(el => el.querySelector('.dr-foot')!
    .insertAdjacentHTML('afterbegin', '<a class="btn" href="styleguide/index.html#walls" data-send hidden>Send this list</a>'));
  const send = drawer(page).getByRole('link', { name: 'Send this list' });
  await opener(page).click();
  await expect(drawer(page)).toBeVisible();
  await expect(send).toBeHidden();
  await page.keyboard.press('Escape');
  await addButton(page, 'hangyodon').click();
  await opener(page).click();
  await expect(send).toBeVisible();
  await drawer(page).getByRole('button', { name: 'Remove Hangyodon' }).click();
  await expect(send).toBeHidden();
  await page.keyboard.press('Escape');
  await addButton(page, 'hangyodon').click();
  await opener(page).click();
  await send.click();
  await expect(drawer(page)).toBeHidden();
  await expect(page.locator('#walls')).toBeInViewport();
});

test('after a removal the focus goes to the next line', async ({ page }) => {
  await page.goto('styleguide/index.html');
  for (const id of ['hangyodon', 'kuromi-goth', 'kitkat-01']) await addButton(page, id).click();
  await opener(page).click();
  await expect(lines(page)).toHaveCount(3);
  const removeButton = (name: string) => drawer(page).getByRole('button', { name: `Remove ${name}` });
  await removeButton('Kuromi Goth').click();
  await expect(removeButton('KitKat Strawberry Gateau')).toBeFocused();
  await removeButton('KitKat Strawberry Gateau').click();         // the last line: there is no next one
  await expect(removeButton('Hangyodon')).toBeFocused();
  await expect(addButton(page, 'kuromi-goth')).toHaveAttribute('aria-pressed', 'false');
});

test('opening moves the focus into the drawer, and every way of closing gives it back', async ({ page }) => {
  await page.goto('index.html');
  for (const button of await page.locator('header [data-open-list]:visible').all()) {
    const closings = [
      () => page.keyboard.press('Escape'),
      () => drawer(page).getByRole('button', { name: 'Close' }).click(),
      () => page.mouse.click(4, 4),
    ];
    for (const close of closings) {
      await button.click();
      await expect(drawer(page)).toBeVisible();
      expect(await drawer(page).evaluate(el => el.contains(document.activeElement))).toBe(true);
      await still(page);
      await close();
      await expect(drawer(page)).toBeHidden();
      await expect(button).toBeFocused();
    }
  }
});

test('a press inside the drawer leaves it open, also when the pointer is let go outside', async ({ page }) => {
  await page.goto('index.html');
  await opener(page).click();
  await still(page);
  const { x, y, width } = await box(page);
  await page.mouse.click(x + width / 2, y + 4);
  await page.mouse.down();
  await page.mouse.move(2, 2);
  await page.mouse.up();
  await expect(drawer(page)).toHaveJSProperty('open', true);
});

test('the drawer stands at the right, and is a sheet at the bottom on a phone', async ({ page }) => {
  await page.goto('index.html');
  await opener(page).click();
  await still(page);
  // Without the page's scroll bar.
  const { width, height } = await page.evaluate(() => ({ width: document.documentElement.clientWidth, height: innerHeight }));
  const at = await box(page);
  expect(at.x + at.width).toBeCloseTo(width, 0);
  expect(at.y + at.height).toBeCloseTo(height, 0);
  if (width < 640) {
    expect(at.x).toBe(0);
    expect(at.y).toBeGreaterThan(40);
  } else {
    expect(at.y).toBe(0);
    expect(at.width).toBe(460);
  }
  const small = await drawer(page).locator('a, button').evaluateAll(all => all.filter(el => el.getBoundingClientRect().height < 44).length);
  expect(small).toBe(0);
  const mail = drawer(page).getByRole('link', { name: 'customerservice@mitinusa.com', exact: true });
  await expect(mail).toHaveAttribute('href', 'mailto:customerservice@mitinusa.com');
  await expect(drawer(page).getByText('To send this list now, write to customerservice@mitinusa.com.')).toBeVisible();
});

test('the phone menu closes before the drawer opens', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) >= 960, 'the wide bar has no menu');
  await page.goto('index.html');
  const menuButton = page.getByRole('button', { name: 'Menu' });
  await menuButton.click();
  await page.locator('#menu').getByRole('button', { name: 'Start an inquiry' }).click();
  await expect(drawer(page)).toBeVisible();
  await expect(page.locator('#menu')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(drawer(page)).toBeHidden();
  await expect(menuButton).toBeFocused();
});

test('the count and the pressed state survive a page change, and one press still counts once', async ({ page }) => {
  await page.goto('styleguide/index.html');
  await page.evaluate(() => { (window as any).testKept = true; });
  await addButton(page, 'hangyodon').click();
  await page.getByRole('link', { name: 'MITIN, home' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'MEETING HAPPINESS!' })).toBeVisible();
  await expect(count(page)).toHaveText('1');
  await page.getByRole('link', { name: 'Style guide' }).click();
  await expect(addButton(page, 'hangyodon')).toHaveAttribute('aria-pressed', 'true');
  await expect(addButton(page, 'hangyodon')).toHaveText('On your list');
  await addButton(page, 'kuromi-goth').click();
  await expect(count(page)).toHaveText('2');
  await opener(page).click();
  await expect(lines(page)).toHaveCount(2);
  await page.keyboard.press('Escape');
  await page.getByRole('link', { name: 'MITIN, home' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'MEETING HAPPINESS!' })).toBeVisible();
  await expect(count(page)).toHaveText('2');
  expect(await page.evaluate(() => (window as any).testKept), 'no full page load happened').toBe(true);
});

test('when the browser refuses to save, the list still works and a notice says so', async ({ page }) => {
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error('refused'); }; });
  await page.goto('styleguide/index.html');
  await opener(page).click();
  await expect(drawer(page).getByText(NOT_SAVING)).toBeHidden();
  await page.keyboard.press('Escape');
  await addButton(page, 'hangyodon').click();
  await expect(count(page)).toHaveText('1');
  await opener(page).click();
  await expect(drawer(page).getByText(NOT_SAVING, { exact: true })).toBeVisible();
  await expect(lines(page)).toHaveCount(1);
  await page.keyboard.press('Escape');

  // No full page load, so the list in memory is still there, and so is the notice.
  await page.getByRole('link', { name: 'MITIN, home' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'MEETING HAPPINESS!' })).toBeVisible();
  await expect(count(page)).toHaveText('1');
  await opener(page).click();
  await expect(drawer(page).getByText(NOT_SAVING, { exact: true })).toBeVisible();
});

test('once a refused save is followed by a good one, the notice goes and other tabs are heard again', async ({ page, context }) => {
  await page.goto('styleguide/index.html');
  await page.evaluate(() => {
    const save = Storage.prototype.setItem;
    Storage.prototype.setItem = () => { Storage.prototype.setItem = save; throw new Error('refused'); };
  });
  await addButton(page, 'hangyodon').click();
  await opener(page).click();
  await expect(drawer(page).getByText(NOT_SAVING, { exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await addButton(page, 'kitkat-01').click();
  await opener(page).click();
  await expect(lines(page)).toHaveCount(2);
  await expect(drawer(page).getByText(NOT_SAVING)).toBeHidden();
  expect(await saved(page)).toEqual({ v: 1, items: ['hangyodon', 'kitkat-01'] });

  const other = await context.newPage();
  await other.goto('styleguide/index.html');
  await addButton(other, 'kuromi-goth').click();
  await expect(count(page)).toHaveText('3');
});

test('when another tab clears what the site has stored, the list is empty here too', async ({ page, context }) => {
  await page.goto('styleguide/index.html');
  await addButton(page, 'hangyodon').click();
  await expect(count(page)).toHaveText('1');
  const other = await context.newPage();
  await other.goto('styleguide/index.html');
  await expect(count(other)).toHaveText('1');
  await other.evaluate(() => localStorage.clear());
  await expect(count(page)).toHaveText('0');
  await expect(addButton(page, 'hangyodon')).toHaveAttribute('aria-pressed', 'false');
});

test('when the browser offers no storage at all, the list still works', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('refused', 'SecurityError'); } });
  });
  await page.goto('styleguide/index.html');
  await addButton(page, 'hangyodon').click();
  await expect(count(page)).toHaveText('1');
  await opener(page).click();
  await expect(drawer(page).getByText(NOT_SAVING, { exact: true })).toBeVisible();
});

test('a saved id that no longer exists is left out', async ({ page }) => {
  await page.addInitScript(key => localStorage.setItem(key, '{"v":1,"items":["hangyodon","no-such-id"]}'), KEY);
  await page.goto('index.html');
  await expect(count(page)).toHaveText('1');
  await opener(page).click();
  await expect(lines(page)).toHaveCount(1);
  await expect(lines(page)).toContainText('Hangyodon');
});

test('a change in another tab shows here', async ({ page, context }) => {
  await page.goto('styleguide/index.html');
  const other = await context.newPage();
  await other.goto('styleguide/index.html');
  await addButton(other, 'kuromi-goth').click();
  await expect(count(page)).toHaveText('1');
  await expect(addButton(page, 'kuromi-goth')).toHaveAttribute('aria-pressed', 'true');
  await other.evaluate(() => localStorage.setItem('something-else', '1'));
  await addButton(other, 'kuromi-goth').click();
  await expect(count(page)).toHaveText('0');
  await expect(addButton(page, 'kuromi-goth')).toHaveAttribute('aria-pressed', 'false');
});

test('the top bar does not move when the count changes', async ({ page }) => {
  await page.goto('index.html');
  const place = () => opener(page).evaluate(el => { const { x, width } = el.getBoundingClientRect(); return { x, width }; });
  const before = await place();
  for (const text of ['1', '42']) {
    await count(page).evaluate((el, value) => { el.textContent = value; }, text);
    expect(await place()).toEqual(before);
  }
});

test('with reduced motion the drawer is there at once', async ({ page }) => {
  await page.goto('index.html');
  /** Opens the drawer and says how many movements of it and of the shade behind it begin. A button's color is neither. */
  const movements = () => page.evaluate(() => {
    const dialog = document.querySelector<HTMLDialogElement>('#inquiry-list')!;
    document.querySelector<HTMLElement>('header [data-open-list]')!.click();
    return dialog.getAnimations({ subtree: true }).filter(({ effect }) => (effect as KeyframeEffect).target === dialog).length;
  });
  expect(await movements(), 'without the setting it moves').toBeGreaterThanOrEqual(2);
  await page.keyboard.press('Escape');
  await expect(drawer(page)).toBeHidden();

  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await movements()).toBe(0);
  await expect(drawer(page)).toHaveJSProperty('open', true);
  const { x, y, width, height } = await box(page);
  const at = await page.evaluate(() => ({ width: document.documentElement.clientWidth, height: innerHeight }));
  expect(x + width).toBeCloseTo(at.width, 0);
  expect(y + height).toBeCloseTo(at.height, 0);
});

test('the public build lists nothing that is on hold', async () => {
  const html = await readFile(new URL('../../dist/site/index.html', import.meta.url), 'utf8');
  expect(html).toMatch(/<script type="application\/json" id="inquiry-items"[^>]*>\[\]<\/script>/);
  expect(html).not.toContain('to confirm');
});
