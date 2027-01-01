// What a scanner can find (axe, WCAG 2.2 A and AA) on every page type and in the states a page can be in,
// and what is left of the site when scripts are off.
import { fileURLToPath } from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import { test, expect, type Page } from '@playwright/test';
import { heroSeries, wallFacts, type Series } from '../../src/lib/catalog.ts';
import { serve } from '../../tools/local-server.mjs';
import { FIRST_FRAME, PAGES, PUBLIC_PAGES, open, scrollThrough, seriesOf, sideways, tooLow } from './pages.ts';

test.describe.configure({ timeout: 120_000 });

async function scan(page: Page): Promise<void> {
  // axe brings a newer Playwright with it, whose types differ a little.
  const { violations, passes } = await new AxeBuilder({ page: page as any }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(passes.length).toBeGreaterThan(5);
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target).join(' ')}`)).toEqual([]);
}
const home = (page: Page) => page.goto('index.html');

for (const type of PAGES) {
  test(`axe finds nothing wrong on ${type.name}`, async ({ page }) => {
    await open(page, type);
    // Every picture has loaded then.
    await scrollThrough(page);
    await scan(page);
  });
}

test.describe('the public build', () => {
  let site: Awaited<ReturnType<typeof serve>>;
  test.beforeAll(async () => { site = await serve(fileURLToPath(new URL('../../dist/site', import.meta.url))); });
  test.afterAll(() => site.stop());
  test.beforeEach(({}, { project }) => test.skip(!['desktop', 'phone'].includes(project.name), 'desktop and phone are enough'));

  for (const type of PUBLIC_PAGES) {
    test(`axe finds nothing wrong on ${type.name}`, async ({ page }) => {
      await open(page, type, site.url);
      await scrollThrough(page);
      await scan(page);
    });
  }
});

test('axe finds nothing wrong in the middle of the exhibit', async ({ page }) => {
  await home(page);
  const hero = page.locator('.hero');
  // The scene is there once it has written its first number.
  await expect(hero).toHaveAttribute('style', /--t/, { timeout: FIRST_FRAME });
  // The pictures below have loaded then.
  await scrollThrough(page);
  // A little past the middle, where the first caption has arrived and the next has not begun.
  await page.locator('[data-home]').evaluate((room: HTMLElement) =>
    scrollTo({ top: .511 * (room.offsetHeight - room.querySelector<HTMLElement>('[data-pin]')!.offsetHeight), behavior: 'instant' }));
  await expect(page.locator('[data-lettering]:visible > span')).toHaveCSS('opacity', '1');
  await expect(page.locator('h1')).toHaveCSS('opacity', '0');
  const arrived = () => page.locator('[data-exhibit] [data-caption]:visible').evaluateAll(all => all.map(el => Math.round(Number(getComputedStyle(el).opacity) * 10) / 10));
  await expect.poll(async () => (await arrived())[0]).toBe(1);
  expect((await arrived()).slice(1).every(opacity => opacity === 0)).toBe(true);
  await scan(page);
});

test('axe finds nothing wrong in the open inquiry list, empty or not, and every control can be pressed', async ({ page }) => {
  await page.goto('products/index.html');
  const drawer = page.getByRole('dialog', { name: 'Inquiry list' });
  const opener = page.locator('header').getByRole('button', { name: /list/i });
  for (const lines of [0, 2]) {
    if (lines) for (const button of await page.locator('.card [data-add]').all().then(all => all.slice(0, lines))) await button.click();
    await opener.click();
    await expect(drawer).toBeVisible();
    await expect(drawer.getByRole('listitem')).toHaveCount(lines);
    await drawer.evaluate(el => Promise.all(el.getAnimations({ subtree: true }).map(({ finished }) => finished)));
    await scan(page);
    expect(await tooLow(drawer)).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
  }
});

test('axe finds nothing wrong on Wholesale with a list and with the text to copy by hand, and every control can be pressed', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('mitin.inquiry.v1', '{"v":1,"items":["hangyodon","kitkat-01","ramen-04"]}');
    navigator.clipboard.writeText = () => Promise.reject(new Error('refused'));
  });
  await page.goto('wholesale/index.html');
  await expect(page.locator('main').getByRole('listitem')).toHaveCount(3);
  await page.getByRole('button', { name: 'Copy the text' }).click();
  await expect(page.locator('main textarea[readonly]')).toBeVisible();
  await scan(page);
  expect(await tooLow(page.locator('main'))).toEqual([]);
  expect(await page.locator('main :is(input, textarea):visible').evaluateAll(all => all.filter(el => el.getBoundingClientRect().height < 44).length)).toBe(0);
  expect(await sideways(page)).toBe(0);
});

test('axe finds nothing wrong in the open phone menu, and every control can be pressed', async ({ page }) => {
  test.skip(page.viewportSize()!.width >= 960, 'the wide bar has no menu');
  await home(page);
  await page.getByRole('button', { name: 'Menu' }).click();
  const menu = page.getByRole('dialog', { name: 'Menu' });
  await expect(menu).toHaveCSS('opacity', '1');
  await scan(page);
  expect(await tooLow(menu)).toEqual([]);
});

test.describe('scripts off', () => {
  test.use({ javaScriptEnabled: false });
  test.beforeEach(({}, { project }) => test.skip(project.name !== 'desktop', 'one size is enough'));

  const full = seriesOf('full');
  const [hero] = heroSeries([full], 'preview');
  const factsOf = (series: Series) => [series.brand, series.name, ...wallFacts(series).map(({ value }) => value)];
  const cases = [
    { name: 'Home', address: 'index.html', heading: 'MEETING HAPPINESS!', facts: factsOf(hero!), pictures: 15 },
    { name: 'Products', address: 'products/index.html', heading: 'The catalog', facts: [full.name, full.flavor!.value], pictures: 80 },
    { name: 'the High Up page', address: 'products/sparkling-water/index.html', heading: 'High Up sparkling water', facts: ['Line Friends', full.name, full.flavor!.value], pictures: 60 },
    { name: 'the KitKat page', address: 'products/kitkat/index.html', heading: 'KitKat Japan', facts: ['KitKat Cookies & Cream'], pictures: 20 },
    { name: 'the ramen page', address: 'products/ramen/index.html', heading: 'Ramen', facts: ['Nongshim', 'Paldo Kokomen'], pictures: 16 },
    { name: 'a series page', address: `products/sparkling-water/${full.id}/index.html`, heading: full.name, facts: factsOf(full), pictures: 3 },
    { name: 'Wholesale', address: 'wholesale/index.html', heading: 'Wholesale', facts: ["MITIN's wholesale page on Faire.", 'customerservice@mitinusa.com'], pictures: 1 },
    { name: 'Contact', address: 'contact/index.html', heading: 'Contact', facts: ['customerservice@mitinusa.com', 'To send an inquiry list, go to Wholesale.'], pictures: 1 },
    { name: 'Brands', address: 'brands/index.html', heading: 'Brands', facts: ['High Up', 'KitKat Japan', 'Nongshim', '24 series', '1 product'], pictures: 5 },
    { name: 'About', address: 'about/index.html', heading: 'About MITIN', facts: ['The company is based in Portland, Oregon.', 'MEETING HAPPINESS!', 'customerservice@mitinusa.com'], pictures: 1 },
    { name: 'Privacy', address: 'privacy/index.html', heading: 'Privacy', facts: ['What this site keeps', 'Questions'], pictures: 0 },
    { name: 'Not found', address: '404.html', heading: 'This page is not here', facts: ['The address may be old or mistyped.', 'customerservice@mitinusa.com'], pictures: 0 },
  ];
  for (const { name, address, heading, facts, pictures } of cases) {
    test(`${name} shows its words, facts and pictures, and has no dead control`, async ({ page }) => {
      await page.goto(address);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      for (const fact of facts) await expect(page.locator('main').getByText(fact, { exact: true }).filter({ visible: true }).first()).toBeVisible();

      const shown = page.locator('main img:visible');
      expect(await shown.count()).toBeGreaterThanOrEqual(pictures);
      // Without scripts the browser does not wait for the scroll.
      await expect.poll(() => shown.evaluateAll(all => (all as HTMLImageElement[]).filter(img => !img.naturalWidth).map(img => img.src))).toEqual([]);

      await expect(page.locator(':is(button, input, select, textarea, summary, [role="button"]):visible')).toHaveCount(0);
      const links = await page.locator('a:visible').evaluateAll(all => [...new Set(all.map(a => (a as HTMLAnchorElement).href))]);
      expect(links.length).toBeGreaterThan(5);
      for (const link of links) {
        if (link.startsWith('mailto:') || link === 'https://mitin.faire.com/') continue;
        const { hash } = new URL(link);
        const response = await page.request.get(link);
        expect(response.status(), link).toBe(200);
        if (hash) expect(await response.text(), link).toMatch(new RegExp(`\\sid="${hash.slice(1)}"`));
      }
    });
  }
});
