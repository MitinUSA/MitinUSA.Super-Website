// Prints what a first visit to a page of the built preview loads: requests and bytes, by type.
// It scrolls to the end, so that pictures that wait for the scroll are counted, and it waits until every
// request has ended. The 3D viewer is counted too. The preview server does not compress, so text weighs
// more here than on the real site.
// Usage: node tools/page-weight.mjs <file address> [--phone] [--first-screen] [--max <bytes>]
//   <file address>   for example products/index.html
//   --phone          a 390x844 phone with a dense screen, instead of a 1440x900 window
//   --first-screen   count only what loads before any scrolling
//   --max <bytes>    exit with 1 when the page weighs more
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';
import { serve } from './local-server.mjs';
import { networkLog } from './network-log.mjs';
import { SOFTWARE_WEBGL } from './software-webgl.mjs';

const { values: options, positionals: [address, ...rest] } = parseArgs({
  allowPositionals: true,
  options: { phone: { type: 'boolean' }, 'first-screen': { type: 'boolean' }, max: { type: 'string' } },
});
const max = Number(options.max ?? Infinity);
if (!address || rest.length || !(max > 0)) {
  console.error('Usage: node tools/page-weight.mjs <file address> [--phone] [--first-screen] [--max <bytes>]');
  process.exit(1);
}

const server = await serve(fileURLToPath(new URL('../dist/preview', import.meta.url)), '/preview/');
let browser;
try {
  browser = await chromium.launch({ args: SOFTWARE_WEBGL });
  const page = await browser.newPage(options.phone
    ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }
    : { viewport: { width: 1440, height: 900 } });

  const network = await page.context().newCDPSession(page);
  const log = networkLog(network);
  await network.send('Network.enable');

  /** Waits until nothing is loading. A page busy drawing its first 3D frame asks for more once it is free. */
  async function quiet() {
    let before;
    do {
      before = log.requests.size;
      await log.quiet();
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve))));
    } while (log.requests.size !== before);
  }

  const response = await page.goto(server.url + address);
  if (!response?.ok()) throw new Error(`${address}: ${response?.status()}. Run "npm run build:preview" first.`);
  await quiet();
  if (!options['first-screen']) {
    // In steps, as a person would, so that every waiting picture comes near the window.
    while (await page.evaluate(() => {
      const before = scrollY;
      scrollBy({ top: innerHeight / 2, behavior: 'instant' });
      return scrollY > before;
    })) await page.waitForTimeout(50);
    await quiet();
  }

  const types = Map.groupBy(log.requests.values(), ({ type }) => type);
  const sum = list => list.reduce((total, { bytes }) => total + bytes, 0);
  const line = (name, list) =>
    console.log(`${name.padEnd(12)}${String(list.length).padStart(5)}${sum(list).toLocaleString('en-US').padStart(12)}`);
  console.log(`${address}, ${options.phone ? 'phone' : 'desktop'}${options['first-screen'] ? ', first screen' : ''}`);
  console.log(`${'type'.padEnd(12)}${'files'.padStart(5)}${'bytes'.padStart(12)}`);
  for (const [type, list] of [...types].sort(([, a], [, b]) => sum(b) - sum(a))) line(type, list);
  const all = [...log.requests.values()];
  line('total', all);
  if (sum(all) > max) {
    console.error(`over the limit of ${max.toLocaleString('en-US')} bytes`);
    process.exitCode = 1;
  }
} finally {
  await browser?.close();
  server.stop();
}
