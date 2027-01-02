// "Copy address" in the footer. In a file of its own because it reads the clipboard (OWN_CLIPBOARD); what happens
// when copying is refused is in shell.spec.ts.
import { test, expect } from '@playwright/test';
import { OWN_CLIPBOARD, allowCopying, clipboard } from './browser.ts';

test.use(OWN_CLIPBOARD);

test('"Copy address" copies, says so, and then offers to copy again', async ({ page }) => {
  await allowCopying(page);
  await page.goto('index.html');
  const copy = page.locator('footer [data-copy]');
  await expect(copy).toHaveText('Copy address');
  await copy.click();
  await expect(copy).toHaveText('Copied');
  expect(await clipboard(page)).toBe('customerservice@mitinusa.com');
  await expect(copy).toHaveText('Copy address');
});
