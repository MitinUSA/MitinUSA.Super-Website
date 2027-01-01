// The email a visitor sends to MITIN: its text, and the address that hands it to the visitor's own email app.
// Nothing here touches the page.
import { EMAIL } from './nav.ts';

/** One line of the inquiry list: a series or a product, and what kind it is. */
export interface Line { name: string; kind: string }
export interface Parts { lines: Line[]; name?: string; business?: string; message?: string }

export const SUBJECT = { inquiry: 'Wholesale inquiry', message: 'Message to MITIN' };

/** The text of the email. Parts that are empty or only spaces are left out, and so is their blank line. */
export function mailBody({ lines, name = '', business = '', message = '' }: Parts): string {
  const list = lines.length ? [`Inquiry list (${lines.length}):`, ...lines.map(({ name, kind }) => `- ${name}, ${kind}`)] : [];
  const sender = [name.trim() && `Name: ${name.trim()}`, business.trim() && `Business: ${business.trim()}`].filter(Boolean);
  return [list.join('\n'), sender.join('\n'), message.trim()].filter(Boolean).join('\n\n');
}

/** The longest address handed to an email app. Longer ones are cut off by some. */
export const LONGEST = 1900;
export const PASTE_HERE = 'Please paste the copied text here.';

/** An email address line takes line breaks only as a pair, CR and LF. */
const encode = (text: string) => encodeURIComponent(text.replace(/\r\n?|\n/g, '\r\n'));
const address = (subject: string, body: string) =>
  `mailto:${EMAIL}?subject=${encode(subject)}${body && `&body=${encode(body)}`}`;

/** The mailto address. `whole` is false when the text did not fit; then the body is PASTE_HERE. */
export function mailto(subject: string, body: string): { href: string; whole: boolean } {
  const href = address(subject, body);
  return href.length <= LONGEST ? { href, whole: true } : { href: address(subject, PASTE_HERE), whole: false };
}
