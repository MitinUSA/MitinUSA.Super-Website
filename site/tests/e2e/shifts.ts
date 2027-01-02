// What jumps on a page without the visitor having done anything, as a number: the part of the window that moved,
// times how far it moved as a part of the window's longer side. Under 0.1 counts as good.
import type { Page } from '@playwright/test';
import { BROWSER } from './browser.ts';

declare global { interface Window { shifts: { value: number; at: number; what: string }[]; paintedAt?: number } }

/** When the page was first painted with something on it, or nothing yet. Runs in the page. */
const painted = () => window.paintedAt ?? performance.getEntriesByName('first-contentful-paint')[0]?.startTime;
/** The visitor sees the page. After watchShifts. */
export const firstPaint = (page: Page) => page.waitForFunction(painted);

/** Chromium measures it itself. */
function observe(): void {
  window.shifts = [];
  type Shift = PerformanceEntry & { value: number; hadRecentInput: boolean; sources: { node?: Node }[] };
  new PerformanceObserver(list => {
    for (const { value, hadRecentInput, sources } of list.getEntries() as Shift[]) {
      if (!hadRecentInput) window.shifts.push({ value, at: scrollY, what: sources.map(({ node }) => (node as HTMLElement)?.outerHTML?.slice(0, 80) ?? node?.textContent).join(' | ') });
    }
  }).observe({ type: 'layout-shift', buffered: true });
}

/**
 * The same by hand, for a browser that has no such observer (Firefox and WebKit): where every element and every text
 * stands, read on every frame, and compared with the frame before. As in Chromium, 3 px is a movement, a scroll and a
 * transform are none, and neither is what was not there before. shifts.spec.ts holds the two against each other. On
 * the site's pages they agree too, but for one thing: where a heading breaks anew, Chromium also counts the way of the
 * empty space between its words, which nobody sees, and comes to more.
 */
function compareFrames(bySight: boolean): void {
  window.shifts = [];
  interface Place { x: number; y: number; w: number; h: number; fixed: boolean }
  const CELL = 4;
  const range = document.createRange();
  let before = new Map<Node, Place>(), scrolled = [0, 0], drawn: number | undefined;
  const unpainted: (Window['shifts'][number] & { when: number })[] = [];

  /** Where layout puts an element on the page, or in the window if it is fixed there. No transform is in these numbers. */
  function place(el: HTMLElement): Place {
    let [x, y] = [el.offsetLeft, el.offsetTop], last = el;
    for (let up = el.offsetParent as HTMLElement | null; up; up = up.offsetParent as HTMLElement | null) {
      x += up.offsetLeft + up.clientLeft;
      y += up.offsetTop + up.clientTop;
      last = up;
    }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight, fixed: last !== document.body && getComputedStyle(last).position === 'fixed' };
  }
  const sticks = (node: Node) => {
    for (let el = node instanceof Element ? node : node.parentElement; el; el = el.parentElement) if (getComputedStyle(el).position === 'sticky') return true;
    return false;
  };

  function frame(): void {
    requestAnimationFrame(frame);
    if (!document.body) return;
    const now = new Map<Node, Place>(), scroll = [scrollX, scrollY];
    const inWindow = ({ x, y, w, h, fixed }: Place, [sx, sy]: number[]) => {
      const [left, top] = fixed ? [x, y] : [x - sx!, y - sy!];
      return { l: Math.max(0, left), r: Math.min(innerWidth, left + w), t: Math.max(0, top), b: Math.min(innerHeight, top + h) };
    };
    for (const el of document.body.querySelectorAll<HTMLElement>('*')) {
      if (!(el instanceof HTMLElement) || !el.checkVisibility({ visibilityProperty: true })) continue;
      const own = place(el);
      if (own.w && own.h) now.set(el, own);
      for (const text of el.childNodes) {
        if (!(text instanceof Text) || !text.data.trim()) continue;
        range.selectNodeContents(text);
        // Against its element, so that a transform falls out of it.
        const box = range.getBoundingClientRect(), around = el.getBoundingClientRect();
        if (box.width && box.height) now.set(text, { ...own, x: own.x + box.left - around.left, y: own.y + box.top - around.top, w: box.width, h: box.height });
      }
    }
    const wide = Math.ceil(innerWidth / CELL), cells = new Uint8Array(wide * Math.ceil(innerHeight / CELL));
    const moved: Node[] = [];
    let farthest = 0;
    for (const [node, to] of now) {
      const from = before.get(node);
      if (!from) continue;
      const [dx, dy] = [to.x - from.x, to.y - from.y];
      const [sx, sy] = to.fixed ? [0, 0] : [scroll[0]! - scrolled[0]!, scroll[1]! - scrolled[1]!];
      // On the page and in the window: what sticks moves in one of the two when the page is scrolled, and at its ends in both.
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 3 || Math.max(Math.abs(dx - sx), Math.abs(dy - sy)) < 3) continue;
      if ((sx || sy) && sticks(node)) continue;
      const parts = [inWindow(from, scrolled), inWindow(to, scroll)].filter(({ l, r, t, b }) => r > l && b > t);
      if (!parts.length) continue;
      moved.push(node);
      farthest = Math.max(farthest, Math.abs(dx - sx), Math.abs(dy - sy));
      for (const { l, r, t, b } of parts) {
        for (let row = Math.floor(t / CELL); row < b / CELL; row++) cells.fill(1, row * wide + Math.floor(l / CELL), row * wide + Math.ceil(r / CELL));
      }
    }
    if (moved.length) {
      const share = cells.reduce((sum, cell) => sum + cell, 0) / cells.length;
      unpainted.push({
        value: share * Math.min(1, farthest / Math.max(innerWidth, innerHeight)), at: scrollY, when: performance.now(),
        what: moved.slice(0, 5).map(node => node instanceof Element ? node.outerHTML.slice(0, 80) : node.textContent).join(' | '),
      });
    }
    // WebKit does not report the first paint of a page on which all text waits for its font, though it draws that text
    // in other letters. So there it is the first frame that had something on it and its styles, once the next one comes.
    if (bySight) {
      window.paintedAt ??= drawn;
      if (now.size && [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].every(({ sheet }) => sheet)) drawn ??= performance.now();
    }
    // What moved before the page was first painted, such as when its styles came, nobody saw.
    const since = bySight ? window.paintedAt : performance.getEntriesByName('first-contentful-paint')[0]?.startTime;
    if (since !== undefined) window.shifts.push(...unpainted.splice(0).filter(({ when }) => when > since));
    [before, scrolled] = [now, scroll];
  }
  requestAnimationFrame(frame);
}

/** Notes everything that moves without the visitor having done anything. Before the page is opened. */
export const watchShifts = (page: Page, byHand = BROWSER !== 'chromium') =>
  byHand ? page.addInitScript(compareFrames, BROWSER === 'webkit') : page.addInitScript(observe);
/**
 * The sum of all of them. Browsers count only the worst few seconds, so this is the stricter number. No number, which
 * passes no test, when the page was never painted: nothing was measured then.
 */
export const moved = async (page: Page) => await page.evaluate(painted) === undefined ? NaN
  : page.evaluate(() => window.shifts.reduce((sum, { value }) => sum + value, 0));
export const told = async (page: Page, when: string) => `${when}: ${JSON.stringify(await page.evaluate(() => window.shifts), null, 1)}`;
