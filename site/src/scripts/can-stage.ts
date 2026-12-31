// The can on its wall: the design buttons, the turn buttons, and the 3D viewer that takes the
// still picture's place. The only file that connects can.js to a page.
import { onPage } from './lifecycle.ts';

/** One entry of the JSON that CanStage.astro writes into every stage. */
interface Shown {
  /** "<series>-<design>" */
  id: string;
  series: string;
  design: number;
  /** The address of the original picture. */
  file: string;
  alt: string;
  width: number;
  height: number;
}
/** `cx` to `profile` are the measurements can.js needs, from data/cans.json. */
export interface CutOut extends Shown { view: 'cutout'; profile: number[]; [measurement: string]: unknown }
/** The lineup photo, cut into `columns` equal parts. `column` counts from 0. */
export interface LineupCrop extends Shown { view: 'lineup-crop'; column: number; columns: number }
export type Design = CutOut | LineupCrop;

type Viewer = Awaited<ReturnType<typeof import('./can.js')['mountCan']>>;

const SETTLE = 850;      // ms. Starting WebGL earlier would make the page change and the repaint stutter.
const NEAR = '200px';
const TURN = { rest: -14, step: 10, limit: 20 };   // degrees
const DISSOLVE = 200;    // ms, a little longer than can.js takes to change the can at once
const FOLLOW = 420;       // ms. How long the can takes to catch up with the scroll.

export type Stage = ReturnType<typeof newStage>;
const running = new Map<Element, Stage>();

/**
 * The stage of an element, for a page script that changes its series or turns its can. It starts one that
 * has not started: a script may ask before this file has had its turn on the page (see lifecycle.ts). An
 * element keeps its one stage for as long as the page is there.
 */
export function stageOf(element: HTMLElement): Stage {
  const stage = running.get(element) ?? newStage(element);
  running.set(element, stage);
  return stage;
}

function newStage(stage: HTMLElement) {
  const still = stage.querySelector<HTMLImageElement>('[data-still]')!;
  const box = stage.querySelector<HTMLElement>('[data-viewer]')!;
  const groups = [...stage.querySelectorAll<HTMLElement>('[data-designs-of]')];
  const turnButtons = [...stage.querySelectorAll<HTMLButtonElement>('[data-turn]')];
  const designs: Design[] = JSON.parse(stage.querySelector('[data-designs]')!.textContent!);
  const cutOuts = designs.filter(({ view }) => view === 'cutout');

  let chosen = designs.find(({ id }) => id === stage.dataset.can)!;
  let inStill = chosen;               // the design the still shows, which may be out of sight
  let viewer: Viewer | undefined;
  let lost = false;                   // the browser took the WebGL context away
  let stopped = false;
  // Counts the turn buttons only. A drag springs back when it is let go, so it is not noted here.
  let yaw = TURN.rest;
  let lean = 0;                       // what the page adds to it

  const clampYaw = (degrees: number) => Math.max(-TURN.limit, Math.min(TURN.limit, degrees));
  const pose = () => ({ yaw: clampYaw(yaw + lean) });
  const canTurn = () => viewer !== undefined && !lost && chosen.view === 'cutout';

  /** Shows the 3D can, or the still when `on` is false. */
  function show3d(on: boolean): void {
    stage.toggleAttribute('data-3d', on);
    for (const button of turnButtons) button.disabled = !on;
  }

  function fillStill(design: Design): void {
    inStill = design;
    still.removeAttribute('srcset');
    still.src = design.file;
    still.alt = design.alt;
    still.dataset.view = design.view;
    still.style.setProperty('--ratio', String(design.width / design.height));
    if (design.view === 'cutout') return;
    still.style.setProperty('--column', String(design.column));
    still.style.setProperty('--columns', String(design.columns));
  }

  /** Puts the chosen design on show as soon as its picture is here. A later choice wins. */
  async function show(): Promise<void> {
    const design = chosen;
    // Another series: its still at once, and the 3D can when that is ready.
    const otherSeries = design.series !== inStill.series;
    if (otherSeries) {
      await loaded(design.file);
      if (stopped || design !== chosen) return;
      fillStill(design);
      show3d(false);
    }
    let drawn = canTurn();
    if (!drawn) for (const button of turnButtons) button.disabled = true;
    // Out of sight there is nothing to fade from.
    const duration = stage.hasAttribute('data-3d') ? undefined : 0;
    await Promise.all([
      design !== inStill && loaded(design.file),
      drawn && viewer!.setCan(design.id, { duration }).catch(() => { drawn = false; }),
    ]);
    // Behind the still can.js dissolves the last can, which must not be seen on the new wall.
    if (otherSeries && drawn) await new Promise(resolve => setTimeout(resolve, DISSOLVE));
    if (stopped || design !== chosen) return;
    if (design !== inStill) fillStill(design);
    show3d(drawn && canTurn());
  }

  function choose(design: Design): void {
    chosen = design;
    stage.dataset.can = design.id;
    for (const group of groups) {
      group.hidden = group.dataset.designsOf !== design.series;
      for (const button of group.querySelectorAll<HTMLElement>('[data-design]')) {
        button.ariaPressed = String(!group.hidden && Number(button.dataset.design) === design.design);
      }
    }
    void show();
  }

  function turn(way: number): void {
    yaw = clampYaw(yaw + way * TURN.step);
    stage.dataset.yaw = String(yaw);
    void viewer?.setPose(pose());
  }

  stage.addEventListener('click', ({ target }) => {
    const button = (target as Element).closest<HTMLElement>('[data-design], [data-turn]');
    if (!button) return;
    if (button.dataset.turn) turn(Number(button.dataset.turn));
    else choose(designs.find(({ series, design }) => series === chosen.series && design === Number(button.dataset.design))!);
  });

  const firstOf = (series: string) => {
    const own = designs.filter(design => design.series === series);
    return own.find(({ view }) => view === 'cutout') ?? own[0];
  };

  return {
    element: stage,
    hasCutOut: cutOuts.length > 0,

    /** Shows another of the stage's series, from its first design. */
    showSeries(series: string): void {
      const design = firstOf(series);
      if (!design || series === chosen.series) return;
      stage.dataset.series = series;
      stage.ariaLabel = groups.find(({ dataset }) => dataset.designsOf === series)?.dataset.label ?? null;
      choose(design);
    },

    /** Fetches the picture a series starts with, so that it is there when the series is chosen. */
    prepare(series: string): void {
      const design = firstOf(series);
      if (design) void loaded(design.file);
    },

    /** Turns the can by some degrees on top of the turn buttons, within the same limit. */
    leanBy(degrees: number): void {
      lean = degrees;
      void viewer?.setPose(pose(), { duration: FOLLOW });
    },

    async mount(): Promise<void> {
      const { mountCan } = await import('./can.js');
      if (stopped) return;
      const made = await mountCan(box, {
        cansUrl: cutOuts,
        imageBase: '',
        can: (chosen.view === 'cutout' ? chosen : cutOuts[0])!.id,
        lighting: 'pop',              // made for strong wall colors
        idle: false,
        restYaw: pose().yaw,
        fit: 0.77,                    // the can comes out as large as in the still (.viewer in stage.css)
        shadow: false,                // the stage has one, for the still as well (stage.css)
        label: (_: string, { alt }: CutOut) => alt,
      });
      // The page was left while the viewer was starting.
      if (stopped) return made.dispose();
      if (!made.supported) return;
      viewer = made;
      made.canvas!.addEventListener('webglcontextlost', () => { lost = true; void show(); });
      made.canvas!.addEventListener('webglcontextrestored', () => { lost = false; void show(); });
      void viewer.setPose(pose(), { duration: 0 });   // the page may have scrolled meanwhile
      await show();
    },

    stop(): void {
      stopped = true;
      viewer?.dispose();
      viewer = undefined;
      show3d(false);
    },
  };
}

/** Resolves when the picture can be shown without a gap, or cannot be loaded at all. */
async function loaded(address: string): Promise<void> {
  const picture = new Image();
  picture.src = address;
  await picture.decode().catch(() => {});
}

export function startStages(): () => void {
  const stages = [...document.querySelectorAll<HTMLElement>('[data-stage]')].map(stageOf);

  // A page gets one WebGL context, so the first stage near the screen has the viewer for as long as
  // the page is open. Any other stage keeps its still, and its design buttons work all the same.
  const near = new IntersectionObserver(entries => {
    const first = entries.find(({ isIntersecting }) => isIntersecting);
    if (!first) return;
    near.disconnect();
    // If the viewer's code cannot be loaded, the still simply stays.
    stages.find(({ element }) => element === first.target)?.mount().catch(() => {});
  }, { rootMargin: NEAR });

  const timer = setTimeout(() => {
    // can.js asks for the context itself, before it loads three.js, and gives up without one.
    if (!('WebGL2RenderingContext' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (const { element, hasCutOut } of stages) if (hasCutOut) near.observe(element);
  }, SETTLE);

  return () => {
    clearTimeout(timer);
    near.disconnect();
    for (const stage of running.values()) stage.stop();
    running.clear();
  };
}

onPage(startStages);
