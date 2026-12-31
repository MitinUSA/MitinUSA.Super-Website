import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STORAGE_KEY, add, load, remove, save, type Store } from '../../src/lib/inquiry.ts';

const known = new Set(['a', 'b']);
/** A store that holds one saved text. */
const holding = (text: string | null): Store => ({ getItem: key => (key === STORAGE_KEY ? text : null), setItem() {} });
const refuse = () => { throw new Error('refused'); };
const refusing: Store = { getItem: refuse, setItem: refuse };

test('load gives an empty list when there is nothing it can read', () => {
  assert.deepEqual(load(null, known), []);
  assert.deepEqual(load(refusing, known), []);
  for (const text of [null, 'not json', 'null', '7', '{"v":1}', '{"v":1,"items":"a"}', '{"v":2,"items":["a"]}']) {
    assert.deepEqual(load(holding(text), known), [], String(text));
  }
});

test('load drops unknown ids and repeats, and keeps the order', () => {
  assert.deepEqual(load(holding('{"v":1,"items":["a","gone","a"]}'), new Set(['a'])), ['a']);
  assert.deepEqual(load(holding('{"v":1,"items":["b",7,null,"a","b"]}'), known), ['b', 'a']);
});

test('add puts an id last and does not repeat it', () => {
  const items = ['a'];
  assert.deepEqual(add(items, 'b'), ['a', 'b']);
  assert.deepEqual(add(items, 'a'), ['a']);
  assert.deepEqual(items, ['a']);
});

test('remove takes out one id and leaves the rest', () => {
  const items = ['a', 'b'];
  assert.deepEqual(remove(items, 'a'), ['b']);
  assert.deepEqual(remove(items, 'gone'), ['a', 'b']);
  assert.deepEqual(items, ['a', 'b']);
});

test('save writes the versioned shape, and says when storage refuses', () => {
  const written: string[][] = [];
  assert.equal(save({ getItem: () => null, setItem: (key, value) => { written.push([key, value]); } }, ['a']), true);
  assert.deepEqual(written, [['mitin.inquiry.v1', '{"v":1,"items":["a"]}']]);
  assert.equal(save(refusing, ['a']), false);
  assert.equal(save(null, ['a']), false);
});
