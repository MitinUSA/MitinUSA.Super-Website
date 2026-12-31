// Prints what a first visit to a page of the built preview loads: requests and bytes, by type.
// It scrolls to the end, so that pictures that wait for the scroll are counted. The preview server
// does not compress, so text weighs more here than on the real site.
// Usage: node tools/page-weight.mjs <file address> [--phone] [--first-screen] [--max <bytes>]
//   <file address>   for example products/index.html
//   --phone          a 390x844 phone with a dense screen, instead of a 1440x900 window
//   --first-screen   count only what loads before any scrolling
//   --max <bytes>    exit with 1 when the page weighs more
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import net from 'node:net';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';

const { values: options, positionals: [address, ...rest] } = parseArgs({
  allowPositionals: true,
  options: { phone: { type: 'boolean' }, 'first-screen': { type: 'boolean' }, max: { type: 'string' } },
});
const max = Number(options.max ?? Infinity);
if (!address || rest.length || !(max > 0)) {
  console.error('Usage: node tools/page-weight.mjs <file address> [--phone] [--first-screen] [--max <bytes>]');
  process.exit(1);
}

const file = path => fileURLToPath(new URL(path, import.meta.url));

/** A port nothing uses, so that this can run beside the tests. */
async function freePort() {
  const probe = net.createServer().listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const { port } = probe.address();
  probe.close();
  await once(probe, 'close');
  return port;
}

const port = await freePort();
const server = spawn(process.execPath, [file('serve-preview.mjs'), file('../dist/preview'), String(port), '/preview/'],
  { stdio: ['ignore', 'pipe', 'inherit'] });
let browser;
try {
  await once(server.stdout, 'data');
  browser = await chromium.launch();
  const page = await browser.newPage(options.phone
    ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }
    : { viewport: { width: 1440, height: 900 } });

  // The browser's own count of what came over the wire, headers included.
  const requests = new Map();
  const network = await page.context().newCDPSession(page);
  network.on('Network.responseReceived', ({ requestId, type }) => requests.set(requestId, { type, bytes: 0 }));
  network.on('Network.loadingFinished', ({ requestId, encodedDataLength }) => {
    const request = requests.get(requestId);
    if (request) request.bytes = encodedDataLength;
  });
  await network.send('Network.enable');

  const response = await page.goto(`http://127.0.0.1:${port}/preview/${address}`, { waitUntil: 'networkidle' });
  if (!response?.ok()) throw new Error(`${address}: ${response?.status()}. Run "npm run build:preview" first.`);
  if (!options['first-screen']) {
    // In steps, as a person would, so that every waiting picture comes near the window.
    while (await page.evaluate(() => {
      const before = scrollY;
      scrollBy({ top: innerHeight / 2, behavior: 'instant' });
      return scrollY > before;
    })) await page.waitForTimeout(50);
    // Whatever the scroll started last has come in once every picture is complete.
    await page.waitForFunction(() => [...document.images].every(img => img.complete || !img.checkVisibility()));
  }

  const types = Map.groupBy(requests.values(), ({ type }) => type);
  const sum = list => list.reduce((total, { bytes }) => total + bytes, 0);
  const line = (name, list) =>
    console.log(`${name.padEnd(12)}${String(list.length).padStart(5)}${sum(list).toLocaleString('en-US').padStart(12)}`);
  console.log(`${address}, ${options.phone ? 'phone' : 'desktop'}${options['first-screen'] ? ', first screen' : ''}`);
  console.log(`${'type'.padEnd(12)}${'files'.padStart(5)}${'bytes'.padStart(12)}`);
  for (const [type, list] of [...types].sort(([, a], [, b]) => sum(b) - sum(a))) line(type, list);
  const all = [...requests.values()];
  line('total', all);
  if (sum(all) > max) {
    console.error(`over the limit of ${max.toLocaleString('en-US')} bytes`);
    process.exitCode = 1;
  }
} finally {
  await browser?.close();
  server.kill();
}
