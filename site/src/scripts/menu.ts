// Opens and closes the phone menu. The dialog element itself handles Escape, keeps the focus inside,
// and gives the focus back to the button.
import { onPage } from './lifecycle.ts';

onPage(() => {
  const button = document.querySelector<HTMLButtonElement>('[data-open-menu]');
  const menu = document.querySelector<HTMLDialogElement>('#menu');
  if (!button || !menu) return;

  // The button stays when the page changes, so its listener must be taken off again.
  const listeners = new AbortController();
  const { signal } = listeners;
  button.addEventListener('click', () => menu.showModal(), { signal });
  menu.querySelector('[data-close]')?.addEventListener('click', () => menu.close(), { signal });
  // A wide window has no Menu button, and no place for an open menu.
  matchMedia('(min-width: 960px)').addEventListener('change', ({ matches }) => { if (matches) menu.close(); }, { signal });
  return () => listeners.abort();
});
