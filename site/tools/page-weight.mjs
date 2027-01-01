// Prints what a first visit to a page of the built preview loads: requests and bytes, by type.
// It scrolls to the end, so that pictures that wait for the scroll are counted, and it waits until every
// request has ended. On a page with a can stage it also waits for the 3D can, and fails if the 3D program did
// not come. Weight is counted as a web host sends it: text files compressed with gzip, pictures and fonts as
// they are. Hosts often compress harder than this, so a page may weigh a little less on the real site.
// Usage: node tools/page-weight.mjs <file address> [--phone] [--first-screen] [--max <bytes>]
//        node tools/page-weight.mjs --all
//   <file address>   for example products/index.html
//   --phone          a 390x844 phone, once with two and once with three dots to a pixel, instead of a 1440x900 window
//   --first-screen   count only what loads before any scrolling
//   --max <bytes>    exit with 1 when the page weighs more
//   --all            measure everything that has a limit (weight-limits.mjs), and exit with 1 when one is broken
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';
import { serve } from './local-server.mjs';
import { networkLog } from './network-log.mjs';
import { SOFTWARE_WEBGL } from './software-webgl.mjs';
import { LIMITS, measurements, sum, viewerProgram, weightFaults } from './weight-limits.mjs';

/** The first 3D frame is slow on a computer without a graphics card. */
const FIRST_FRAME = 60_000;

const { values: options, positionals: [address, ...rest] } = parseArgs({
  allowPositionals: true,
  options: { phone: { type: 'boolean' }, 'first-screen': { type: 'boolean' }, max: { type: 'string' }, all: { type: 'boolean' } },
});
const max = Number(options.max ?? Infinity);
const single = options.phone || options['first-screen'] || options.max !== undefined || address !== undefined;
if (options.all ? single : !address || rest.length || !(max > 0)) {
  console.error('Usage: node tools/page-weight.mjs <file address> [--phone] [--first-screen] [--max <bytes>]\n       node tools/page-weight.mjs --all');
  process.exit(1);
}
const limits = options.all ? LIMITS : [{ address, phone: options.phone, firstScreen: options['first-screen'], max }];
const wanted = measurements(limits);

/** Loads the page in a browser that has nothing yet, and prints what came. Says whether it is within its limit. */
async function measure(browser, url, { address, phone, ratio, firstScreen, max }) {
  const where = phone ? `phone at ${ratio}x` : 'desktop';
  const page = await browser.newPage(phone
    ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: ratio, isMobile: true, hasTouch: true }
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

  const response = await page.goto(url + address);
  if (!response?.ok()) throw new Error(`${address}: ${response?.status()}. Run "npm run build:preview" first.`);
  await quiet();
  if (!firstScreen) {
    // In steps, as a person would, so that every waiting picture comes near the window.
    while (await page.evaluate(() => {
      const before = scrollY;
      scrollBy({ top: innerHeight / 2, behavior: 'instant' });
      return scrollY > before;
    })) await page.waitForTimeout(50);
    await quiet();
  }
  const hasStage = await page.locator('[data-stage]').count() > 0;
  if (hasStage) {
    // If it never comes, the check below says so.
    await page.waitForSelector('[data-stage][data-3d]', { state: 'attached', timeout: FIRST_FRAME }).catch(() => {});
    await quiet();
  }
  await page.context().close();

  const requests = [...log.requests.values()];
  const line = (name, list) =>
    console.log(`${name.padEnd(12)}${String(list.length).padStart(5)}${sum(list).toLocaleString('en-US').padStart(12)}`);
  console.log(`${address}, ${where}${firstScreen ? ', first screen' : ''}`);
  console.log(`${'type'.padEnd(12)}${'files'.padStart(5)}${'bytes'.padStart(12)}`);
  const types = Map.groupBy(requests, ({ type }) => type);
  for (const [type, list] of [...types].sort(([, a], [, b]) => sum(b) - sum(a))) line(type, list);
  line('total', requests);
  if (max < Infinity) console.log(`${'limit'.padEnd(17)}${max.toLocaleString('en-US').padStart(12)}`);
  const program = viewerProgram(requests);
  console.log(program ? `3D program loaded: ${program.bytes.toLocaleString('en-US')} bytes` : hasStage ? '3D program NOT loaded' : 'no can stage on this page');

  const faults = weightFaults({ requests, hasStage, max });
  for (const fault of faults) console.error(`${address}, ${where}: ${fault}`);
  return faults.length === 0;
}

const server = await serve(fileURLToPath(new URL('../dist/preview', import.meta.url)), '/preview/', { compress: true });
let browser;
try {
  browser = await chromium.launch({ args: SOFTWARE_WEBGL });
  let good = true;
  for (const one of wanted) {
    good = await measure(browser, server.url, one) && good;
    if (wanted.length > 1) console.log('');
  }
  if (!good) process.exitCode = 1;
  else if (options.all) console.log(`weight ok: ${limits.length} limits, ${wanted.length} measurements`);
} finally {
  await browser?.close();
  server.stop();
}
