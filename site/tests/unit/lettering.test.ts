import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ems, evenLines, hasTail, letteringStyle } from '../../src/lib/lettering.ts';

test('a name of several words is split where its two lines come out most even', () => {
  assert.deepEqual(evenLines('Kuromi Goth'), ['Kuromi', 'Goth']);
  assert.deepEqual(evenLines('Snoopy Tokyo Times'), ['Snoopy', 'Tokyo Times']);
  assert.deepEqual(evenLines('Hangyodon'), ['Hangyodon']);
});

test('wide letters count for more than narrow ones', () => {
  assert.ok(ems('MW') > ems('il'));
  assert.equal(ems(''), 0);
});

test('a line has a tail when one of its letters reaches below the others', () => {
  for (const line of ['Hangyodon', 'Snoopy Pastel', 'Pompompurin', 'Bunny Konbini', 'Anniversary', 'j', 'q']) assert.ok(hasTail(line), line);
  for (const line of ['Kuromi Goth', 'Transformers', 'Pastel', 'Konbini', 'MEETING HAPPINESS!', 'GJPQY', '']) assert.ok(!hasTail(line), line);
});

test('the lettering says for one line and for two whether the last line has a tail', () => {
  const tails = (name: string) => letteringStyle(name).match(/--tail-(one|last):\d/g);
  assert.deepEqual(tails('Hangyodon'), ['--tail-one:1', '--tail-last:1']);
  assert.deepEqual(tails('Snoopy Pastel'), ['--tail-one:1', '--tail-last:0']);
  assert.deepEqual(tails('Hello Kitty 50th Anniversary'), ['--tail-one:1', '--tail-last:1']);
  assert.deepEqual(tails('Kuromi Goth'), ['--tail-one:0', '--tail-last:0']);
});
