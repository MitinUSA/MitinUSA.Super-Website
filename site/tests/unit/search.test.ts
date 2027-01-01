import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import type { Series } from '../../src/lib/catalog.ts';
import { companyData, jsonLd, seriesData } from '../../src/lib/search.ts';

const hangyodon: Series = JSON.parse(readFileSync(new URL('../../src/content/series/hangyodon.json', import.meta.url), 'utf8'));

test('the company has its name, its email address and its Faire page, and an address only with a site', () => {
  const company = {
    '@context': 'https://schema.org', '@type': 'Organization', name: 'MITIN',
    email: 'customerservice@mitinusa.com', sameAs: ['https://mitin.faire.com'],
  };
  assert.deepEqual(companyData(), company);
  assert.ok(!('url' in companyData()));
  assert.deepEqual(companyData('https://www.example.com'), { ...company, url: 'https://www.example.com' });
});

test('a series has its name, brand and category, and nothing about prices or ratings', () => {
  assert.deepEqual(seriesData(hangyodon), {
    '@context': 'https://schema.org', '@type': 'Product', name: 'High Up Hangyodon',
    brand: { '@type': 'Brand', name: 'High Up' }, category: 'Sparkling water',
  });
  assert.doesNotMatch(jsonLd(seriesData(hangyodon)), /"(offers|price|aggregateRating|review)"/);
});

test('no text from a record can end the script element it is written in', () => {
  const name = '</script><script>alert("x")</script> & <!--';
  const written = jsonLd(seriesData({ ...hangyodon, name }));
  assert.ok(!written.includes('<'), written);
  assert.equal(JSON.parse(written).name, `High Up ${name}`);
});
