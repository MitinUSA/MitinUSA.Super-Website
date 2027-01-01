import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LONGEST, PASTE_HERE, SUBJECT, mailBody, mailto } from '../../src/lib/inquiry-mail.ts';

const HANGYODON = { name: 'Hangyodon', kind: 'Sparkling water series' };
const KOKOMEN = { name: 'Paldo Kokomen', kind: 'Ramen' };
const START = 'mailto:customerservice@mitinusa.com?subject=';

/** What an email app reads out of the address. */
function read(href: string) {
  const [, subject, body] = href.match(/^mailto:customerservice@mitinusa\.com\?subject=([^&?#]*)(?:&body=([^&?#]*))?$/)!;
  return { subject: decodeURIComponent(subject!), body: body === undefined ? undefined : decodeURIComponent(body) };
}

test('the text has the list, the name, the business and the message', () => {
  const body = mailBody({ lines: [HANGYODON, KOKOMEN], name: 'Ada Lee', business: 'Corner Market', message: 'Please send your case prices.' });
  assert.equal(body, `Inquiry list (2):
- Hangyodon, Sparkling water series
- Paldo Kokomen, Ramen

Name: Ada Lee
Business: Corner Market

Please send your case prices.`);
});

test('a part that is missing, empty or only spaces is left out, and so is its blank line', () => {
  assert.equal(mailBody({ lines: [], name: 'Ada Lee', message: 'Hello' }), 'Name: Ada Lee\n\nHello');
  assert.equal(mailBody({ lines: [HANGYODON] }), 'Inquiry list (1):\n- Hangyodon, Sparkling water series');
  assert.equal(mailBody({ lines: [HANGYODON], name: '   ', business: '', message: ' \n ' }), 'Inquiry list (1):\n- Hangyodon, Sparkling water series');
  assert.equal(mailBody({ lines: [], name: ' ', business: 'Corner Market' }), 'Business: Corner Market');
  assert.equal(mailBody({ lines: [KOKOMEN], message: 'Hello' }), 'Inquiry list (1):\n- Paldo Kokomen, Ramen\n\nHello');
  assert.equal(mailBody({ lines: [] }), '');
});

test('the address of a short text holds all of it, whatever characters are in it', () => {
  const body = mailBody({ lines: [], name: 'Ada & Lee?', business: '100% <Corner> #1', message: 'First = line\nSecond + line 🍜 "é"' });
  const { href, whole } = mailto(SUBJECT.inquiry, body);
  assert.equal(whole, true);
  assert.deepEqual(read(href), { subject: 'Wholesale inquiry', body: body.replaceAll('\n', '\r\n') });
  assert.match(href, /First%20%3D%20line%0D%0ASecond%20%2B%20line/);
  assert.doesNotMatch(href, /[\s"<>]/);
});

test('a line break is written once, however it came', () => {
  assert.match(mailto('s', 'a\r\nb\nc\rd').href, /&body=a%0D%0Ab%0D%0Ac%0D%0Ad$/);
});

test('without a text the address has the subject alone', () => {
  assert.deepEqual(mailto(SUBJECT.message, ''), { href: `${START}Message%20to%20MITIN`, whole: true });
});

test('a text that makes the address too long gives a short one that asks for the copied text', () => {
  const room = LONGEST - mailto(SUBJECT.inquiry, 'x').href.length + 1;
  const longest = mailto(SUBJECT.inquiry, 'x'.repeat(room));
  assert.equal(longest.whole, true);
  assert.equal(longest.href.length, 1900);

  const { href, whole } = mailto(SUBJECT.inquiry, 'x'.repeat(room + 1));
  assert.equal(whole, false);
  assert.deepEqual(read(href), { subject: 'Wholesale inquiry', body: PASTE_HERE });
  assert.equal(PASTE_HERE, 'Please paste the copied text here.');
  assert.ok(href.length <= LONGEST);
});
