// The one scroll-locked scene of the site. The browser holds the room in place by itself (it is sticky,
// see home.css) and this ties what happens in it to the scroll. GSAP only moves numbers from 0 to 1;
// what they mean is in home.css, which also has the version without the scene.
import { stageOf } from './can-stage.ts';
import { SERIES_CHANGE } from './hero.ts';
import { onPage } from './lifecycle.ts';

// The same conditions as in home.css.
const SCENE = '(prefers-reduced-motion: no-preference) and (min-width: 960px) and (min-height: 560px), '
  + '(prefers-reduced-motion: no-preference) and (max-width: 959px) and (orientation: portrait)';
const NARROW = '(max-width: 959px)';

// The scene's own clock, in window heights of scrolling. The length is set in home.css.
const LENGTH = 2.25;
const CAPTIONS = { from: 0.95, to: 1.95, arrive: 0.22, leave: 0.13 };
const TURN = 20;   // degrees the can turns with the scroll, from the start of the scene to its end

onPage(() => {
  const home = document.querySelector<HTMLElement>('[data-home]');
  const skip = home?.querySelector<HTMLAnchorElement>('[data-skip-scene]');
  if (!home || !skip) return;
  const pin = home.querySelector<HTMLElement>('[data-pin]')!;
  const element = home.querySelector('[data-stage]');
  const stage = element ? stageOf(element) : undefined;
  const wanted = matchMedia(SCENE);
  const stop = new AbortController();
  const { signal } = stop;
  let end: (() => void) | undefined;
  let begun = false;

  skip.addEventListener('click', event => {
    const next = document.getElementById(skip.hash.slice(1));
    if (!next) return;
    event.preventDefault();
    next.scrollIntoView({ behavior: 'instant', block: 'start' });
    next.focus({ preventScroll: true });
  }, { signal });

  async function begin(): Promise<void> {
    if (begun || !wanted.matches) return;
    begun = true;
    const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
    if (signal.aborted) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    const run = () => {
      media.revert();
      media.add({ scene: SCENE, narrow: NARROW }, ({ conditions }) => {
        if (!conditions?.scene) return;
        const shown = home!.querySelector<HTMLElement>('[data-exhibit]:not([hidden])')!;
        const captions = [...shown.querySelectorAll('[data-caption]')];
        const step = (CAPTIONS.to - CAPTIONS.from) / captions.length;

        const scene = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: home,
            start: 'top top',
            end: () => `+=${home!.offsetHeight - pin.offsetHeight}`,
            scrub: true,
            onUpdate: ({ progress }) => {
              stage?.leanBy(progress * TURN);
              home!.toggleAttribute('data-in-exhibit', progress * LENGTH > 0.3);
            },
          },
        });
        // The headline goes out of sight only: a screen reader keeps the page's heading. What can be
        // pressed goes altogether.
        scene.to('h1', { opacity: 0, duration: 0.32, ease: 'power1.in' }, 0);
        scene.to('[data-leaves]:not(h1)', { autoAlpha: 0, duration: 0.32, ease: 'power1.in' }, 0);
        scene.to(conditions.narrow ? 'h1' : '[data-leaves]', { y: -32, duration: 0.32, ease: 'power1.in' }, 0);
        scene.fromTo('.hero', { '--t': 0 }, { '--t': 1, duration: 0.75, ease: 'power2.inOut' }, 0.05);
        scene.fromTo(shown.querySelector('[data-lettering]'), { '--here': 0 }, { '--here': 1, duration: 0.4, ease: 'power2.out' }, 0.42);
        captions.forEach((caption, i) => {
          const at = CAPTIONS.from + i * step;
          scene.fromTo(caption, { '--here': 0 }, { '--here': 1, duration: CAPTIONS.arrive, ease: 'power2.out' }, at);
          // On a phone they share one place, so each makes way for the next.
          if (conditions.narrow && i < captions.length - 1) scene.to(caption, { '--here': 0, duration: CAPTIONS.leave }, at + step - CAPTIONS.leave);
        });
        scene.set({}, {}, LENGTH);
        return () => {
          stage?.leanBy(0);
          home!.removeAttribute('data-in-exhibit');
        };
      }, home!);
    };
    run();
    // Another series has another name and other captions.
    home!.addEventListener(SERIES_CHANGE, run, { signal });
    end = () => media.revert();
  }

  // Without GSAP the room must not stay locked: the stills show instead.
  const start = () => void begin().catch(() => { home.dataset.stills = ''; });
  wanted.addEventListener('change', start, { signal });
  start();

  return () => {
    stop.abort();
    end?.();
  };
});
