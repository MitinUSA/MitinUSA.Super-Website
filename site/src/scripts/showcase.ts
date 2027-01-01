// The showcase on Home: the section takes the wall of the chosen can.
import { onPage } from './lifecycle.ts';

onPage(() => {
  const wall = document.querySelector<HTMLElement>('[data-showcase]');
  if (!wall) return;
  const stop = new AbortController();
  const buttons = [...wall.querySelectorAll<HTMLElement>('[data-wall]')];
  for (const button of buttons) {
    button.addEventListener('click', () => {
      // Written on each button when the site is built (Showcase.astro). Registered colors, so they move together.
      for (const role of ['--room', '--deep', '--soft', '--floor']) wall.style.setProperty(role, button.style.getPropertyValue(role));
      for (const other of buttons) other.ariaPressed = String(other === button);
    }, { signal: stop.signal });
  }
  return () => stop.abort();
});
