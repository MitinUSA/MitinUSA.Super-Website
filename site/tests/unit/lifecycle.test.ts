import { test } from 'node:test';
import assert from 'node:assert/strict';
import { onPage } from '../../src/scripts/lifecycle.ts';

test('onPage starts once per page and stops before the next one', () => {
  const page = new EventTarget();
  Object.assign(globalThis, { document: page });
  const calls: string[] = [];
  onPage(() => { calls.push('start'); return () => calls.push('stop'); });
  assert.deepEqual(calls, ['start'], 'starts at once');
  page.dispatchEvent(new Event('astro:page-load'));
  assert.deepEqual(calls, ['start'], 'the first page-load is the page it already started on');
  page.dispatchEvent(new Event('astro:before-swap'));
  page.dispatchEvent(new Event('astro:page-load'));
  assert.deepEqual(calls, ['start', 'stop', 'start']);
});

test('onPage accepts a start that returns nothing', () => {
  const page = new EventTarget();
  Object.assign(globalThis, { document: page });
  let starts = 0;
  onPage(() => { starts += 1; });
  page.dispatchEvent(new Event('astro:before-swap'));
  page.dispatchEvent(new Event('astro:page-load'));
  assert.equal(starts, 2);
});
