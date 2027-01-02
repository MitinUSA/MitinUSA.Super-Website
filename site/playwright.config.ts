import { defineConfig } from '@playwright/test';
import { BROWSER, PHONE, type Browser } from './tests/e2e/browser.ts';
import { SOFTWARE_WEBGL } from './tools/software-webgl.mjs';

/** How each browser is started. */
const START: Record<Browser, object> = {
  chromium: { launchOptions: { args: SOFTWARE_WEBGL } },
  // Without a screen Firefox has no 3D on a machine without a graphics card: the can would stay a picture, and the
  // tests of it would say nothing. On a machine without a screen the command brings a virtual one (README.md).
  firefox: { headless: false },
  webkit: {},
};

export default defineConfig({
  testDir: './tests/e2e',
  forbidOnly: true,
  reporter: 'list',
  use: {
    // The preview is served from a made-up folder, as the private page viewer does.
    baseURL: 'http://localhost:8860/preview/abc123/',
    browserName: BROWSER,
    ...START[BROWSER],
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'laptop-short', use: { viewport: { width: 1366, height: 620 } } },
    { name: 'tablet-wide', use: { viewport: { width: 1024, height: 768 } } },
    { name: 'tablet', use: { viewport: { width: 768, height: 1024 } } },
    { name: 'phone', use: { viewport: { width: 390, height: 844 }, ...PHONE } },
    { name: 'phone-small', use: { viewport: { width: 360, height: 740 }, ...PHONE } },
  ],
  webServer: {
    // Every output is built, so tests may also use the public files in dist/site and the trial build in dist/fixture.
    command: 'npm run build && npm run build:fixture && npm run build:preview && node tools/serve-preview.mjs dist/preview 8860 /preview/abc123/',
    url: 'http://localhost:8860/preview/abc123/index.html',
    reuseExistingServer: false,
    timeout: 300_000,
  },
});
