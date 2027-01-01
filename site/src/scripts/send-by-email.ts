// The form that hands an inquiry or a message to the visitor's email app (SendByEmail.astro). What is typed stays
// in its fields: it goes nowhere but into the link's address and, when asked, to the clipboard.
import { SUBJECT, mailBody, mailto } from '../lib/inquiry-mail.ts';
import { EMAIL } from '../lib/nav.ts';
import { listed } from './inquiry-ui.ts';
import { onPage } from './lifecycle.ts';

const COPIED = `Copied. Paste it into an email to ${EMAIL}.`;
const REFUSED = 'This browser did not allow copying. The text is shown below, so you can copy it yourself.';
/** What is said when the text does not fit in a link. Without a list it is the message that is too long. */
const tooLong = (withList: boolean) =>
  `Your ${withList ? 'list' : 'message'} is too long for some email apps to take over. The text was copied: paste it into the email that opens.`;

onPage(() => {
  const form = document.querySelector<HTMLFormElement>('[data-send-by-email]');
  if (!form) return;
  const use = form.dataset.sendByEmail as keyof typeof SUBJECT;
  const field = (part: string) => form.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[data-part="${part}"]`)!;
  const link = form.querySelector<HTMLAnchorElement>('[data-open-mail]')!;
  const said = form.querySelector<HTMLElement>('[data-said]')!;
  const byHand = form.querySelector<HTMLTextAreaElement>('[data-by-hand]')!;
  const message = field('message');

  /** Brings the link up to date, and the text to copy by hand where it is shown. */
  function update(): { text: string; whole: boolean; withList: boolean } {
    const lines = use === 'inquiry' ? listed() : [];
    const text = mailBody({
      lines,
      name: field('name').value, business: field('business').value, message: message.value,
    });
    const { href, whole } = mailto(SUBJECT[use], text);
    link.href = href;
    if (!byHand.hidden && byHand.value !== text) byHand.value = text;
    return { text, whole, withList: lines.length > 0 };
  }

  /** The latest press. One that is still waiting for the browser's answer when the next comes has no say any more. */
  let latest = 0;

  /** Copies the text and says `done`, or shows it to copy by hand. Gives whether it was copied. */
  async function copy(text: string, done: string): Promise<boolean> {
    const press = latest;
    const copied = await write(text);
    if (press !== latest || !form!.isConnected) return false;
    said.textContent = copied ? done : REFUSED;
    if (copied) return true;
    byHand.hidden = false;
    update();
    byHand.focus();
    byHand.select();
    return false;
  }

  /** A new press: what the one before said is gone. */
  function begin() {
    latest += 1;
    said.textContent = '';
    byHand.hidden = true;
    return update();
  }

  /** Set while the script itself presses the link, once the text has been copied. */
  let goOn = false;
  async function openMail(event: MouseEvent): Promise<void> {
    if (goOn) return;
    const { text, whole, withList } = begin();
    if (whole) return;
    event.preventDefault();
    if (!await copy(text, tooLong(withList))) return;
    goOn = true;
    link.click();
    goOn = false;
  }
  link.addEventListener('click', openMail);
  // The middle button opens a link too, but sends no "click".
  link.addEventListener('auxclick', event => { if (event.button === 1) void openMail(event); });

  form.querySelector('[data-copy-text]')!.addEventListener('click', () => {
    const { text } = begin();
    // Nothing is on the list and nothing is typed: there is nothing to copy, so the visitor is led to write.
    if (text) void copy(text, COPIED);
    else message.focus();
  });

  form.addEventListener('input', update);
  // The list is the inquiry script's, which stays when the page changes, so this must be taken off again.
  const listeners = new AbortController();
  document.addEventListener('mitin:list', update, { signal: listeners.signal });
  update();
  return () => listeners.abort();
});

/** Whether the browser took the text. It may refuse, or have no clipboard to offer. */
async function write(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
