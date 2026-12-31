import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ems, evenLines } from '../../src/lib/lettering.ts';

test('a name of several words is split where its two lines come out most even', () => {
  assert.deepEqual(evenLines('Kuromi Goth'), ['Kuromi', 'Goth']);
  assert.deepEqual(evenLines('Snoopy Tokyo Times'), ['Snoopy', 'Tokyo Times']);
  assert.deepEqual(evenLines('Hangyodon'), ['Hangyodon']);
});

test('wide letters count for more than narrow ones', () => {
  assert.ok(ems('MW') > ems('il'));
  assert.equal(ems(''), 0);
});
