// The Previous and Next buttons of a row that scrolls sideways inside its own box.
import { onPage } from './lifecycle.ts';

onPage(() => {
  const rail = document.querySelector<HTMLElement>('[data-rail]');
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-turn-rail]')];
  if (!rail || !buttons.length) return;
  const stop = new AbortController();
  const { signal } = stop;

  const end = () => rail.scrollWidth - rail.clientWidth;
  function update(): void {
    // Without anything to scroll there is nothing to press.
    buttons[0]!.parentElement!.hidden = end() < 2;
    for (const button of buttons) {
      // Not "disabled": that would take the keyboard focus away at the end of the row.
      button.ariaDisabled = String(button.dataset.turnRail === '1' ? rail!.scrollLeft >= end() - 2 : rail!.scrollLeft <= 2);
    }
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const [first, second] = rail.children as unknown as HTMLElement[];
      const step = second!.offsetLeft - first!.offsetLeft;
      // As many whole tiles as are in view.
      const tiles = Math.max(1, Math.floor(rail.clientWidth / step));
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      rail.scrollBy({ left: Number(button.dataset.turnRail) * tiles * step, behavior: calm ? 'instant' : 'smooth' });
    }, { signal });
  }
  rail.addEventListener('scroll', update, { signal, passive: true });
  const watcher = new ResizeObserver(update);
  watcher.observe(rail);
  update();

  return () => {
    stop.abort();
    watcher.disconnect();
  };
});
