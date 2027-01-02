// Sending an inquiry or a message by email: the form on Wholesale and Contact, and the list on Wholesale. The
// tests read where "Open in my email app" leads and never follow it.
import { test, expect, type Page } from '@playwright/test';
import { heroSeries, type Product, type Series } from '../../src/lib/catalog.ts';
import { LONGEST, PASTE_HERE } from '../../src/lib/inquiry-mail.ts';
import { OWN_CLIPBOARD, allowCopying, clipboard } from './browser.ts';
import { orderedRecords, scrollThrough, sideways } from './pages.ts';

test.use(OWN_CLIPBOARD);

const WHOLESALE = 'wholesale/index.html', CONTACT = 'contact/index.html';
const KEY = 'mitin.inquiry.v1';
const EMAIL = 'customerservice@mitinusa.com';
const COPIED = `Copied. Paste it into an email to ${EMAIL}.`;
const REFUSED = 'This browser did not allow copying. The text is shown below, so you can copy it yourself.';
const LONG_LIST = 'Your list is too long for some email apps to take over. The text was copied: paste it into the email that opens.';
const LONG_MESSAGE = 'Your message is too long for some email apps to take over. The text was copied: paste it into the email that opens.';
const NOTE = 'This opens your own email app with everything filled in. Nothing is sent from this page.';
const TWO = ['hangyodon', 'ramen-04'];
const EVERYTHING = [...orderedRecords<Series>('series'), ...orderedRecords<Product>('products')].map(({ id }) => id);
const KOKOMEN = orderedRecords<Product>('products').find(({ id }) => id === 'ramen-04')!.name;
const LIST = `Inquiry list (2):\n- Hangyodon, Sparkling water series\n- ${KOKOMEN}, Ramen`;

const form = (page: Page) => page.locator('main form');
const field = (page: Page, name: string) => form(page).getByLabel(name, { exact: true });
const openLink = (page: Page) => form(page).getByRole('link', { name: 'Open in my email app', exact: true });
const copyButton = (page: Page) => form(page).getByRole('button', { name: 'Copy the text', exact: true });
const status = (page: Page) => form(page).getByRole('status');
const box = (page: Page) => form(page).locator('textarea[readonly]');
const list = (page: Page) => page.locator('main section').filter({ has: page.getByRole('heading', { level: 2, name: 'Your inquiry list', exact: true }) });
const lines = (page: Page) => list(page).getByRole('listitem');
const nothing = (page: Page) => list(page).getByText('Nothing collected yet.', { exact: true });
const count = (page: Page) => page.locator('header [data-inquiry-count]');
const drawer = (page: Page) => page.getByRole('dialog', { name: 'Inquiry list' });
const openDrawer = (page: Page) => page.locator('header [data-open-list]').click();

/** What the email app is handed. */
async function mail(page: Page) {
  const href = (await openLink(page).getAttribute('href'))!;
  const [, subject, body] = href.match(/^mailto:customerservice@mitinusa\.com\?subject=([^&?#]*)(?:&body=([^&?#]*))?$/)!;
  return { subject: decodeURIComponent(subject!), body: decodeURIComponent(body ?? '').replaceAll('\r\n', '\n') };
}
const expectMail = (page: Page, subject: string, body: string) => expect.poll(() => mail(page)).toEqual({ subject, body });

/** Opens a page with this on the list. A list changed on the page is not put back by a reload. */
async function open(page: Page, address: string, items: string[] = []): Promise<void> {
  await page.addInitScript(([key, items]) => {
    if (localStorage.getItem(key) === null) localStorage.setItem(key, JSON.stringify({ v: 1, items }));
  }, [KEY, items] as const);
  await page.goto(address);
  await expect(count(page)).toHaveText(String(items.length));
}

/** Notes each time the browser is about to hand an address to the email app, and keeps it from doing so. */
async function watchEmailApp(page: Page): Promise<() => Promise<string[]>> {
  await page.evaluate(() => {
    const opened: string[] = [];
    Object.assign(window, { testOpened: opened });
    const note = (event: MouseEvent) => {
      const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="mailto:"]');
      if (link && !event.defaultPrevented) opened.push(link.href);
      if (link) event.preventDefault();
    };
    document.addEventListener('click', note);
    // The middle button, which would open it in a tab of its own.
    document.addEventListener('auxclick', event => { if (event.button === 1) note(event); });
  });
  return () => page.evaluate(() => (window as any).testOpened);
}

let errors: string[];
test.beforeEach(({ page }) => {
  errors = [];
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', e => errors.push(e.message));
});
test.afterEach(() => expect(errors).toEqual([]));

test('Wholesale has its parts in order, in words and links', async ({ page }) => {
  await open(page, WHOLESALE);
  await expect(page).toHaveTitle('Wholesale | MITIN');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', 'Two ways to order from MITIN: on Faire, or by sending an inquiry list by email.');
  const main = page.locator('main');
  await expect(main.getByRole('heading')).toHaveText(['Wholesale', 'Two ways to order', 'On Faire', 'By inquiry', 'Your inquiry list', 'Send your inquiry', 'Write to us']);
  await expect(main.getByRole('heading', { level: 3 })).toHaveText(['On Faire', 'By inquiry']);
  await expect(main.getByText("MITIN's wholesale page on Faire.", { exact: true })).toBeVisible();
  await expect(main.getByText('Collect what interests you in the catalog, then send the list by email.', { exact: true })).toBeVisible();
  const faire = main.getByRole('link', { name: 'MITIN on Faire', exact: true });
  await expect(faire).toHaveAttribute('href', 'https://mitin.faire.com');
  await expect(faire).toHaveAttribute('rel', 'noopener');
  await expect(page.locator('#send')).toHaveText('Send your inquiry');
  await expect(main.getByText(EMAIL, { exact: true }).filter({ visible: true })).toHaveCount(1);
});

test('Contact has its parts in order, in words and links', async ({ page }) => {
  await open(page, CONTACT);
  await expect(page).toHaveTitle('Contact | MITIN');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', `Write to MITIN at ${EMAIL}.`);
  const main = page.locator('main');
  await expect(main.getByRole('heading')).toHaveText(['Contact', 'Write to us', 'Send a message', 'Wholesale ordering']);
  await expect(main.getByText(EMAIL, { exact: true }).filter({ visible: true })).toHaveCount(1);
  await expect(main.getByRole('link', { name: 'MITIN on Faire', exact: true })).toHaveAttribute('href', 'https://mitin.faire.com');
  await expect(main.getByText('To send an inquiry list, go to Wholesale.', { exact: true })).toBeVisible();
  await main.getByRole('link', { name: 'Wholesale', exact: true }).click();
  await expect(page).toHaveTitle('Wholesale | MITIN');
});

test('the form has three fields with labels, none required, and the note directly above the two buttons', async ({ page }) => {
  for (const address of [WHOLESALE, CONTACT]) {
    await open(page, address);
    await expect(form(page).locator('label:visible')).toHaveText(['Your name', 'Business name', 'Message']);
    await expect(field(page, 'Your name')).toHaveAttribute('autocomplete', 'name');
    await expect(field(page, 'Business name')).toHaveAttribute('autocomplete', 'organization');
    await expect(form(page).locator(':required')).toHaveCount(0);
    await expect(box(page)).toBeHidden();
    await expect(copyButton(page)).toBeEnabled();

    const [message, note, link, copy] = await Promise.all([field(page, 'Message'), form(page).getByText(NOTE, { exact: true }), openLink(page), copyButton(page)].map(async part => (await part.boundingBox())!));
    expect(note!.y).toBeGreaterThan(message!.y + message!.height);
    expect(link!.y).toBeGreaterThanOrEqual(note!.y + note!.height);
    expect(link!.y - note!.y - note!.height, 'nothing stands between them').toBeLessThan(40);
    expect(copy!.y).toBeGreaterThanOrEqual(link!.y - 1);
    await expect(openLink(page)).toHaveCSS('background-color', 'rgb(20, 19, 15)');
    await expect(openLink(page)).toHaveCSS('color', 'rgb(255, 255, 255)');
  }
});

test('with two items the email holds both, and follows what is typed and what is removed', async ({ page }) => {
  await open(page, WHOLESALE, TWO);
  await expect(lines(page)).toHaveCount(2);
  await expect(lines(page).first()).toContainText('Hangyodon');
  await expect(lines(page).first()).toContainText('Sparkling water series');
  await expect(lines(page).last()).toContainText(KOKOMEN);
  await expect(nothing(page)).toBeHidden();
  await expectMail(page, 'Wholesale inquiry', LIST);

  await field(page, 'Your name').fill('Ada Lee');
  await field(page, 'Business name').fill('Corner Market');
  await field(page, 'Message').fill('Please send your case prices.');
  await expectMail(page, 'Wholesale inquiry', `${LIST}\n\nName: Ada Lee\nBusiness: Corner Market\n\nPlease send your case prices.`);

  await list(page).getByRole('button', { name: 'Remove Hangyodon' }).click();
  await expect(lines(page)).toHaveCount(1);
  await expect(count(page)).toHaveText('1');
  await expect(list(page).getByRole('button', { name: `Remove ${KOKOMEN}` })).toBeFocused();
  await expectMail(page, 'Wholesale inquiry', `Inquiry list (1):\n- ${KOKOMEN}, Ramen\n\nName: Ada Lee\nBusiness: Corner Market\n\nPlease send your case prices.`);

  await list(page).getByRole('button', { name: `Remove ${KOKOMEN}` }).click();
  await expect(lines(page)).toHaveCount(0);
  await expect(count(page)).toHaveText('0');
  await expect(nothing(page)).toBeVisible();
  await expect(list(page).getByRole('link', { name: 'Browse the catalog' })).toBeFocused();
  await expectMail(page, 'Wholesale inquiry', 'Name: Ada Lee\nBusiness: Corner Market\n\nPlease send your case prices.');
});

test('with an empty list the page says so, leads to the catalog, and still lets the visitor write', async ({ page }) => {
  await open(page, WHOLESALE);
  await expect(nothing(page)).toBeVisible();
  await expectMail(page, 'Wholesale inquiry', '');
  await expect(openLink(page)).toHaveAttribute('href', `mailto:${EMAIL}?subject=Wholesale%20inquiry`);
  await field(page, 'Your name').fill('Ada Lee');
  await field(page, 'Message').fill('Hello');
  await expectMail(page, 'Wholesale inquiry', 'Name: Ada Lee\n\nHello');
  await list(page).getByRole('link', { name: 'Browse the catalog' }).click();
  await expect(page).toHaveTitle('The catalog | MITIN');
});

test('the email carries every character unchanged', async ({ page }) => {
  await open(page, WHOLESALE);
  const message = 'Tea & snacks? 100% #1 <b>bold</b> = +1\nSecond line 🍜';
  await field(page, 'Your name').fill('A & B');
  await field(page, 'Business name').fill('50% <Market>?');
  await field(page, 'Message').fill(message);
  await expectMail(page, 'Wholesale inquiry', `Name: A & B\nBusiness: 50% <Market>?\n\n${message}`);
});

test('the list on the page and the one in the drawer stay in step', async ({ page }) => {
  await open(page, WHOLESALE, TWO);
  const words = (where: ReturnType<typeof lines>) => where.evaluateAll(all => all.map(line => line.innerHTML));
  await openDrawer(page);
  await expect(drawer(page).getByRole('listitem')).toHaveCount(2);
  expect(await words(drawer(page).getByRole('listitem'))).toEqual(await words(page.locator('main [data-lines] > li')));
  await drawer(page).getByRole('button', { name: 'Remove Hangyodon' }).click();
  await expect(drawer(page).getByRole('button', { name: `Remove ${KOKOMEN}` })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(lines(page)).toHaveCount(1);
  await expectMail(page, 'Wholesale inquiry', `Inquiry list (1):\n- ${KOKOMEN}, Ramen`);

  await list(page).getByRole('button', { name: `Remove ${KOKOMEN}` }).click();
  await openDrawer(page);
  await expect(drawer(page).getByRole('listitem')).toHaveCount(0);
  await expect(drawer(page).getByText('Nothing collected yet.', { exact: true })).toBeVisible();
});

test('a change in another tab reaches the list on the page and the email', async ({ page, context }) => {
  await open(page, WHOLESALE, TWO);
  const other = await context.newPage();
  await other.goto(WHOLESALE);
  await list(other).getByRole('button', { name: 'Remove Hangyodon' }).click();
  await expect(lines(page)).toHaveCount(1);
  await expectMail(page, 'Wholesale inquiry', `Inquiry list (1):\n- ${KOKOMEN}, Ramen`);
});

test('"Copy the text" copies what the email would hold, and says so', async ({ page }) => {
  await allowCopying(page);
  await open(page, WHOLESALE, TWO);
  await expect(status(page)).toHaveText('');
  await field(page, 'Message').fill('First line\nSecond line');
  await copyButton(page).click();
  await expect(status(page)).toHaveText(COPIED);
  expect(await clipboard(page)).toBe(`${LIST}\n\nFirst line\nSecond line`);
  expect(await clipboard(page)).toBe((await mail(page)).body);
  await expect(box(page)).toBeHidden();
});

test('with nothing to copy, the button claims nothing, leaves the clipboard alone and leads to the message', async ({ page }) => {
  await allowCopying(page);
  await open(page, WHOLESALE);
  await page.evaluate(() => navigator.clipboard.writeText('before'));
  await copyButton(page).click();
  await expect(field(page, 'Message')).toBeFocused();
  await expect(status(page)).toHaveText('');
  expect(await clipboard(page)).toBe('before');
});

const refusals = [
  { name: 'refuses', script: () => { navigator.clipboard.writeText = () => Promise.reject(new Error('refused')); } },
  { name: 'has no clipboard', script: () => { Object.defineProperty(navigator, 'clipboard', { value: undefined }); } },
];
for (const { name, script } of refusals) {
  test(`when the browser ${name}, the text is there to copy by hand`, async ({ page }) => {
    await page.addInitScript(script);
    await open(page, WHOLESALE, TWO);
    await field(page, 'Your name').fill('Ada Lee');
    await copyButton(page).click();
    await expect(status(page)).toHaveText(REFUSED);
    await expect(box(page)).toBeVisible();
    await expect(box(page)).toHaveValue(`${LIST}\n\nName: Ada Lee`);
    await expect(box(page)).toHaveAccessibleName(REFUSED);
    await expect(box(page)).toBeFocused();
    expect(await box(page).evaluate((el: HTMLTextAreaElement) => el.value.slice(el.selectionStart, el.selectionEnd))).toBe(`${LIST}\n\nName: Ada Lee`);
    // What it shows is never behind what is typed.
    await field(page, 'Your name').fill('Bo');
    await expect(box(page)).toHaveValue(`${LIST}\n\nName: Bo`);
  });

  test(`with a long list and a browser that ${name}, the email app is not opened`, async ({ page }) => {
    await page.addInitScript(script);
    await open(page, WHOLESALE, EVERYTHING);
    const opened = await watchEmailApp(page);
    await openLink(page).click();
    await expect(status(page)).toHaveText(REFUSED);
    await expect(box(page)).toBeFocused();
    await expect(box(page)).toHaveValue(/^Inquiry list \(42\):\n(- .+\n?){42}$/);
    expect(await opened()).toEqual([]);
  });

  test(`with a long message and a browser that ${name}, neither button of the mouse opens the email app`, async ({ page }) => {
    await page.addInitScript(script);
    await open(page, CONTACT);
    await field(page, 'Message').fill('x'.repeat(LONGEST));
    const opened = await watchEmailApp(page);
    for (const button of ['left', 'middle'] as const) {
      await openLink(page).click({ button });
      await expect(box(page)).toBeFocused();
      await expect(status(page)).toHaveText(REFUSED);
    }
    expect(await opened()).toEqual([]);
  });
}

test('a list too long for a link is copied whole, and a short email opens', async ({ page }) => {
  await allowCopying(page);
  await open(page, WHOLESALE, EVERYTHING);
  expect(EVERYTHING).toHaveLength(42);
  await expect(lines(page)).toHaveCount(42);
  // The records alone are too long: nothing is typed.
  await expectMail(page, 'Wholesale inquiry', PASTE_HERE);
  const opened = await watchEmailApp(page);
  await openLink(page).click();
  await expect(status(page)).toHaveText(LONG_LIST);
  expect(await opened()).toEqual([await openLink(page).getAttribute('href')]);
  const names = await lines(page).locator('[data-name]').allTextContents();
  const kinds = await lines(page).locator('[data-kind]').allTextContents();
  const all = `Inquiry list (42):\n${names.map((name, i) => `- ${name}, ${kinds[i]}`).join('\n')}`;
  expect(await clipboard(page)).toBe(all);

  await field(page, 'Message').fill('Hello');
  await openLink(page).click();
  await expect.poll(() => clipboard(page)).toBe(`${all}\n\nHello`);
  await expect(status(page)).toHaveText(LONG_LIST);

  // One status at a time: the next press replaces it.
  await copyButton(page).click();
  await expect(status(page)).toHaveText(COPIED);
});

for (const { name, address, subject } of [
  { name: 'on Contact, whatever is on the list', address: CONTACT, subject: 'Message to MITIN' },
  { name: 'on Wholesale with nothing collected', address: WHOLESALE, subject: 'Wholesale inquiry' },
]) {
  test(`a long message without a list is called a message: ${name}`, async ({ page }) => {
    await allowCopying(page);
    await open(page, address, address === CONTACT ? TWO : []);
    const message = `${'Do you deliver to Canada? '.repeat(70)}End.`;
    await field(page, 'Message').fill(message);
    await expectMail(page, subject, PASTE_HERE);
    const opened = await watchEmailApp(page);
    await openLink(page).click();
    await expect(status(page)).toHaveText(LONG_MESSAGE);
    expect(await opened()).toEqual([await openLink(page).getAttribute('href')]);
    expect(await clipboard(page)).toBe(message);
  });
}

test('a long message with a short list is called a list', async ({ page }) => {
  await allowCopying(page);
  await open(page, WHOLESALE, TWO);
  await field(page, 'Message').fill('x'.repeat(LONGEST));
  // Firefox would follow the link to an email service on the web.
  await watchEmailApp(page);
  await openLink(page).click();
  await expect(status(page)).toHaveText(LONG_LIST);
  expect(await clipboard(page)).toBe(`${LIST}\n\n${'x'.repeat(LONGEST)}`);
});

test('a middle click copies a long text first too, and the right button does nothing', async ({ page }) => {
  await allowCopying(page);
  await open(page, CONTACT);
  await page.evaluate(() => navigator.clipboard.writeText('before'));
  const opened = await watchEmailApp(page);
  await field(page, 'Message').fill('x'.repeat(LONGEST));
  await openLink(page).click({ button: 'right' });
  await expect(status(page)).toHaveText('');
  expect(await clipboard(page)).toBe('before');
  await openLink(page).click({ button: 'middle' });
  await expect(status(page)).toHaveText(LONG_MESSAGE);
  expect(await clipboard(page)).toBe('x'.repeat(LONGEST));
  const href = await openLink(page).getAttribute('href');
  expect(await opened()).toEqual([href]);
  // One that fits goes to the email app as it is.
  await field(page, 'Message').fill('Hello');
  await openLink(page).click({ button: 'middle' });
  expect(await opened()).toEqual([href, await openLink(page).getAttribute('href')]);
  await expect(status(page)).toHaveText('');
});

test('a text that fits goes to the email app at once, and nothing is copied', async ({ page }) => {
  await allowCopying(page);
  await open(page, WHOLESALE, TWO);
  await page.evaluate(() => navigator.clipboard.writeText('before'));
  const opened = await watchEmailApp(page);
  await copyButton(page).click();
  await expect(status(page)).toHaveText(COPIED);
  await page.evaluate(() => navigator.clipboard.writeText('before'));
  await openLink(page).click();
  expect(await opened()).toEqual([await openLink(page).getAttribute('href')]);
  await expect(status(page)).toHaveText('');
  expect(await clipboard(page)).toBe('before');
});

test('nothing leaves the page when a button is pressed, and nothing typed is kept', async ({ page }) => {
  await allowCopying(page);
  for (const address of [WHOLESALE, CONTACT]) {
    await open(page, address, TWO);
    // Every picture further down has come before the watch begins. WebKit fetches them only when they are near.
    await scrollThrough(page);
    await page.waitForLoadState('networkidle');
    await watchEmailApp(page);
    const requests: string[] = [];
    page.on('request', request => requests.push(request.url()));
    const before = page.url();
    await field(page, 'Your name').fill('Zebulon');
    await field(page, 'Business name').fill('Zebulon Market');
    await field(page, 'Message').fill('Zebulon writes');
    await field(page, 'Business name').press('Enter');
    await openLink(page).click();
    await copyButton(page).click();
    await expect(status(page)).toHaveText(COPIED);
    await page.waitForTimeout(300);
    expect(requests).toEqual([]);
    expect(page.url()).toBe(before);
    expect(await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }, history.state, document.cookie]))).not.toContain('Zebulon');
    page.removeAllListeners('request');
  }
});

test('the fields are empty again after a page change', async ({ page }) => {
  await open(page, WHOLESALE, TWO);
  await field(page, 'Your name').fill('Ada Lee');
  await field(page, 'Message').fill('Hello');
  const footer = page.getByRole('navigation', { name: 'Footer' });
  await footer.getByRole('link', { name: 'Contact' }).click();
  await expect(page).toHaveTitle('Contact | MITIN');
  await expect(field(page, 'Your name')).toHaveValue('');
  await expectMail(page, 'Message to MITIN', '');
  await footer.getByRole('link', { name: 'Wholesale' }).click();
  await expect(page).toHaveTitle('Wholesale | MITIN');
  await expect(field(page, 'Your name')).toHaveValue('');
  await expect(field(page, 'Message')).toHaveValue('');
  await expectMail(page, 'Wholesale inquiry', LIST);
});

test('on Contact the email is a message, and no list is in it', async ({ page }) => {
  await open(page, CONTACT, TWO);
  await expectMail(page, 'Message to MITIN', '');
  await field(page, 'Your name').fill('Ada Lee');
  await field(page, 'Message').fill('Hello');
  await expectMail(page, 'Message to MITIN', 'Name: Ada Lee\n\nHello');
  await expect(page.locator('main [data-page-list]')).toHaveCount(0);
});

test('"Send this list" brings the form below the bar, however long the list above it', async ({ page }) => {
  /**
   * How far from its 16 px below the bar the form's heading is. A browser scrolls to a whole pixel, and the heading
   * stands at a fraction of one: Chromium and WebKit take the nearest (.47 px off), Firefox at times the one before
   * (.8 px off). So less than one pixel, and never a whole one.
   */
  const off = async () => Math.abs(16 - await page.evaluate(() => document.querySelector('#send')!.getBoundingClientRect().top - document.querySelector('.bar')!.getBoundingClientRect().bottom));
  for (const from of ['products/index.html', WHOLESALE]) {
    await open(page, from, EVERYTHING);
    await openDrawer(page);
    await drawer(page).getByRole('link', { name: 'Send this list' }).click();
    await expect(page).toHaveURL(/wholesale\/index\.html#send$/);
    await expect(drawer(page)).toBeHidden();
    await expect(lines(page)).toHaveCount(42);
    await expect.poll(off).toBeLessThan(1);
  }
  // And by the address alone.
  await page.goto('index.html');
  await page.goto(`${WHOLESALE}#send`);
  await expect(lines(page)).toHaveCount(42);
  await expect.poll(off).toBeLessThan(1);
});

test('the address is on one line and nothing is wider than the window, from 320 px', async ({ page }, { project }) => {
  test.skip(project.name !== 'desktop', 'one browser window is resized');
  for (const address of [WHOLESALE, CONTACT]) {
    await open(page, address, TWO);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 360, 600, 639, 640, 959, 960, 1100, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      const lines = await page.locator('main [data-address]').evaluate(el => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return range.getClientRects().length;
      });
      expect(lines, `${address}, ${width} px`).toBe(1);
      expect(await sideways(page), `${address}, ${width} px`).toBe(0);
    }
  }
});

test('by keyboard the form goes from field to field to the two buttons, each with the focus ring', async ({ page }) => {
  await open(page, CONTACT);
  await field(page, 'Your name').focus();
  for (const next of [field(page, 'Business name'), field(page, 'Message'), openLink(page), copyButton(page)]) {
    await page.keyboard.press('Tab');
    await expect(next).toBeFocused();
    await expect(next).toHaveCSS('outline-style', 'solid');
    await expect(next).toHaveCSS('outline-color', 'rgb(20, 19, 15)');
  }
});

test('Contact shows the second hero series, and Wholesale the carton of the invitation', async ({ page }) => {
  const [, second] = heroSeries(orderedRecords<Series>('series'), 'preview');
  await open(page, CONTACT);
  await expect(page.locator('main > .opening:first-child img')).toHaveAttribute('alt', second!.pictures.find(({ kind, design }) => kind === 'cutout' && design === 1)!.alt);
  const boxed = orderedRecords<Series>('series').find(({ pictures }) => pictures.some(({ kind }) => kind === 'carton'))!;
  await page.goto(WHOLESALE);
  await expect(page.locator('main > .opening:first-child img')).toHaveAttribute('alt', `${boxed.brand} shipping carton, ${boxed.name}`);
});

test.describe('scripts off', () => {
  test.use({ javaScriptEnabled: false });
  for (const [address, sentence, headings] of [
    [WHOLESALE, `To send your inquiry, write to ${EMAIL} and name the series and products that interest you.`, ['Wholesale', 'Two ways to order', 'On Faire', 'By inquiry', 'Send your inquiry', 'Write to us']],
    [CONTACT, `Write to ${EMAIL}.`, ['Contact', 'Write to us', 'Send a message', 'Wholesale ordering']],
  ] as const) {
    test(`${address} has the sentence with the address in the form's place`, async ({ page }) => {
      await page.goto(address);
      await expect(form(page)).toBeHidden();
      await expect(page.locator('main :is(button, input, textarea):visible')).toHaveCount(0);
      await expect(page.locator('main').getByText(sentence, { exact: true })).toBeVisible();
      await expect(page.locator('main').getByText(EMAIL, { exact: true }).filter({ visible: true }).first()).toBeVisible();
      await expect(page.locator('main :is(h1, h2, h3):visible')).toHaveText([...headings]);
    });
  }
});

test('with scripts the sentence for a browser without them is not shown', async ({ page }) => {
  await open(page, WHOLESALE);
  await expect(page.getByText(`To send your inquiry, write to ${EMAIL} and name`)).toBeHidden();
});
