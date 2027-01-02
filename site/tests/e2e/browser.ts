// The browser the tests run in, and everything about it that the config and the tests must know. MITIN_BROWSER
// chooses it; without it the tests run in Chromium.
import type { Page } from '@playwright/test';

const BROWSERS = ['chromium', 'firefox', 'webkit'] as const;
export type Browser = (typeof BROWSERS)[number];

const asked = process.env.MITIN_BROWSER ?? 'chromium';
const known = BROWSERS.find(name => name === asked);
if (!known) throw new Error(`MITIN_BROWSER is "${asked}". It must be chromium, firefox or webkit, or not set at all, which means chromium.`);
export const BROWSER: Browser = known;

/** A phone. Firefox does not know `isMobile` and refuses to open such a window; it has the size and the touch. */
export const PHONE = BROWSER === 'firefox' ? { hasTouch: true } : { hasTouch: true, isMobile: true };

/**
 * What a browser must be allowed before a test can read what the page copied. Chromium asks for both, WebKit knows
 * only the reading and never refuses the writing, and Firefox knows neither and lets a page read what it wrote. A
 * name that a browser does not know is an error, also for every page opened afterwards.
 */
const CLIPBOARD: Record<Browser, string[]> = { chromium: ['clipboard-read', 'clipboard-write'], webkit: ['clipboard-read'], firefox: [] };
export const allowCopying = (page: Page) => page.context().grantPermissions(CLIPBOARD[BROWSER]);
/** What is on the clipboard, asked from the page itself. */
export const clipboard = (page: Page) => page.evaluate(() => navigator.clipboard.readText().then(text => text.replaceAll('\r\n', '\n')));
/**
 * For `test.use` at the top of a file that reads the clipboard. With a screen Firefox uses the clipboard of the whole
 * computer, and two tests that run side by side would read each other's text. Without one it has its own, as the
 * other two browsers have.
 */
export const OWN_CLIPBOARD = BROWSER === 'firefox' ? { headless: true } : {};
