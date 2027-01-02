// Runs the browser tests in the browsers named, one after the other, on Windows as well as Linux and macOS (npm
// scripts cannot set environment variables in a way that works on all of them). Each runs, also when one before it
// failed, and the exit code is 0 only if all passed.
// Usage: node tools/test-in-browsers.mjs <chromium | firefox | webkit> [another] [arguments for "playwright test"]
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const first = args.findIndex(arg => !/^[a-z]+$/i.test(arg));
const browsers = first < 0 ? args : args.slice(0, first);
const rest = first < 0 ? [] : args.slice(first);
if (!browsers.length || browsers.some(name => !['chromium', 'firefox', 'webkit'].includes(name))) {
  console.error('Name the browsers to test in first: chromium, firefox or webkit.');
  process.exit(1);
}

const playwright = fileURLToPath(new URL('../node_modules/@playwright/test/cli.js', import.meta.url));
let running;
// Stopping this process by its id must not leave the tests running, nor start the next browser.
process.on('SIGTERM', () => { running?.kill(); process.exit(1); });
const failed = [];
for (const browser of browsers) {
  console.log(`The browser tests in ${browser}:`);
  running = spawn(process.execPath, [playwright, 'test', ...rest], { stdio: 'inherit', env: { ...process.env, MITIN_BROWSER: browser } });
  const [code] = await once(running, 'exit');
  if (code !== 0) failed.push(browser);
}
if (failed.length) console.error(`Not everything passed in ${failed.join(' and ')}.`);
process.exit(failed.length ? 1 : 0);
