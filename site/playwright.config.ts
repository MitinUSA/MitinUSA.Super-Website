import { defineConfig } from '@playwright/test';

const phone = { hasTouch: true, isMobile: true };

export default defineConfig({
  testDir: './tests/e2e',
  forbidOnly: true,
  reporter: 'list',
  use: {
    // The preview is served from a made-up folder, as the private page viewer does.
    baseURL: 'http://localhost:8860/preview/abc123/',
    browserName: 'chromium',
    launchOptions: {
      // Software WebGL, so the 3D can is drawn on a machine without a graphics card.
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
    },
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'laptop-short', use: { viewport: { width: 1366, height: 620 } } },
    { name: 'tablet-wide', use: { viewport: { width: 1024, height: 768 } } },
    { name: 'tablet', use: { viewport: { width: 768, height: 1024 } } },
    { name: 'phone', use: { viewport: { width: 390, height: 844 }, ...phone } },
    { name: 'phone-small', use: { viewport: { width: 360, height: 740 }, ...phone } },
  ],
  webServer: {
    // Both outputs are built, so tests may also read the public files in dist/site.
    command: 'npm run build && npm run build:preview && node tools/serve-preview.mjs dist/preview 8860 /preview/abc123/',
    url: 'http://localhost:8860/preview/abc123/index.html',
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
