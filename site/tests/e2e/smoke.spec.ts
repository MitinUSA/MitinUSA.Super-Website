import { test, expect } from '@playwright/test';

test('home opens from an unknown folder with nothing leaving the site', async ({ page }) => {
  const errors: string[] = [], outside: string[] = [];
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => !r.url().startsWith('http://localhost:8860/') && !r.url().startsWith('data:') && outside.push(r.url()));
  await page.goto('index.html');
  await expect(page.locator('h1')).toHaveText('MEETING HAPPINESS!');
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family).join())).toMatch(/Bricolage.*Hanken|Hanken.*Bricolage/s);
  expect(errors).toEqual([]); expect(outside).toEqual([]);
});
