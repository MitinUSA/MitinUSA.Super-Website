// The public build and the trial build as a web host serves them that reads the builds' own _redirects and
// _headers. The trial build is the one with a 3D can, the exhibit and series pages. The rules of the two files
// are in tests/unit/host-files.test.ts.
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect, type Page } from '@playwright/test';
import { robotsTxt, siteAddress, SHUT_OUT } from '../../tools/host-files.mjs';
import { serve } from '../../tools/local-server.mjs';
import { FIRST_FRAME, scrollThrough } from './pages.ts';

test.describe.configure({ timeout: 120_000 });

type Host = Awaited<ReturnType<typeof serve>>;
const folderOf = (name: string) => fileURLToPath(new URL(`../../dist/${name}/`, import.meta.url));
/** The address of every page of a build. */
const addressesOf = (name: string) => readdirSync(folderOf(name), { recursive: true, encoding: 'utf8' })
  .map(file => file.split(path.sep).join('/')).filter(file => file.endsWith('index.html')).map(file => `/${file.slice(0, -'index.html'.length)}`).sort();

const SERIES = '/products/sparkling-water/hangyodon/';
const OLD = ['/ramen', '/team-4', '/2nd-gallery', '/3rd-gallery', '/sparkling-water', '/bts-coffee'];
const TARGETS = ['/', '/products/ramen/', '/products/kitkat/', '/products/sparkling-water/', '/products/sparkling-water/', '/products/'];
/** How they answer in this build: with their page, for good, or with the catalog, for now, while the page is not built. */
const answersOf = (name: string) => TARGETS.map((target, i) =>
  addressesOf(name).includes(target) ? [OLD[i] === '/bts-coffee' ? 302 : 301, target] as const : [302, '/products/'] as const);
const BUILDS = [
  // What else the public build has changes with what the owner confirms.
  { name: 'site', title: 'the public build', pages: ['/', '/contact/', '/products/', '/wholesale/'] },
  {
    name: 'fixture', title: 'the trial build',
    pages: ['/', '/about/', '/brands/', '/products/', '/products/kitkat/', '/products/ramen/', '/products/sparkling-water/', SERIES, '/wholesale/'],
  },
];

/** What the page's policy refuses, and every other error. */
async function watch(page: Page): Promise<string[]> {
  const problems: string[] = [];
  page.on('console', message => {
    if (message.type() === 'error' || /content.security.policy/i.test(message.text())) problems.push(message.text());
  });
  page.on('pageerror', error => problems.push(error.message));
  await page.addInitScript(() => document.addEventListener('securitypolicyviolation', event => {
    console.error(`Content Security Policy: ${event.effectiveDirective} refuses ${event.blockedURI}`);
  }));
  return problems;
}

/** The stage's own turn button works once the 3D can stands on it. */
async function turnTheCan(page: Page): Promise<void> {
  const stage = page.locator('[data-stage]').first();
  const right = stage.getByRole('button', { name: 'Turn right' });
  await expect(right).toBeEnabled({ timeout: FIRST_FRAME });
  await expect(stage.locator('canvas[role="img"]')).toBeVisible({ timeout: FIRST_FRAME });
  const before = Number(await stage.getAttribute('data-yaw'));
  await right.click();
  await expect(stage).toHaveAttribute('data-yaw', String(before + 10));
}

for (const { name, title, pages } of BUILDS) {
  test.describe(title, () => {
    let host: Host;
    test.beforeAll(async () => { host = await serve(folderOf(name), '/', { hostFiles: true }); });
    test.afterAll(() => host.stop());
    test.beforeEach(({}, { project }) => test.skip(!['desktop', 'phone'].includes(project.name), 'desktop and phone are enough'));
    const at = (address: string) => new URL(address, host.url).href;

    test('no page does anything its headers refuse', async ({ page }) => {
      const problems = await watch(page);
      const built = addressesOf(name);
      for (const one of pages) expect(built).toContain(one);
      for (const address of built) {
        const response = await page.goto(at(address));
        // The page is there. A pointer that rests on a link makes the site fetch that page ahead, and the browser then only
        // asks whether its copy is still right: 304 says yes. The others report that as 200, Firefox as it is. The server
        // never says it of the Not found page.
        expect([200, 304], address).toContain(response!.status());
        expect(await response!.headerValue('content-security-policy'), address).toContain("script-src 'self' 'sha256-");
        expect(await response!.headerValue('cross-origin-opener-policy'), address).toBe('same-origin');
        await scrollThrough(page);
        await page.waitForLoadState('networkidle');
        expect(problems, address).toEqual([]);
      }
    });

    test('nor does going from page to page', async ({ page }) => {
      const problems = await watch(page);
      await page.goto(at('/'));
      await page.evaluate(() => { (window as any).testKept = true; });
      const footer = page.getByRole('navigation', { name: 'Footer' });
      for (const [link, heading] of [['Products', 'The catalog'], ['Wholesale', 'Wholesale'], ['Contact', 'Contact']] as const) {
        await footer.getByRole('link', { name: link, exact: true }).click();
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
        await expect(page.locator('html')).not.toHaveAttribute('data-astro-transition');
      }
      await page.goBack();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Wholesale');
      // The page's own script runs: it says what came of the click.
      await page.getByLabel('Message').fill('Hello');
      await page.getByRole('button', { name: 'Copy the text' }).click();
      await expect(page.locator('[data-said]')).not.toBeEmpty();
      expect(await page.evaluate(() => (window as any).testKept), 'no full page load happened').toBe(true);
      expect(problems).toEqual([]);
    });

    test("a script that is not the page's own does not run, and the test would see it", async ({ page }) => {
      const problems = await watch(page);
      await page.goto(at('/'));
      await page.evaluate(() => {
        const script = document.createElement('script');
        script.textContent = 'window.testForeign = true';
        document.body.append(script);
      });
      expect(await page.evaluate(() => (window as any).testForeign)).toBeUndefined();
      await expect.poll(() => problems.join('\n')).toMatch(/script-src/);
    });

    test('a picture that is no file of the site is not loaded', async ({ page }) => {
      const problems = await watch(page);
      await page.goto(at('/'));
      const loaded = await page.evaluate(async () => {
        const canvas = document.createElement('canvas');
        const blob = await new Promise<Blob>(done => canvas.toBlob(blob => done(blob!)));
        return Promise.all([canvas.toDataURL(), URL.createObjectURL(blob), document.images[0]!.src].map(src => {
          const image = new Image();
          image.src = src;
          return image.decode().then(() => true, () => false);
        }));
      });
      expect(loaded).toEqual([false, false, true]);
      await expect.poll(() => problems.join('\n')).toMatch(/img-src refuses data/);
      expect(problems.join('\n')).toMatch(/img-src refuses blob/);
    });

    test('each old address answers with its code and target, with and without a closing slash', async ({ page }, { project }) => {
      test.skip(project.name !== 'desktop', 'no window matters here');
      const answers = answersOf(name);
      for (const [i, old] of OLD.entries()) for (const address of [old, `${old}/`, `${old}?from=search`, `${old}/?from=search`]) {
        const response = await page.request.get(at(address), { maxRedirects: 0 });
        expect([response.status(), response.headers().location], address).toEqual(answers[i]);
      }
      for (const target of new Set(answers.map(([, target]) => target))) expect((await page.request.get(at(target))).status(), target).toBe(200);
    });

    test(name === 'site' ? 'robots.txt lets every search engine in' : 'robots.txt shuts every search engine out', async ({ page }, { project }) => {
      test.skip(project.name !== 'desktop', 'no window matters here');
      const site = siteAddress(process.env.SITE_URL);   // the builds were made with the same
      const response = await page.request.get(at('/robots.txt'));
      expect([response.status(), await response.text()]).toEqual([200, name === 'site' ? robotsTxt(site) : SHUT_OUT]);
      if (name === 'site') {
        if (!site) expect(await response.text()).not.toContain('Sitemap');
        expect((await page.request.get(at('/DO-NOT-UPLOAD.txt'))).status()).toBe(404);
      }
    });

    test('an address that does not exist gets the Not found page with status 404', async ({ page }) => {
      const problems = await watch(page);
      const missing: string[] = [];
      page.on('response', response => response.status() >= 400 && missing.push(response.url()));
      const addresses = ['/some/old/address/', '/nothing'];
      for (const address of addresses) {
        const response = await page.goto(at(address), { waitUntil: 'networkidle' });
        expect(response!.status(), address).toBe(404);
        expect(await response!.headerValue('content-security-policy')).toContain('default-src');
        await expect(page).toHaveTitle('Page not found | MITIN');
        await expect(page.locator('footer')).toHaveCSS('background-color', 'rgb(7, 85, 67)');
      }
      // Nothing is missing but the two addresses themselves. Asked of the answers, because what the console says of them
      // differs: Chromium writes a line for each, WebKit for one, Firefox none. It may say no more than that.
      expect(missing).toEqual(addresses.map(at));
      expect(problems.filter(text => !/status of 404/.test(text))).toEqual([]);
      expect(problems.length).toBeLessThanOrEqual(addresses.length);
    });

    test('the Not found page marks nothing in the menus, also below a page that is there and after a page change', async ({ page, browser }) => {
      const marked = (page: Page) => page.locator(':is(header, #menu, footer) [aria-current]');
      const plain = await browser.newPage({ javaScriptEnabled: false });
      for (const address of ['/products/nothing-here/', '/products/nothing-here', '/wholesale/nothing/here/', '/nothing-here/', '/404.html']) for (const one of [page, plain]) {
        await one.goto(at(address), { waitUntil: 'networkidle' });
        await expect(one.locator('h1'), address).toHaveText('This page is not here');
        await expect(marked(one), `${address}, ${one === plain ? 'without' : 'with'} scripts`).toHaveCount(0);
      }
      await plain.close();

      await page.goto(at('/products/'));
      await expect(marked(page)).toHaveText(['Products', 'Products', 'Products']);
      await page.evaluate(() => {
        (window as any).testKept = true;
        document.querySelector('main')!.insertAdjacentHTML('beforeend', '<a href="/products/nothing-here/">A wrong link</a>');
      });
      await page.getByRole('link', { name: 'A wrong link' }).click();
      await expect(page).toHaveTitle('Page not found | MITIN');
      await expect(marked(page)).toHaveCount(0);
      await page.locator('main').getByRole('link', { name: 'The catalog' }).click();
      await expect(page).toHaveTitle('The catalog | MITIN');
      await expect(marked(page)).toHaveText(['Products', 'Products', 'Products']);
      expect(await page.evaluate(() => (window as any).testKept), 'no full page load happened').toBe(true);
    });

    if (name !== 'fixture') return;

    test('the 3D can turns on a series page', async ({ page }) => {
      const problems = await watch(page);
      await page.goto(at(SERIES));
      await turnTheCan(page);
      expect(problems).toEqual([]);
    });

    test('the scroll scene runs on Home, with its 3D can', async ({ page }) => {
      const problems = await watch(page);
      await page.goto(at('/'));
      await turnTheCan(page);
      // The scene is there once it has written its first number.
      await expect(page.locator('.hero')).toHaveAttribute('style', /--t/, { timeout: FIRST_FRAME });
      await page.locator('[data-home]').evaluate((room: HTMLElement) =>
        scrollTo({ top: room.offsetHeight - room.querySelector<HTMLElement>('[data-pin]')!.offsetHeight, behavior: 'instant' }));
      await expect(page.locator('[data-exhibit] [data-caption]:visible').last()).toHaveCSS('opacity', '1');
      expect(problems).toEqual([]);
    });
  });
}
