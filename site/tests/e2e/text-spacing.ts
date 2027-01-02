// What wider spacing takes away from a page: letters cut off, covered or on top of each other, controls that can
// no longer be pressed, and a page that scrolls sideways (WCAG 2.2, 1.4.12).
import { expect, type BrowserContext, type Page } from '@playwright/test';
import { open, type PageType } from './pages.ts';

/** What a visitor may set for easier reading, and no text may be lost by it. */
export const TEXT_SPACING = '* { letter-spacing: .12em !important; word-spacing: .16em !important; line-height: 1.5 !important; } p { margin-bottom: 2em !important; }';

export interface Look {
  /** Only what is in here, such as an open menu. */
  within?: string;
  /** Without scrolling, where the scroll changes what is there. */
  still?: boolean;
}
export interface Loss {
  kind: 'gone' | 'cut off' | 'covered' | 'on a picture' | 'off its ground' | 'on other text' | 'not pressable' | 'field too low' | 'scrolls sideways';
  /** The text it is about, and its letters that are lost. */
  text: string;
  letters: string;
  /** How far, in px. For "covered" and "on a picture" the part of the letter, in hundredths. */
  by: number;
  /** What cuts it off, covers it or stands in the same place. */
  what: string;
  /** Lettering that only repeats a heading for the eye. Other text hidden from screen readers counts as any text. */
  decoration: boolean;
}

/**
 * Runs in the page. The first call notes every letter that can be seen and every control that can be pressed. The
 * second compares, and returns what is worse than at the first. A letter is where its ink is, not its line's box.
 */
function compare({ within, still }: Look): Loss[] {
  type Box = { l: number; r: number; t: number; b: number };
  type Letter = Box & { piece: Piece; at: number; sign: string; line: number; cut: number; cutBy: string; off: number; covered: number; cover: string; onPicture: number; picture: string };
  type Piece = { node: Text; el: HTMLElement; letters: Letter[]; layer: Element | null; decoration: boolean };
  type Pair = { a: Letter; b: Letter; by: number };
  type Seen = { pieces: Map<Text, Piece>; pairs: Map<string, Pair>; controls: Map<HTMLElement, string>; fields: Map<Element, number>; sideways: number };
  const kept = window as unknown as { seenBefore?: Seen; numbers?: Map<Node, number> };

  const scope = within ? document.querySelector<HTMLElement>(within)! : document.body;
  const root = document.documentElement;
  const [width, height] = [root.clientWidth, innerHeight];
  const startedAt = scrollY;
  const styles = new Map<Element, CSSStyleDeclaration>();
  const style = (el: Element) => styles.get(el) ?? styles.set(el, getComputedStyle(el)).get(el)!;
  const visible = (el: Element) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const name = (el: Element) => el.tagName.toLowerCase() + (el.id && `#${el.id}`) + [...el.classList].map(one => `.${one}`).join('');
  const scrolls = (overflow: string) => overflow === 'auto' || overflow === 'scroll';
  const up = function* (el: Element | null) { for (; el; el = el.parentElement) yield el; };

  /** A color's opacity: "rgba(0, 0, 0, .5)", "color(srgb 0 0 0 / .5)", or one without, which is opaque. */
  const opacity = (color: string) => color === 'transparent' ? 0 : Number(color.match(/^rgba\(.*,\s*([\d.]+)\)$|\/\s*([\d.]+)\)$/)?.slice(1).find(Boolean) ?? 1);

  const pen = document.createElement('canvas').getContext('2d')!;
  const inks = new Map<string, Box>();
  /** Where a letter's ink is, from the left and the bottom of its box. */
  function ink(el: Element, sign: string): Box {
    const { fontStyle, fontWeight, fontSize, fontFamily } = style(el);
    const font = `${fontStyle} ${fontWeight} ${fontSize} ${fontFamily}`, key = font + sign;
    if (!inks.has(key)) {
      pen.font = font;
      const m = pen.measureText(sign);
      inks.set(key, { l: -m.actualBoundingBoxLeft, r: m.actualBoundingBoxRight, t: -m.fontBoundingBoxDescent - m.actualBoundingBoxAscent, b: m.actualBoundingBoxDescent - m.fontBoundingBoxDescent });
    }
    return inks.get(key)!;
  }
  const range = document.createRange();
  function place(node: Text, at: number): { box: Box; top: number; empty: boolean } {
    range.setStart(node, at);
    range.setEnd(node, at + 1);
    const { left, top, bottom, width, height } = range.getBoundingClientRect();
    const { l, r, t, b } = ink(node.parentElement!, node.data[at]!);
    return { box: { l: left + l, r: left + r, t: bottom + t, b: bottom + b }, top, empty: !width && !height };
  }

  /** The boxes that cut off what reaches past them, from this element up, and the window for what is fixed to it. */
  const cutters = new Map<Element, (Element | 'window')[]>();
  function cuttersOf(from: Element): (Element | 'window')[] {
    if (cutters.has(from)) return cutters.get(from)!;
    const all: (Element | 'window')[] = [];
    for (let el: Element | null = from; el && el !== document.body && el !== root;) {
      const { display, position, overflowX, overflowY } = style(el);
      if (!['inline', 'contents'].includes(display) && (overflowX !== 'visible' || overflowY !== 'visible')) all.push(el);
      if (position === 'fixed') { all.push('window'); break; }
      el = position === 'absolute' ? (el as HTMLElement).offsetParent : el.parentElement;
    }
    cutters.set(from, all);
    return all;
  }
  /** How much of a letter is cut off, and by what. What a scroll brings into sight is not. */
  function cutOff(el: Element, box: Box): [number, string] {
    let [by, what] = [0, ''];
    const past = (px: number, edge: string) => { if (px > by) [by, what] = [px, edge]; };
    let { l, r, t, b } = box, fixed = false;
    for (const cutter of cuttersOf(el)) {
      if (cutter === 'window') {
        fixed = true;
        past(-t, 'the window, top');
        past(b - height, 'the window, bottom');
        continue;
      }
      const { left, top } = cutter.getBoundingClientRect(), { overflowX, overflowY } = style(cutter);
      const [x, y] = [left + cutter.clientLeft, top + cutter.clientTop];
      if (scrolls(overflowX) && cutter.scrollWidth > cutter.clientWidth) {
        past(x - cutter.scrollLeft - l, `${name(cutter)}, left`);
        [l, r] = [x, x + cutter.clientWidth];
      } else if (overflowX !== 'visible') {
        past(x - l, `${name(cutter)}, left`);
        past(r - x - cutter.clientWidth, `${name(cutter)}, right`);
      }
      if (scrolls(overflowY) && cutter.scrollHeight > cutter.clientHeight) {
        past(y - cutter.scrollTop - t, `${name(cutter)}, top`);
        [t, b] = [y, y + cutter.clientHeight];
      } else if (overflowY !== 'visible') {
        past(y - t, `${name(cutter)}, top`);
        past(b - y - cutter.clientHeight, `${name(cutter)}, bottom`);
      }
    }
    past(-l, 'the window, left');
    past(r - width, 'the window, right');
    if (!fixed) past(-t - scrollY, "the page's top");
    return [by, what];
  }
  /** The nearest box with a color of its own, unless what is behind that has the same one. */
  function ground(el: Element): Element | undefined {
    const [own, behind] = [...up(el)].filter(one => opacity(style(one).backgroundColor) > 0);
    return own && own !== document.body && !scrolls(style(own).overflowY) && behind && style(own).backgroundColor !== style(behind).backgroundColor ? own : undefined;
  }

  // Every letter that can be seen.
  const pieces = new Map<Text, Piece>();
  const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode as Text, el = node.parentElement!;
    // Words for a screen reader alone, and the link that is out of sight until it has the focus.
    if (!node.data.trim() || !visible(el) || el.closest('.skip') || [...up(el)].some(one => style(one).clipPath.startsWith('inset(50%'))) continue;
    const piece: Piece = {
      node, el, letters: [], decoration: el.closest('[data-lettering]') !== null,
      layer: [...up(el)].find(one => ['fixed', 'sticky'].includes(style(one).position) && !one.matches('[data-pin]')) ?? null,
    };
    const own = ground(el)?.getBoundingClientRect();
    for (let at = 0; at < node.length; at++) {
      if (!node.data[at]!.trim()) continue;
      const { box, top, empty } = place(node, at);
      if (empty) continue;
      const [cut, cutBy] = cutOff(el, box);
      const off = own ? Math.max(own.left - box.l, box.r - own.right, own.top - box.t, box.b - own.bottom) : 0;
      piece.letters.push({ ...box, piece, at, sign: node.data[at]!, line: Math.round(top), cut, cutBy, off, covered: 0, cover: '', onPicture: 0, picture: '' });
    }
    pieces.set(node, piece);
  }

  // Letters on letters. What is fixed to the window lies over other text at any one moment, and the scroll brings that out again.
  const numbers = kept.numbers ??= new Map();
  const number = (node: Node) => numbers.get(node) ?? numbers.set(node, numbers.size).get(node)!;
  const pairs = new Map<string, Pair>();
  const squares = new Map<string, Letter[]>();
  for (const a of [...pieces.values()].flatMap(({ letters }) => letters)) {
    if (a.cut > 1) continue;
    for (let x = Math.floor(a.l / 64); x <= Math.floor(a.r / 64); x++) for (let y = Math.floor(a.t / 64); y <= Math.floor(a.b / 64); y++) {
      const square = squares.get(`${x} ${y}`) ?? squares.set(`${x} ${y}`, []).get(`${x} ${y}`)!;
      for (const b of square) {
        const by = Math.min(a.r - b.l, b.r - a.l, a.b - b.t, b.b - a.t);
        if (by > 1 && a.piece.layer === b.piece.layer) pairs.set([a, b].map(({ piece, at }) => `${number(piece.node)}:${at}`).sort().join(' '), { a, b, by });
      }
      square.push(a);
    }
  }

  /** Scrolls until this place is in the middle part of the window, and a row that scrolls sideways until the element is in it. */
  function bring(el: Element, middle: () => number): void {
    if (still) return;
    const row = [...up(el.parentElement)].find(one => one !== scope && scrolls(style(one).overflowX) && one.scrollWidth > one.clientWidth);
    if (row) {
      const box = el.getBoundingClientRect(), { left } = row.getBoundingClientRect();
      row.scrollBy({ left: (box.left + box.right) / 2 - left - row.clientWidth / 2, behavior: 'instant' });
    }
    const at = middle();
    if (at < height * .3 || at > height * .7) (within ? scope : window).scrollBy({ top: at - height / 2, behavior: 'instant' });
  }

  // What can be pressed: nothing lies on the middle of it, or of its first line.
  const controls = new Map<HTMLElement, string>();
  for (const el of scope.querySelectorAll<HTMLElement>('a, button, input, select, textarea')) {
    if (!visible(el) || el.matches('.skip')) continue;
    bring(el, () => { const { top, bottom } = el.getBoundingClientRect(); return (top + bottom) / 2; });
    const on = [el.getBoundingClientRect(), el.getClientRects()[0]!].map(({ left, right, top, bottom }) => document.elementFromPoint((left + right) / 2, (top + bottom) / 2));
    controls.set(el, on.some(top => top && el.contains(top)) ? '' : on[0] ? `under ${name(on[0])}` : 'outside the window');
  }

  /** How opaque a picture is at this place of the window. A can is cut out, and the letters beside it can be read. */
  const dots = new Map<string, { w: number; h: number; data: Uint8ClampedArray }>();
  function paint(img: HTMLImageElement, x: number, y: number): number {
    if (!img.complete || !img.naturalWidth) return 0;
    if (!dots.has(img.currentSrc)) {
      const small = Math.min(1, 400 / img.naturalHeight), canvas = document.createElement('canvas');
      const [w, h] = [canvas.width, canvas.height] = [Math.ceil(img.naturalWidth * small), Math.ceil(img.naturalHeight * small)];
      const context = canvas.getContext('2d', { willReadFrequently: true })!;
      context.drawImage(img, 0, 0, w, h);
      dots.set(img.currentSrc, { w, h, data: context.getImageData(0, 0, w, h).data });
    }
    const { w, h, data } = dots.get(img.currentSrc)!;
    const box = img.getBoundingClientRect(), { objectFit, objectPosition } = style(img);
    const [across, down] = [box.width / w, box.height / h];
    const scale = objectFit === 'cover' ? Math.max(across, down) : objectFit === 'contain' ? Math.min(across, down) : undefined;
    const [px = 0, py = 0] = objectPosition.split(' ').map(part => parseFloat(part) / 100);
    const u = Math.floor((x - box.left - (scale ? (box.width - w * scale) * px : 0)) / (scale ?? across));
    const v = Math.floor((y - box.top - (scale ? (box.height - h * scale) * py : 0)) / (scale ?? down));
    return u < 0 || v < 0 || u >= w || v >= h ? 0 : data[(v * w + u) * 4 + 3]! / 255;
  }
  const isPicture = (el: Element, x: number, y: number) => el instanceof HTMLImageElement && visible(el) && paint(el, x, y) > .5;
  const paints = (el: Element, x: number, y: number) => isPicture(el, x, y)
    || (visible(el) && (opacity(style(el).backgroundColor) > .5 || style(el).backgroundImage.startsWith('linear')));

  // What lies on a letter, and which picture is behind it: asked at five places of it. What cannot be pressed covers too.
  const all = document.createElement('style');
  all.textContent = '*, ::before, ::after { pointer-events: auto !important; }';
  document.head.append(all);
  for (const { node, el, letters, layer } of pieces.values()) {
    let line = NaN, [dx, dy] = [0, 0];
    for (const letter of letters) {
      if (letter.cut > 1) continue;
      if (letter.line !== line) {
        line = letter.line;
        if (!layer || within) bring(el, () => place(node, letter.at).top);
        const { box } = place(node, letter.at);
        [dx, dy] = [box.l - letter.l, box.t - letter.t];
      }
      for (const [u, v] of [[.5, .5], [.2, .2], [.8, .2], [.2, .8], [.8, .8]] as const) {
        const [x, y] = [letter.l + dx + (letter.r - letter.l) * u, letter.t + dy + (letter.b - letter.t) * v];
        const stack = document.elementsFromPoint(x, y);
        const own = stack.findIndex(one => one.contains(el) || el.contains(one));
        const cover = stack.slice(0, Math.max(0, own)).find(one => paints(one, x, y));
        // As far down as the first surface, on which the letter then stands.
        const surface = cover ? undefined : stack.slice(own).find(one => paints(one, x, y));
        const behind = surface && isPicture(surface, x, y) ? surface : undefined;
        if (cover) [letter.covered, letter.cover] = [letter.covered + 20, name(cover)];
        if (behind) [letter.onPicture, letter.picture] = [letter.onPicture + 20, name(behind)];
      }
    }
  }
  all.remove();
  if (!still) (within ? scope : window).scrollTo({ top: within ? 0 : startedAt, behavior: 'instant' });

  const fields = new Map([...scope.querySelectorAll('input')].filter(visible).map(el => [el, el.scrollHeight - el.clientHeight]));
  const sideways = Math.max(0, root.scrollWidth - root.clientWidth, within ? scope.scrollWidth - scope.clientWidth : 0);
  const now: Seen = { pieces, pairs, controls, fields, sideways }, before = kept.seenBefore;
  kept.seenBefore = now;
  if (!before) return [];

  const losses: Loss[] = [];
  const words = (node: Node) => node.textContent!.trim().replace(/\s+/g, ' ');
  const add = (loss: Partial<Loss> & Pick<Loss, 'kind' | 'text'>) => losses.push({ letters: '', what: '', decoration: false, ...loss, by: Math.round((loss.by ?? 0) * 10) / 10 });
  for (const [node, { letters, decoration }] of pieces) {
    const old = new Map(before.pieces.get(node)?.letters.map(letter => [letter.at, letter]));
    /** The letters for which one of these numbers has grown, together for each thing that did it. */
    const worse = (kind: Loss['kind'], key: 'cut' | 'off' | 'covered' | 'onPicture', what: (letter: Letter) => string, least: number) => {
      const lost = letters.filter(letter => old.has(letter.at) && (key === 'cut' || letter.cut <= 1) && letter[key] > Math.max(0, old.get(letter.at)![key]) + least);
      for (const [by, part] of Map.groupBy(lost, what)) add({ kind, text: words(node), letters: part.map(({ sign }) => sign).join(''), by: Math.max(...part.map(letter => letter[key])), what: by, decoration });
    };
    worse('cut off', 'cut', ({ cutBy }) => cutBy, .5);
    worse('covered', 'covered', ({ cover }) => cover, 1);
    worse('on a picture', 'onPicture', ({ picture }) => picture, 1);
    worse('off its ground', 'off', () => 'its own background', 1);
  }
  // The way past the exhibit goes with the exhibit's scene.
  const meant = (el: Element) => el.matches('.skip-scene') && document.querySelector('[data-home][data-stills]') !== null;
  for (const [node, { el, letters, decoration }] of before.pieces) {
    if (letters.some(({ cut }) => cut <= 1) && !pieces.get(node)?.letters.length && !meant(el)) add({ kind: 'gone', text: words(node), decoration });
  }
  const news = [...pairs].filter(([key, { a, b, by }]) => by > (before.pairs.get(key)?.by ?? 0) + 1 && before.pieces.has(a.piece.node) && before.pieces.has(b.piece.node)).map(([, pair]) => pair);
  for (const group of Map.groupBy(news, ({ a, b }) => [a, b].map(({ piece }) => number(piece.node)).sort().join(' ')).values()) {
    const { a, b } = group[0]!;
    add({
      kind: 'on other text', text: words(a.piece.node), letters: [...new Set(group.map(pair => a.piece === pair.a.piece ? pair.a : pair.b))].map(({ sign }) => sign).join(''),
      by: Math.max(...group.map(({ by }) => by)), what: words(b.piece.node), decoration: a.piece.decoration || b.piece.decoration,
    });
  }
  for (const [el, what] of before.controls) if (!what && !controls.has(el) && !meant(el)) add({ kind: 'not pressable', text: el.ariaLabel ?? words(el), what: 'gone' });
  for (const [el, what] of controls) if (what && before.controls.get(el) === '') add({ kind: 'not pressable', text: el.ariaLabel ?? words(el), what });
  for (const [el, by] of fields) if (by > 0 && before.fields.has(el) && by > before.fields.get(el)!) add({ kind: 'field too low', text: el.id, by });
  if (sideways > before.sideways) add({ kind: 'scrolls sideways', text: 'the page', by: sideways });
  return losses;
}

/** Every picture of the page as it is now has loaded, also far down. */
export const everyPicture = (page: Page) => page.evaluate(async () => {
  const shown = [...document.images].filter(img => img.checkVisibility());
  for (const img of shown) img.loading = 'eager';
  await Promise.all(shown.map(img => img.decode().catch(() => {})));
});

/** Sets the spacing on the page as it is now, and returns what is lost by it. */
export async function lostBySpacing(page: Page, how: Look = {}): Promise<Loss[]> {
  await page.evaluate(compare, how);
  await page.evaluate(css => {
    const sheet = document.createElement('style');
    sheet.textContent = css;
    document.head.append(sheet);
  }, TEXT_SPACING);
  // The scene on Home sees at the next frame that its first screen has grown, and makes way for the stills.
  if (how.still) await page.evaluate(async () => { for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame); });
  const still = how.still && await page.locator('[data-home][data-stills]').count() === 0;
  return page.evaluate(compare, { ...how, still });
}

const answers = new WeakMap<Page, number>();
/**
 * Notes how the server answered for each page that is opened from now on, for expectNoLoss. Asked of the answer itself,
 * because WebKit does not tell a page its own status.
 */
export const noteAnswers = (context: BrowserContext) => context.on('response', response => {
  if (response.request().isNavigationRequest() && !response.frame().parentFrame()) answers.set(response.frame().page(), response.status());
});

/** Nothing is lost on the page as it is now. Lettering that only repeats a heading for the eye does not count. */
export async function expectNoLoss(page: Page, how: Look = {}, where = ''): Promise<void> {
  // A page that is not there, or has no text, loses nothing either. 304: it is there, and the browser's copy of it is
  // still right, which Firefox says of a page opened again. Without noteAnswers there is no answer, and no pass.
  expect([200, 304], `${where || page.url()}: the page was not found`).toContain(answers.get(page));
  // In steps, for a page without scripts never answers a promise. The first line makes it ask for its fonts.
  await expect.poll(() => page.evaluate(() => document.body.offsetHeight > 0 && document.fonts.status)).toBe('loaded');
  const lost = (await lostBySpacing(page, how)).filter(({ decoration }) => !decoration);
  const texts = await page.evaluate(() => (window as unknown as { seenBefore: { pieces: Map<Text, unknown> } }).seenBefore.pieces.size);
  expect(texts, `${where || page.url()}: the page has a text`).toBeGreaterThan(0);
  expect(lost.map(({ kind, text, letters, by, what }) => `${kind}: "${letters}" of "${text}", ${by}, ${what}`), where).toEqual([]);
}
/** Without movement: the can is its still picture then, and the exhibit on Home stands below the first screen. */
export async function openStill(page: Page, type: PageType, base?: string): Promise<void> {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, type, base);
  await page.evaluate(() => document.fonts.ready);
  await everyPicture(page);
}
