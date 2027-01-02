// The one scroll-locked scene of the site. The browser holds the room in place by itself (it is sticky,
// see home.css) and this ties what happens in it to the scroll. GSAP only moves numbers from 0 to 1;
// what they mean is in home.css, which also has the version without the scene.
import { stageOf } from './can-stage.ts';
import { SERIES_CHANGE } from './hero.ts';
import { onPage } from './lifecycle.ts';

// The same conditions as in home.css, word for word: a browser that does not know one of them shows the stills.
const SCENE = '(scripting: enabled) and (prefers-reduced-motion: no-preference) and (min-width: 960px) and (min-height: 560px), '
  + '(scripting: enabled) and (prefers-reduced-motion: no-preference) and (max-width: 959px) and (orientation: portrait)';
const NARROW = '(max-width: 959px)';
/** The smallest room, in px, in which a phone's first screen and captions fit without touching. */
const LEAST = { width: 360, height: 636 };   // the height as in home.css, where --skip is

// The scene's own clock, in window heights of scrolling. The length is set in home.css.
const LENGTH = 2.25;
const CAPTIONS = { from: 0.95, to: 1.95, arrive: 0.22, leave: 0.13 };
/** On a phone the sentence about MITIN has the captions' place first, once the words of the first screen have left it. */
const SENTENCE = { from: 0.35, to: 0.95 };
const TURN = 20;   // degrees the can turns with the scroll, from the start of the scene to its end

onPage(() => {
  const home = document.querySelector<HTMLElement>('[data-home]');
  const skip = home?.querySelector<HTMLAnchorElement>('[data-skip-scene]');
  if (!home || !skip) return;
  const pin = home.querySelector<HTMLElement>('[data-pin]')!;
  const hero = home.querySelector<HTMLElement>('.hero')!;
  const element = home.querySelector<HTMLElement>('[data-stage]');
  const stage = element ? stageOf(element) : undefined;
  const wanted = matchMedia(SCENE);
  const stop = new AbortController();
  const { signal } = stop;
  let end: (() => void) | undefined;
  let begun = false;
  let restart: (() => void) | undefined;
  let failed = false;
  let judged = 0;
  let high = 0;
  let small = false;
  let lettersIn = false;

  skip.addEventListener('click', event => {
    const next = document.getElementById(skip.hash.slice(1));
    if (!next) return;
    event.preventDefault();
    next.scrollIntoView({ behavior: 'instant', block: 'start' });
    next.tabIndex = -1;   // a heading cannot take the focus otherwise
    next.focus({ preventScroll: true });
  }, { signal });

  /** Whether the visitor has set wider letters. The site sets none on its running text. */
  const widened = () => parseFloat(getComputedStyle(hero.querySelector('.lead p')!).letterSpacing) > 0;

  /**
   * Shows the stills in a phone window too small for the scene. Asked again only when the width changes:
   * the browser's bars come and go while the page scrolls, and the page must not change under the finger.
   * The room's own height follows the window with the bars showing.
   * And it shows them where the first screen's words are higher than the room, as with the wider lines a visitor may
   * set: held in place, its lower end could never be reached. This is asked again when their height changes, and not
   * before the fonts are in: the letters that stand in for them may take a line more, and the page would change twice.
   * With wider letters it is asked at once, for a font may also never answer, and the buttons would be out of reach till then.
   */
  function judge(): void {
    if (innerWidth === judged && hero.offsetHeight === high) return;
    high = hero.offsetHeight;
    const before = 'stills' in home!.dataset;
    delete home!.dataset.stills;
    if (innerWidth !== judged) {
      judged = innerWidth;
      small = matchMedia(NARROW).matches && (innerWidth < LEAST.width || pin.offsetHeight < LEAST.height);
    }
    // The room below the words, for the way past the exhibit, they may take up a little.
    const crowded = (lettersIn || widened()) && wanted.matches && hero.offsetHeight - parseFloat(getComputedStyle(hero).paddingBottom) > pin.offsetHeight + 1;
    if (failed || small || crowded) home!.dataset.stills = '';
    if (before !== ('stills' in home!.dataset)) restart?.();
    start();
  }

  async function begin(): Promise<void> {
    if (begun || !wanted.matches || 'stills' in home!.dataset) return;
    begun = true;
    const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
    if (signal.aborted) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    const run = () => {
      media.revert();
      media.add({ scene: SCENE, narrow: NARROW }, ({ conditions }) => {
        if (!conditions?.scene || 'stills' in home!.dataset) return;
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
            onUpdate: ({ progress }) => stage?.leanBy(progress * TURN),
          },
        });
        // The headline goes out of sight only: a screen reader keeps the page's heading. What can be
        // pressed goes altogether.
        scene.to('h1', { opacity: 0, duration: 0.32, ease: 'power1.in' }, 0);
        scene.to('[data-leaves]:not(h1)', { autoAlpha: 0, duration: 0.32, ease: 'power1.in' }, 0);
        scene.to(conditions.narrow ? 'h1' : '[data-leaves]', { y: -32, duration: 0.32, ease: 'power1.in' }, 0);
        scene.fromTo('.hero', { '--t': 0 }, { '--t': 1, duration: 0.75, ease: 'power2.inOut' }, 0.05);
        const lettering = shown.querySelector('[data-lettering]');
        scene.set(lettering, { visibility: 'visible' }, 0.42);
        scene.fromTo(lettering, { '--here': 0 }, { '--here': 1, duration: 0.4, ease: 'power2.out' }, 0.42);
        if (conditions.narrow) {
          const sentence = home!.querySelector('[data-caption="sentence"]');
          scene.fromTo(sentence, { '--here': 0 }, { '--here': 1, duration: CAPTIONS.arrive, ease: 'power2.out' }, SENTENCE.from);
          scene.to(sentence, { '--here': 0, duration: CAPTIONS.leave }, SENTENCE.to - CAPTIONS.leave);
        }
        captions.forEach((caption, i) => {
          const at = CAPTIONS.from + i * step;
          scene.fromTo(caption, { '--here': 0 }, { '--here': 1, duration: CAPTIONS.arrive, ease: 'power2.out' }, at);
          // On a phone they share one place, so each makes way for the next.
          if (conditions.narrow && i < captions.length - 1) scene.to(caption, { '--here': 0, duration: CAPTIONS.leave }, at + step - CAPTIONS.leave);
        });
        scene.set({}, {}, LENGTH);
        return () => stage?.leanBy(0);
      }, home!);
    };
    run();
    restart = run;
    // Another series has another name and other captions.
    home!.addEventListener(SERIES_CHANGE, run, { signal });
    end = () => media.revert();
  }

  // Without GSAP the room must not stay locked: the stills show instead.
  const start = () => void begin().catch(() => {
    failed = true;
    home.dataset.stills = '';
  });
  const judgeAfresh = () => {
    high = 0;
    judge();
  };
  wanted.addEventListener('change', judgeAfresh, { signal });
  addEventListener('resize', judge, { signal });
  judge();
  // Also once it is certain that a font does not come. What the first screen is drawn with then stays.
  void document.fonts.ready.then(() => {
    if (signal.aborted) return;
    lettersIn = true;
    judgeAfresh();
  });
  const grown = new ResizeObserver(judge);
  grown.observe(hero);

  return () => {
    grown.disconnect();
    stop.abort();
    end?.();
  };
});
