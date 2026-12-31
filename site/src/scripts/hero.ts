// The first screen of Home: choosing a series repaints the room and changes everything in it, and the
// top bar turns to White once the room has left it.
import { stageOf } from './can-stage.ts';
import { onPage } from './lifecycle.ts';

/** One entry of the JSON that HeroRoom.astro writes into the page. */
interface HeroSeries { id: string; room: string; lettering: string }

/** Sent on the room when another series is in it, for the exhibit's scene. */
export const SERIES_CHANGE = 'series-change';

const ARRIVE = { duration: 400, easing: 'cubic-bezier(0.22,1,0.36,1)' };

onPage(() => {
  const home = document.querySelector<HTMLElement>('[data-home]');
  if (!home) return;
  const bar = document.querySelector<HTMLElement>('.bar')!;
  const root = document.documentElement;
  const stop = new AbortController();
  const { signal } = stop;

  const island = home.querySelector('[data-hero-series]');
  const all: HeroSeries[] = island ? JSON.parse(island.textContent!) : [];
  const buttons = [...home.querySelectorAll<HTMLElement>('[data-choose-series]')];
  const element = home.querySelector<HTMLElement>('[data-stage]');
  const stage = element ? stageOf(element) : undefined;
  let shown = all[0]?.id;

  function change(id: string): void {
    const next = all.find(series => series.id === id);
    if (!next || id === shown) return;
    shown = id;
    // Registered colors with a transition, so every painted surface moves together (shell.css).
    root.style.setProperty('--room', next.room);
    root.style.setProperty('--deep', next.lettering);
    stage?.showSeries(id);
    for (const button of buttons) button.ariaPressed = String(button.dataset.chooseSeries === id);
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    for (const part of home!.querySelectorAll<HTMLElement>('[data-of]')) {
      part.hidden = part.dataset.of !== id;
      if (!part.hidden && !calm) part.animate({ opacity: [0, 1] }, ARRIVE);
    }
    home!.dispatchEvent(new Event(SERIES_CHANGE));
  }

  for (const button of buttons) {
    const id = button.dataset.chooseSeries!;
    button.addEventListener('click', () => {
      change(id);
      // Where the names are a row that scrolls sideways, the chosen one comes fully into it.
      const row = button.parentElement!;
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      row.scrollTo({ left: button.offsetLeft - (row.clientWidth - button.offsetWidth) / 2, behavior: calm ? 'instant' : 'smooth' });
    }, { signal });
    // The picture is on its way before the button is pressed.
    for (const sign of ['pointerenter', 'focus']) button.addEventListener(sign, () => stage?.prepare(id), { signal, once: true });
  }

  const paintBar = () => bar.toggleAttribute('data-paper', home.getBoundingClientRect().bottom <= bar.offsetHeight / 2);
  addEventListener('scroll', paintBar, { signal, passive: true });
  addEventListener('resize', paintBar, { signal });
  paintBar();

  return () => {
    stop.abort();
    bar.removeAttribute('data-paper');
  };
});
