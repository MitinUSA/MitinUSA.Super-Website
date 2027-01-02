import assert from 'node:assert/strict';
import { test } from 'node:test';
import { currentMark } from '../../src/lib/current.ts';

test('the page being read is marked as the page, and the one it belongs to as a place on the way', () => {
  assert.equal(currentMark('/products/', '/products/'), 'page');
  for (const below of ['/products/ramen/', '/products/sparkling-water/', '/products/sparkling-water/hangyodon/']) assert.equal(currentMark('/products/', below), 'true', below);
  for (const other of ['/', '/brands/', '/products-old/', '/about/products/']) assert.equal(currentMark('/products/', other), undefined, other);
  assert.equal(currentMark('/brands/', '/products/'), undefined);
});

test('the same in the preview, whose addresses name the files and lie in an unknown folder', () => {
  const at = (address: string) => `/preview/abc123/${address}`;
  assert.equal(currentMark(at('products/index.html'), at('products/index.html')), 'page');
  assert.equal(currentMark(at('products/index.html'), at('products/kitkat/index.html')), 'true');
  assert.equal(currentMark(at('products/index.html'), at('index.html')), undefined);
  assert.equal(currentMark(at('About.html'), at('About.html')), 'page');
  assert.equal(currentMark(at('About.html'), at('index.html')), undefined);
});
