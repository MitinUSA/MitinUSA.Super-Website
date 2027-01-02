// The browser the tests run in, and everything about it that the config and the tests must know. MITIN_BROWSER
// chooses it; without it the tests run in Chromium.
const BROWSERS = ['chromium', 'firefox', 'webkit'] as const;
export type Browser = (typeof BROWSERS)[number];

const asked = process.env.MITIN_BROWSER ?? 'chromium';
const known = BROWSERS.find(name => name === asked);
if (!known) throw new Error(`MITIN_BROWSER is "${asked}". It must be chromium, firefox or webkit, or not set at all, which means chromium.`);
export const BROWSER: Browser = known;

/** A phone. Firefox does not know `isMobile` and refuses to open such a window; it has the size and the touch. */
export const PHONE = BROWSER === 'firefox' ? { hasTouch: true } : { hasTouch: true, isMobile: true };
