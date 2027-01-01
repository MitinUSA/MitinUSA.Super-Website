import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pageTexts, type Text } from '../../src/lib/texts.ts';

const text = (id: string, page: Text['page'], order: number, status: Text['status']): Text => ({ id, page, order, body: id, status, source: 'test' });
const ALL = [
  text('about-c', 'about', 3, 'confirmed'), text('privacy-a', 'privacy', 1, 'confirmed'),
  text('about-b', 'about', 2, 'hold'), text('about-a', 'about', 1, 'confirmed'), text('privacy-b', 'privacy', 2, 'hold'),
];
const ids = (...args: Parameters<typeof pageTexts>) => pageTexts(...args).map(({ id }) => id);

test('the public build has the confirmed texts of the page asked for, in order', () => {
  assert.deepEqual(ids(ALL, 'about', 'public'), ['about-a', 'about-c']);
  assert.deepEqual(ids(ALL, 'privacy', 'public'), ['privacy-a']);
});

test('the preview has all of them, and the list handed in stays as it is', () => {
  const before = [...ALL];
  assert.deepEqual(ids(ALL, 'about', 'preview'), ['about-a', 'about-b', 'about-c']);
  assert.deepEqual(ids(ALL, 'privacy', 'preview'), ['privacy-a', 'privacy-b']);
  assert.deepEqual(ALL, before);
});
