// Takes a picture of every page type in every window size, for a person to look at. Build both outputs
// first (npm run build, npm run build:preview).
// Usage: node tools/screens.mjs [word]   writes shots/pages/<page>-<width>x<height>.png, which git ignores.
//   [word]   only the pictures with this word in their name
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { seriesState } from '../src/lib/catalog.ts';
import { serve } from './local-server.mjs';
import { readRecords } from './records.mjs';
import { SOFTWARE_WEBGL } from './software-webgl.mjs';

const word = process.argv[2] ?? '';
const site = fileURLToPath(new URL('../', import.meta.url));
const shots = path.join(site, 'shots/pages');
const WIDE = 960;   // px. From here on the top bar has no menu.
const FIRST_FRAME = 90_000;

const series = [...(await readRecords('series', text => console.error(text))).values()].sort((a, b) => a.order - b.order);

const can = page => page.locator('[data-stage][data-3d]').first().waitFor({ timeout: FIRST_FRAME });
/** Scrolls through the page once, so that every picture has loaded, and back up. */
const through = page => page.evaluate(async () => {
  for (let before = -1; scrollY > before;) {
    before = scrollY;
    scrollBy({ top: innerHeight / 2, behavior: 'instant' });
    await new Promise(resolve => setTimeout(resolve, 60));
  }
  await Promise.all([...document.images].filter(img => img.checkVisibility()).map(img => img.decode().catch(() => {})));
  scrollTo({ top: 0, behavior: 'instant' });
});
/** Scrolls to a part of the way through the exhibit. */
const exhibit = part => async page => {
  await can(page);
  await page.locator('.hero[style*="--t"]').waitFor();
  await page.locator('[data-home]').evaluate((room, part) =>
    scrollTo({ top: part * (room.offsetHeight - room.querySelector('[data-pin]').offsetHeight), behavior: 'instant' }), part);
};
const PRODUCTS = 'products/index.html';

// What to open, what to do before the picture, and whether the whole page is on it. `calm` is reduced
// motion: Home then shows its exhibit as stills, which a picture of the whole page can hold.
const PAGES = [
  { name: 'home-1-top', address: 'index.html', before: can },
  { name: 'home-2-exhibit-middle', address: 'index.html', before: exhibit(.5) },
  { name: 'home-3-exhibit-end', address: 'index.html', before: exhibit(1) },
  { name: 'home-4-whole-page', address: 'index.html', whole: true, calm: true },
  { name: 'products-explore', address: PRODUCTS, whole: true },
  { name: 'products-buyer-list', address: PRODUCTS, whole: true, before: page => page.getByRole('button', { name: 'Buyer list' }).click() },
  ...['sparkling-water', 'kitkat', 'ramen'].map(category => ({ name: `category-${category}`, address: `products/${category}/index.html`, whole: true })),
  ...['full', 'partial', 'lineup'].map(state => ({
    name: `series-${state}`, whole: true, before: state === 'lineup' ? undefined : can,
    address: `products/sparkling-water/${series.find(item => seriesState(item, 'preview') === state).id}/index.html`,
  })),
  { name: 'brands', address: 'brands/index.html', whole: true },
  { name: 'about', address: 'about/index.html', whole: true },
  { name: 'wholesale', address: 'wholesale/index.html', whole: true },
  { name: 'contact', address: 'contact/index.html', whole: true },
  { name: 'privacy', address: 'privacy/index.html', whole: true },
  { name: 'not-found', address: '404.html', whole: true },
  { name: 'styleguide', address: 'styleguide/index.html', whole: true, calm: true },
  { name: 'drawer', address: PRODUCTS, before: async page => {
    for (const button of (await page.locator('.card [data-add]').all()).slice(0, 3)) await button.click();
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await page.locator('header [data-open-list]').first().click();
  } },
  { name: 'phone-menu', address: 'index.html', narrow: true, before: page => page.getByRole('button', { name: 'Menu' }).click() },
];
const PUBLIC = [
  { name: 'public-home', address: 'index.html', whole: true },
  { name: 'public-products', address: PRODUCTS, whole: true },
];
const first = ({ name }) => name === 'home-1-top';
const RUNS = [
  ...[[1440, 900], [1366, 620], [1024, 768], [768, 1024], [390, 844], [360, 740]].map(size => ({ size, pages: PAGES })),
  // Where Home's first screen is tight: phones with the browser's bars showing, and a small laptop.
  ...[[390, 664], [360, 640], [1024, 600]].map(size => ({ size, pages: PAGES.filter(first) })),
  ...[[1440, 900], [390, 844]].map(size => ({ size, pages: PUBLIC, folder: 'dist/site' })),
];

await mkdir(shots, { recursive: true });
const browser = await chromium.launch({ args: SOFTWARE_WEBGL });
let count = 0;
try {
  for (const { size: [width, height], pages, folder = 'dist/preview' } of RUNS) {
    const server = await serve(path.join(site, folder));
    const phone = width < 640 && { isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
    for (const { name, address, before, whole = false, calm, narrow } of pages) {
      if (narrow && width >= WIDE || !`${name}-${width}x${height}`.includes(word)) continue;
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: calm ? 'reduce' : 'no-preference', ...phone });
      await page.goto(server.url + address, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await before?.(page);
      if (whole) await through(page);
      // Whatever still moves comes to its end.
      await page.waitForTimeout(900);
      await page.screenshot({ path: path.join(shots, `${name}-${width}x${height}.png`), fullPage: whole });
      await page.close();
      count += 1;
    }
    server.stop();
  }
} finally {
  await browser.close();
}
console.log(`${count} pictures in ${path.relative(process.cwd(), shots)}`);
