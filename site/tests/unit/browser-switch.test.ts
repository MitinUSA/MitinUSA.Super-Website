// Which browser the browser tests run in, and how each is started (playwright.config.ts).
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { SOFTWARE_WEBGL } from '../../tools/software-webgl.mjs';

const site = fileURLToPath(new URL('../../', import.meta.url));
/** What the config says with the switch in this position. Each in a process of its own: the switch is read once. */
function config(browser?: string) {
  const env = { ...process.env };
  delete env.MITIN_BROWSER;
  if (browser !== undefined) env.MITIN_BROWSER = browser;
  const print = `import('./playwright.config.ts').then(({ default: config }) => console.log(JSON.stringify(config)))`;
  return JSON.parse(execFileSync(process.execPath, ['-e', print], { cwd: site, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }));
}
const phones = (config: any) => config.projects.filter(({ name }: { name: string }) => name.startsWith('phone')).map(({ use }: any) => [use.hasTouch, use.isMobile]);

test('without the switch the tests run in Chromium, with its start options and nothing about a screen', () => {
  const found = config();
  assert.equal(found.use.browserName, 'chromium');
  assert.deepEqual(found.use.launchOptions, { args: SOFTWARE_WEBGL });
  assert.equal('headless' in found.use, false);
  assert.deepEqual(phones(found), [[true, true], [true, true]]);
  assert.deepEqual(config('chromium'), found);
});

test('WebKit gets no start option of Chromium, and its phones are phones', () => {
  const found = config('webkit');
  assert.equal(found.use.browserName, 'webkit');
  assert.equal('launchOptions' in found.use, false);
  assert.equal('headless' in found.use, false);
  assert.deepEqual(phones(found), [[true, true], [true, true]]);
});

test('Firefox starts with a screen, and its phones have touch without isMobile, which it does not know', () => {
  const found = config('firefox');
  assert.equal(found.use.browserName, 'firefox');
  assert.equal('launchOptions' in found.use, false);
  assert.equal(found.use.headless, false);
  assert.deepEqual(phones(found), [[true, undefined], [true, undefined]]);
});

test('the window sizes are the same in all three', () => {
  const sizes = (config: any) => config.projects.map(({ name, use }: any) => [name, use.viewport]);
  assert.equal(sizes(config()).length, 6);
  for (const browser of ['firefox', 'webkit']) assert.deepEqual(sizes(config(browser)), sizes(config()));
});

test('any other name stops with a plain message, also an empty one and one that an object has by itself', () => {
  for (const wrong of ['safari', 'Firefox', '', 'toString']) {
    const { status, stderr } = spawnSync(process.execPath, ['-e', `import('./playwright.config.ts')`], { cwd: site, env: { ...process.env, MITIN_BROWSER: wrong }, encoding: 'utf8' });
    assert.notEqual(status, 0, wrong);
    assert.match(stderr, new RegExp(`MITIN_BROWSER is "${wrong}"\\. It must be chromium, firefox or webkit`));
  }
});

test('the tool that starts the tests in named browsers stops at a name it does not know, before it runs anything', () => {
  for (const args of [[], ['safari'], ['--trace', 'off'], ['firefox', 'safari']]) {
    const { status, stderr, stdout } = spawnSync(process.execPath, ['tools/test-in-browsers.mjs', ...args], { cwd: site, encoding: 'utf8', timeout: 20_000 });
    assert.equal(status, 1, args.join(' '));
    assert.match(stderr, /chromium, firefox or webkit/);
    assert.equal(stdout, '');
  }
});
