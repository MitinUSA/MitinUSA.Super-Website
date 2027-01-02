// Brands, About, Privacy and the page for an address that does not exist. What every page must be is in
// matrix.spec.ts and a11y.spec.ts, and the measures of an opening wall are in opening-wall.spec.ts.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { test, expect, type Locator, type Page } from '@playwright/test';
import { serve } from '../../tools/local-server.mjs';
import { brandEntries } from '../../src/lib/brands.ts';
import { tileCans } from '../../src/lib/cans.ts';
import { countText, heroSeries, smallPicture, type Brand, type Product, type Series } from '../../src/lib/catalog.ts';
import { EMAIL, SENTENCE } from '../../src/lib/nav.ts';
import { wallOf } from '../../src/lib/palette.ts';
import type { Text } from '../../src/lib/texts.ts';
import { cardPictures, expectTag, lastLine, orderedRecords, packEdges, records, rgb, scrollThrough, sideways, tile, tooSoft, sharpness } from './pages.ts';

const SHARE = .62;
const TITLE = 'MEETING HAPPINESS!';
const ENTRIES = brandEntries(records<Brand>('brands'), orderedRecords<Series>('series'), orderedRecords<Product>('products'), 'preview');
/** What stands on a brand's wall: the pictures on the tile of its first record that has one. */
const wallPictures = (items: (Series | Product)[]) => items.map(cardPictures).find(pictures => pictures.length > 0) ?? [];
const textsOf = (name: Text['page']) => records<Text>('texts').filter(({ page }) => page === name).sort((a, b) => a.order - b.order);

const heading = (page: Page) => page.getByRole('heading', { level: 1 });
const brandWall = (page: Page, name: string) => page.locator('main').getByRole('region', { name, exact: true });

for (const { address, title, h1, description } of [
  { address: 'brands/index.html', title: 'Brands | MITIN', h1: 'Brands', description: "Brands in MITIN's range: High Up, KitKat Japan, OTOKI, Paldo and Nongshim." },
  { address: 'about/index.html', title: 'About | MITIN', h1: 'About MITIN', description: SENTENCE },
  { address: 'privacy/index.html', title: 'Privacy | MITIN', h1: 'Privacy', description: 'What this site keeps, and what it does not.' },
  { address: '404.html', title: 'Page not found | MITIN', h1: 'This page is not here', description: undefined },
]) {
  test(`${title} has its title and one main heading`, async ({ page }) => {
    await page.goto(address);
    await expect(page).toHaveTitle(title);
    await expect(heading(page)).toHaveText(h1);
    await expect(heading(page)).toBeVisible();
    if (description) await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', description);
  });
}

test('no two pages of the preview have the same title, and each has a description', ({}, { project }) => {
  test.skip(project.name !== 'desktop', 'the files are the same for every window');
  const preview = fileURLToPath(new URL('../../dist/preview/', import.meta.url));
  const pages = readdirSync(preview, { recursive: true, encoding: 'utf8' }).filter(file => file.endsWith('.html'));
  expect(pages.length).toBeGreaterThan(30);
  const byTitle = Map.groupBy(pages, file => readFileSync(preview + file, 'utf8').match(/<title>([^<]+)<\/title>/)?.[1]);
  expect([...byTitle].filter(([title, files]) => !title || files.length > 1)).toEqual([]);
  expect(pages.filter(file => !/<meta name="description" content="[^"]+"/.test(readFileSync(preview + file, 'utf8')))).toEqual([]);
});

test('a shared link to any page shows its title, its description and the name of the site', ({}, { project }) => {
  test.skip(project.name !== 'desktop', 'the files are the same for every window');
  for (const build of ['preview', 'site']) {
    const folder = fileURLToPath(new URL(`../../dist/${build}/`, import.meta.url));
    for (const file of readdirSync(folder, { recursive: true, encoding: 'utf8' }).filter(file => file.endsWith('.html'))) {
      const html = readFileSync(folder + file, 'utf8');
      const content = (name: string) => [...html.matchAll(new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)">`, 'g'))].map(([, content]) => content);
      const title = html.match(/<title>([^<]*)<\/title>/)![1];
      expect({ file, title: content('og:title'), description: content('og:description'), site: content('og:site_name'), type: content('og:type'), card: content('twitter:card'), picture: content('og:image') })
        .toEqual({ file, title: [title], description: content('description'), site: ['MITIN'], type: ['website'], card: ['summary'], picture: [] });
      expect(content('description'), file).toHaveLength(1);
      // The preview has no address of its own. The public build has one only when it is made with SITE_URL.
      if (build === 'preview' || !process.env.SITE_URL) expect(content('og:url'), file).toEqual([]);
    }
  }
});

test('no description of a picture speaks of a lineup photo, a word of the workshop', ({}, { project }) => {
  test.skip(project.name !== 'desktop', 'the files are the same for every window');
  const preview = fileURLToPath(new URL('../../dist/preview/', import.meta.url));
  for (const file of readdirSync(preview, { recursive: true, encoding: 'utf8' }).filter(file => file.endsWith('.html'))) {
    // Also those a page hands its scripts.
    const spoken = [...readFileSync(preview + file, 'utf8').matchAll(/(?:\b(?:alt|aria-label)=|"alt":)"([^"]*)"/g)].map(([, words]) => words!);
    expect(spoken.filter(words => /lineup/i.test(words)), file).toEqual([]);
  }
});

test('on no page do two links that lead to different places have the same name', async ({ page }, { project }) => {
  test.skip(project.name !== 'desktop', 'the links are the same in every window');
  let links = 0;
  for (const build of ['preview', 'fixture', 'site']) {
    const folder = fileURLToPath(new URL(`../../dist/${build}/`, import.meta.url));
    const site = await serve(folder);
    try {
      for (const file of readdirSync(folder, { recursive: true, encoding: 'utf8' }).filter(file => file.endsWith('.html'))) {
        await page.goto(site.url + file);
        // Also links that are hidden now, such as those of the other series in Home's first screen.
        const named = await page.evaluate(() => [...document.querySelectorAll<HTMLAnchorElement>('a[href]')].map(link => {
          const words = link.cloneNode(true) as HTMLAnchorElement;
          for (const silent of words.querySelectorAll('[aria-hidden="true"]')) silent.remove();
          for (const picture of words.querySelectorAll('img')) picture.replaceWith(picture.alt);
          return { name: (link.ariaLabel ?? words.textContent).replace(/\s+/g, ' ').trim(), to: link.href.replace(/index\.html(?=#|$)/, '') };
        }));
        links += named.length;
        const alike = [...Map.groupBy(named, ({ name }) => name)].map(([name, all]) => ({ name, to: [...new Set(all.map(({ to }) => to))] }));
        expect(alike.filter(({ name, to }) => !name || to.length > 1), `${build}: ${file}`).toEqual([]);
      }
    } finally {
      site.stop();
    }
  }
  expect(links).toBeGreaterThan(500);
});

/** Each text in its order, whole, with "to confirm" where it waits. */
async function expectTexts(page: Page, texts: Text[]): Promise<void> {
  const shown = page.locator('main [data-text]');
  await expect(shown).toHaveCount(texts.length);
  for (const [i, { heading, body, status }] of texts.entries()) {
    await expect(shown.nth(i).getByText(body, { exact: true })).toBeVisible();
    await expect(shown.nth(i).getByRole('heading')).toHaveText(heading ? [heading] : []);
    await expect(shown.nth(i).getByText('to confirm', { exact: true })).toHaveCount(status === 'hold' ? 1 : 0);
  }
}

test('About has what MITIN does, larger and without a tag, then its three texts, the tagline and the address', async ({ page }) => {
  await page.goto('about/index.html');
  const texts = textsOf('about');
  expect(texts).toHaveLength(3);
  await expectTexts(page, texts);
  const main = page.locator('main');
  await expect(main.getByText('to confirm', { exact: true })).toHaveCount(texts.filter(({ status }) => status === 'hold').length);

  const size = (part: Locator) => part.evaluate(el => parseFloat(getComputedStyle(el).fontSize));
  const lead = main.getByText(SENTENCE, { exact: true });
  await expect(lead).toBeVisible();
  expect(await lead.evaluate(el => el.tagName)).toBe('P');
  expect(await size(lead)).toBeGreaterThan(1.3 * await size(main.getByText(texts[0]!.body, { exact: true })));

  const tagline = main.getByText(TITLE, { exact: true });
  await expect(tagline).toBeVisible();
  expect(await tagline.evaluate(el => el.tagName)).toBe('P');
  await expect(tagline).toHaveCSS('color', 'rgb(20, 19, 15)');
  expect(await size(tagline)).toBeGreaterThanOrEqual(56);

  await expect(main.getByText(EMAIL, { exact: true })).toBeVisible();
  // The preview has a page for the brands.
  await expect(main.getByRole('heading', { name: 'Brands' })).toHaveCount(0);
  // From top to bottom.
  const tops = await Promise.all([heading(page), lead, main.locator('[data-text]').first(), tagline, main.getByText(EMAIL, { exact: true })].map(async part => (await part.boundingBox())!.y));
  expect(tops).toEqual(tops.toSorted((a, b) => a - b));
});

test('Privacy has its four texts', async ({ page }) => {
  await page.goto('privacy/index.html');
  expect(textsOf('privacy')).toHaveLength(4);
  await expectTexts(page, textsOf('privacy'));
  await expect(page.locator('main img')).toHaveCount(0);
});

/** What the site keeps in the browser, and the words of the privacy texts that tell a visitor so. */
const KEPT = [
  { where: 'localStorage', key: /^mitin\.inquiry\.v1$/, words: 'Your inquiry list' },
  { where: 'sessionStorage', key: /^mitin\.catalog-view$/, words: 'your choice of catalog view' },
  // The page-change script writes it when a page is left or loaded again.
  { where: 'sessionStorage', key: /^astro:scroll-positions:\w+$/, words: 'how far you had scrolled on each page' },
];
test('the browser keeps nothing that the privacy texts do not tell', async ({ page, context }) => {
  await page.goto('products/index.html');
  await page.getByRole('button', { name: 'Buyer list', exact: true }).click();
  await page.locator('[data-add]:visible').first().click();
  await page.evaluate(() => scrollTo({ top: 400, behavior: 'instant' }));
  const footer = page.getByRole('navigation', { name: 'Footer' });
  for (const name of ['Wholesale', 'Contact', 'Privacy', 'Products']) {
    await footer.getByRole('link', { name, exact: true }).click();
    await expect(footer.getByRole('link', { name, exact: true })).toHaveAttribute('aria-current', 'page');
  }
  await page.reload();
  const kept = await page.evaluate(async () => [
    ...Object.keys(localStorage).map(key => ({ where: 'localStorage', key })),
    ...Object.keys(sessionStorage).map(key => ({ where: 'sessionStorage', key })),
    ...(await indexedDB.databases()).map(({ name }) => ({ where: 'indexedDB', key: name ?? '' })),
    ...(await caches.keys()).map(key => ({ where: 'caches', key })),
  ]);
  const told = textsOf('privacy').map(({ body }) => body).join(' ');
  const covers = (one: { where: string; key: string }) => KEPT.find(({ where, key, words }) => where === one.where && key.test(one.key) && told.includes(words));
  expect(kept.filter(one => !covers(one)), 'kept, and not told').toEqual([]);
  // The walk has made each of them, or this test would hold nothing.
  expect(new Set(kept.map(covers)).size).toBe(KEPT.length);
  expect(await context.cookies()).toEqual([]);
});

test('Brands has a wall for each brand, with its name, its count and a link to a group that is there', async ({ page }) => {
  await page.goto('brands/index.html');
  expect(ENTRIES).toHaveLength(5);
  await expect(page.locator('main').getByRole('heading', { level: 2 })).toHaveText(ENTRIES.map(({ brand }) => brand.name));
  const { clientWidth } = await page.evaluate(() => ({ clientWidth: document.documentElement.clientWidth }));
  for (const { brand, records, room, href } of ENTRIES) {
    const wall = brandWall(page, brand.name);
    await expect(wall).toHaveCSS('background-color', rgb(room));
    expect(await wall.evaluate(el => getComputedStyle(el).backgroundImage), 'the floor').toContain(rgb(wallOf(room)!.floor));
    expect((await wall.boundingBox())!.width, 'from edge to edge').toBe(clientWidth);
    await expect(wall.getByRole('heading', { level: 2 })).toHaveCSS('color', rgb(wallOf(room)!.deep));
    const series = records.filter(({ category }) => category === 'high-up').length;
    await expect(wall.getByText(countText(series, records.length - series), { exact: true })).toHaveCSS('color', 'rgb(20, 19, 15)');
    await expectTag(wall, [brand, ...records, ...wallPictures(records)]);

    const link = wall.getByRole('link');
    await expect(link).toHaveText(`See ${brand.name}`);
    const [address, group] = href.slice(1).split('#');
    await expect(link).toHaveAttribute('href', `${address}index.html${group ? `#${group}` : ''}`);
    const response = await page.request.get(await link.evaluate((a: HTMLAnchorElement) => a.href));
    expect(response.status()).toBe(200);
    if (group) expect(await response.text()).toMatch(new RegExp(`<section[^>]*\\sid="${group}"`));
  }
});

/** The pictures of a brand's wall, as the tile of its first record with a picture has them. */
function picturesOf({ records }: (typeof ENTRIES)[number]) {
  for (const record of records) {
    if (record.category === 'high-up') {
      const cans = tileCans(record, 'preview');
      if (cans.length) return { count: cans.length, packs: [] };
    } else {
      const picture = smallPicture(record, 'preview');
      if (picture) return { count: 1, packs: picture.kind === 'pack' ? [picture.file] : [] };
    }
  }
  throw new Error('no picture');
}

/** Whether the product of a wall covers any of the letters. `pack`: the file of a pack, which is smaller than its picture. */
async function covered(wall: Locator, pack?: string): Promise<boolean> {
  const title = wall.locator('.lettering');
  const { ink } = await lastLine(title);
  const edges = pack ? await packEdges(pack) : { left: 0, right: 1, top: 0 };
  return wall.evaluate((el, { ink, edges }) => {
    const range = document.createRange();
    range.selectNodeContents(el.querySelector('.lettering')!);
    const letters = range.getBoundingClientRect();
    return [...el.querySelectorAll('.cut, img:not(.cut img)')].some(product => {
      const { left, top, width, height } = product.getBoundingClientRect();
      return left + edges.left * width < letters.right && left + edges.right * width > letters.left && top + edges.top * height < ink;
    });
  }, { ink, edges });
}

/** What holds for the walls of Brands in the window as it is. */
async function checkBrandWalls(page: Page, when: string): Promise<void> {
  for (const entry of ENTRIES) {
    const said = `${entry.brand.name}, ${when}`;
    const wall = brandWall(page, entry.brand.name);
    const { count, packs } = picturesOf(entry);
    const found = await tile(wall, packs);
    expect(found.count, said).toBe(count);
    expect(found.least, said).toBeGreaterThanOrEqual(SHARE);
    expect(found.inside, said).toBe(true);
    expect(await covered(wall, packs[0]), `${said}: lettering covered`).toBe(false);
    const parts = await wall.evaluate(el => {
      const box = (part: Element) => { const { left, right, top, bottom } = part.getBoundingClientRect(); return { left, right, top, bottom }; };
      const words = (part: Element) => { const range = document.createRange(); range.selectNodeContents(part); return range.getBoundingClientRect(); };
      const size = parseFloat(getComputedStyle(el.querySelector('h2')!).fontSize);
      const letters = words(el.querySelector('h2')!);
      return { wall: box(el), size, letters: { left: letters.left, right: letters.right, top: letters.top, bottom: letters.bottom }, small: [...el.querySelectorAll('p, a')].map(box) };
    });
    expect(parts.size, said).toBeGreaterThanOrEqual(32);
    for (const part of [parts.letters, ...parts.small]) {
      expect(part.left, said).toBeGreaterThanOrEqual(parts.wall.left);
      expect(part.right, said).toBeLessThanOrEqual(parts.wall.right);
      expect(part.bottom, said).toBeLessThanOrEqual(parts.wall.bottom + .01);
    }
    // Two lines may touch, and the edge they share is not the same to the last digit in Firefox.
    for (const [i, a] of parts.small.entries()) for (const b of parts.small.slice(i + 1)) {
      expect(Math.min(a.right - b.left, b.right - a.left, a.bottom - b.top, b.bottom - a.top), `${said}: words apart`).toBeLessThanOrEqual(.001);
    }
  }
  expect(await sideways(page), when).toBe(0);
}

test('on Brands each product has at least 62% of the height of its wall, and is clear of the name', async ({ page }) => {
  await page.goto('brands/index.html');
  await page.evaluate(() => document.fonts.ready);
  await scrollThrough(page);
  await checkBrandWalls(page, 'this window');
  if (page.viewportSize()!.width !== 1440) return;
  expect(tooSoft(await sharpness(page.locator('main img')), .98, .98)).toEqual([]);
});

test('the same in more windows: narrow, low, high and very wide', async ({ page }, { project }) => {
  test.skip(project.name !== 'desktop', 'one browser window is resized');
  await page.goto('brands/index.html');
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [[320, 568], [375, 667], [430, 932], [600, 800], [700, 1100], [844, 390], [959, 1200], [960, 540], [960, 1300], [1180, 820], [1920, 1080], [2560, 1440]] as const) {
    await page.setViewportSize({ width, height });
    await checkBrandWalls(page, `${width} x ${height}`);
  }
});

test('on every opening wall the product does not overlap the lettering', async ({ page }) => {
  for (const address of ['about/index.html', 'wholesale/index.html', 'contact/index.html']) {
    await page.goto(address);
    await page.evaluate(() => document.fonts.ready);
    const wall = page.locator('main > .opening');
    await expect(wall.locator('.cut, img:not(.cut img)')).toHaveCount(1);
    expect(await covered(wall), address).toBe(false);
  }
});

test('About stands on the wall of the first hero series, with its first can', async ({ page }) => {
  const [hero] = heroSeries(orderedRecords<Series>('series'), 'preview');
  await page.goto('about/index.html');
  const wall = page.locator('main > .opening');
  await expect(wall).toHaveCSS('background-color', rgb(hero!.room!));
  await expect(wall.locator('img')).toHaveAttribute('alt', hero!.pictures.find(({ kind, design }) => kind === 'cutout' && design === 1)!.alt);
});

test('from Home by the menus to Brands, on to a group of the catalog, and to About and Privacy', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  const wide = page.viewportSize()!.width >= 960;
  const settled = () => expect(page.locator('html')).not.toHaveAttribute('data-astro-transition');
  const byMenu = async (name: string) => {
    if (!wide) await page.getByRole('button', { name: 'Menu' }).click();
    await page.locator(wide ? 'header .links' : '#menu nav').getByRole('link', { name, exact: true }).click();
  };
  await page.goto('index.html');
  await page.evaluate(() => { (window as any).testKept = true; });
  await byMenu('Brands');
  await expect(page).toHaveTitle('Brands | MITIN');
  await settled();
  await page.getByRole('link', { name: 'See Paldo' }).click();
  await expect(page).toHaveTitle('Ramen | MITIN');
  await expect(page.locator('#paldo').getByRole('heading', { level: 2 })).toBeInViewport();
  await settled();
  await byMenu('About');
  await expect(page).toHaveTitle('About | MITIN');
  await settled();
  await page.getByRole('navigation', { name: 'Footer' }).getByRole('link', { name: 'Privacy' }).click();
  await expect(page).toHaveTitle('Privacy | MITIN');
  expect(await page.evaluate(() => (window as any).testKept), 'no full page load happened').toBe(true);
  expect(errors).toEqual([]);
});

test('the Not found page says so, and leads to Home, the catalog and the address', async ({ page }) => {
  await page.goto('styleguide/index.html');
  await page.getByRole('link', { name: 'Not found page', exact: true }).click();
  await expect(page).toHaveTitle('Page not found | MITIN');
  const main = page.locator('main');
  await expect(main.getByText('The address may be old or mistyped.', { exact: true })).toBeVisible();
  await expect(main.getByText(EMAIL, { exact: true })).toBeVisible();
  await expect(main.getByRole('link', { name: 'Home', exact: true })).toHaveAttribute('href', 'index.html');
  await expect(main.getByRole('link', { name: 'The catalog', exact: true })).toHaveAttribute('href', 'products/index.html');
  await main.getByRole('link', { name: 'The catalog', exact: true }).click();
  await expect(page).toHaveTitle('The catalog | MITIN');
  await page.goBack();
  await expect(page).toHaveTitle('Page not found | MITIN');
  await main.getByRole('link', { name: 'Home', exact: true }).click();
  await expect(heading(page)).toHaveText(TITLE);
});

test('a host can serve the public Not found page at any address', async ({ page }, { project }) => {
  test.skip(!['desktop', 'phone'].includes(project.name), 'desktop and phone are enough');
  const folder = fileURLToPath(new URL('../../dist/site/', import.meta.url));
  const site = await serve(folder);
  try {
    const wrong = `${site.url}some/old/address/`;
    await page.route(wrong, route => route.fulfill({ status: 404, contentType: 'text/html; charset=utf-8', body: readFileSync(`${folder}404.html`, 'utf8') }));
    const missing: string[] = [];
    page.on('response', response => response.status() >= 400 && response.url() !== wrong && missing.push(response.url()));
    await page.goto(wrong, { waitUntil: 'networkidle' });
    await expect(heading(page)).toHaveText('This page is not here');
    await expect(page.locator('footer')).toHaveCSS('background-color', 'rgb(7, 85, 67)');
    expect(missing).toEqual([]);
    const main = page.locator('main');
    await expect(main.getByRole('link', { name: 'Home', exact: true })).toHaveAttribute('href', '/');
    await expect(main.getByRole('link', { name: 'The catalog', exact: true })).toHaveAttribute('href', '/products/');
    // Every address in it begins at the site's root, or is a part of the page, an email or another site's.
    const addresses = await page.locator('[href], [src]').evaluateAll(all => all.map(el => el.getAttribute('href') ?? el.getAttribute('src')!));
    expect(addresses.filter(address => !/^(\/|#|mailto:|data:|https:\/\/mitin\.faire\.com)/.test(address))).toEqual([]);
  } finally {
    site.stop();
  }
});
