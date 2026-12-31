import { test } from 'node:test';
import assert from 'node:assert/strict';
import { portable } from '../../src/lib/portable.ts';

const cases: { name: string; address: string; page?: string; expected: string }[] = [
  { name: 'a page', address: '/products/', expected: 'products/index.html' },
  { name: 'the home page', address: '/', expected: 'index.html' },
  { name: 'a page with a hash', address: '/products/#kitkat', expected: 'products/index.html#kitkat' },
  { name: 'a page with a query and a hash', address: '/products/?a=1#b', expected: 'products/index.html?a=1#b' },
  { name: 'an escaped "&" in a query', address: '/x/?a=1&#38;b=2', expected: 'x/index.html?a=1&#38;b=2' },
  { name: 'an escaped "&" in a path', address: '/a&#38;b/#c', expected: 'a&#38;b/index.html#c' },
  { name: 'a file', address: '/assets/a.css', expected: 'assets/a.css' },
  { name: 'a bare hash', address: '#main', page: 'products/', expected: 'products/index.html#main' },
  ...['https://mitin.faire.com', '//cdn.example/x', 'mailto:a@b.c', 'data:image/gif;base64,AA']
    .map(address => ({ name: `${address} unchanged`, address, expected: address })),
];

for (const { name, address, page = '', expected } of cases) {
  test(`portable address: ${name}`, () => assert.equal(portable(address, page), expected));
}
