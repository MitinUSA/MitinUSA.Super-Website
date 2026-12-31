// The showcase on Home: the wall takes the color of the chosen can.
import { onPage } from './lifecycle.ts';

onPage(() => {
  const wall = document.querySelector<HTMLElement>('[data-showcase]');
  if (!wall) return;
  const stop = new AbortController();
  const buttons = [...wall.querySelectorAll<HTMLElement>('[data-wall]')];
  for (const button of buttons) {
    button.addEventListener('click', () => {
      wall.style.setProperty('--wall', button.style.getPropertyValue('--tint'));
      for (const other of buttons) other.ariaPressed = String(other === button);
    }, { signal: stop.signal });
  }
  return () => stop.abort();
});
