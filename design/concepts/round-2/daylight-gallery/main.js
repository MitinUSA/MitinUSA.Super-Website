import { mountCan } from './shared/can.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const EASE = { in: 'cubic-bezier(.22,1,.36,1)', hero: 'cubic-bezier(.16,1,.3,1)', out: 'cubic-bezier(.32,0,.67,0)' };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const inOut = (t) => t * t * (3 - 2 * t);
const make = (tag, props = {}, ...kids) => { const el = Object.assign(document.createElement(tag), props); el.append(...kids); return el; };

const MAIL = 'customerservice@mitinusa.com';
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const narrow = matchMedia('(max-width: 959px)');
const low = matchMedia('(max-height: 559px)');

// --- products -------------------------------------------------------------
// Names, flavors and sizes come from round 1 or assets/manifest.json. Unknown facts are left out.

const hu = (id, name, flavor, color, lineup, more = {}) => ({ id, cat: 'highup', range: 'High Up', name, flavor, size: '330 ml can', color, lineup, count: 4, ...more });
const kk = (id, name, flavor, color, img, w, h, more = {}) => ({ id, cat: 'kitkat', range: 'KitKat Japan', name, flavor, color, img, w, h, kind: 'pic', ...more });
const rm = (id, name, flavor, size, color, img, w, h) => ({ id, cat: 'ramen', range: 'Ramen', name, flavor, size, color, img, w, h, kind: 'pack' });
const CATALOG = [
  hu('hangyodon', 'Hangyodon', 'Lemon Warabi Mochi', '#B7DADD', 'assets/lineups/hangyodon.webp', { can: 2, page: true }),
  hu('kuromi-goth', 'Kuromi Goth', 'Grape Wagashi', '#D3C5DF', 'assets/lineups/kuromi-goth.webp', { can: 3, page: true, pack: 'Case of 24' }),
  hu('line-friends', 'Line Friends', 'Original', '#F4E291', 'assets/lineups/line-friends.webp', { can: 1, page: true }),
  hu('pochacco', 'Pochacco', 'Original', '#EFC2BB', 'assets/lineups/pochacco.webp', { can: 1, page: true, pack: 'Case of 24' }),
  hu('snoopy-pastel', 'Snoopy Pastel', 'Grape Wagashi', '#C3D2E3', 'assets/lineups/snoopy-pastel.webp', { can: 2, page: true }),
  hu('bikini-bottom', 'Bikini Bottom', 'Strawberry Daifuku', '#F2C4B6', 'assets/lineups/bikini-bottom.webp', { can: 2 }),
  hu('snoopy-tokyo-times', 'Snoopy Tokyo Times', 'Honey Lemon', '#BEE0E1', 'assets/lineups/snoopy-tokyo-times.webp', { can: 4 }),
  hu('yellow-sally', 'Yellow Sally', 'Lemon Warabi Mochi', '#F5E195', 'assets/lineups/yellow-sally.webp', { can: 2 }),
  hu('line-space', 'Line Space', 'Grape Wagashi', '#A7B4C8', 'assets/lineups/line-space.webp', { can: 2 }),
  hu('sanrio-friends', 'Sanrio Friends', 'Grape', '#E0CBE0', 'assets/lineups/sanrio-friends.webp', { can: 2, count: 3 }),
  hu('line-city', 'Line City', 'Strawberry Daifuku', '#B9C9D6', 'assets/lineups/line-city.webp', { can: 2 }),
  hu('hello-kitty-50th', 'Hello Kitty 50th Anniversary (Taiwan edition)', 'Strawberry Daifuku', '#EBC3C8', 'assets/lineups/hello-kitty-50th.webp'),
  hu('pompompurin', 'Pompompurin', 'Original', '#EDD0A0', 'assets/lineups/pompompurin.webp', { can: 2 }),
  hu('sanrio-cups', 'Sanrio Cups', '', '#C6DDEA', 'assets/lineups/sanrio-cups.webp', { can: 1, count: 3, pack: 'Case of 24' }),
  hu('spongebob-moods', 'SpongeBob Moods', 'Original', '#F3E08F', 'assets/lineups/spongebob-moods.webp', { can: 2 }),
  hu('bunny-konbini', 'Bunny Konbini', 'Strawberry Daifuku', '#F0C6D4', 'assets/lineups/bunny-konbini.webp', { can: 2, pack: 'Case of 24' }),
  hu('transformers', 'Transformers', 'Original', '#C0CCDB', 'assets/lineups/transformers.webp', { can: 1, count: 3, pack: 'Case of 24' }),
  hu('deadpool-wolverine', 'Deadpool & Wolverine', 'Lemon Warabi Mochi', '#DFC0B6', 'assets/lineups/deadpool-wolverine.webp', { can: 3 }),
  hu('transformers-bumblebee', 'Transformers Bumblebee', 'Grape', '#EFDD9C', 'assets/lineups/transformers-bumblebee.webp', { can: 2, count: 3 }),
  hu('transformers-autobots', 'Transformers Autobots', 'Original', '#E8C3A4', 'assets/lineups/transformers-autobots.webp', { can: 4 }),
  hu('transformers-ukiyoe', 'Transformers Ukiyoe', 'Lemon Warabi Mochi', '#C7CEC3', 'assets/lineups/transformers-ukiyoe.webp', { can: 2 }),
  hu('marvel-5gs', 'Marvel 5GS', 'Strawberry Lemonade', '#E3C9C6', 'assets/lineups/marvel-5gs.webp'),
  hu('marvel-low-calories', 'Marvel Low Calories', 'Honey Lemon', '#BDCADC', 'assets/lineups/marvel-low-calories.webp'),
  hu('badtz-maru', 'Badtz-Maru', 'Original', '#D8D3C6', '', { can: 2, count: 1 }),
  kk('kitkat-duo-matcha', 'KitKat Duo Matcha', 'Matcha chocolat', '#CCD0B4', 'assets/kitkat/kitkat-03.webp', 950, 941),
  kk('kitkat-strawberry', 'KitKat Strawberry Gateau', 'Strawberry gateau chocolat', '#B5C4D1', 'assets/kitkat/kitkat-01.webp', 948, 950),
  kk('kitkat-caramel', 'KitKat Caramel Pudding', 'Caramel Pudding', '#E9CFB3', 'assets/kitkat/kitkat-02.webp', 950, 943, { crop: true }),
  kk('kitkat-love', 'KitKat Love', '', '#EBCBCB', 'assets/kitkat/kitkat-12.webp', 950, 939),
  kk('kitkat-melon', 'KitKat Melon', 'Melon', '#D3DDB4', 'assets/kitkat/kitkat-04.webp', 405, 281, { kind: 'pack', size: 'mini 10' }),
  kk('kitkat-fall', 'KitKat Fall Edition', 'Sweet Potato, Cacao 72%, Chestnut', '#D8C6D6', 'assets/kitkat/kitkat-07.webp', 950, 946),
  kk('kitkat-cookies', 'KitKat Cookies & Cream', 'Cookies & Cream', '#C2DDE2', 'assets/kitkat/kitkat-10.webp', 326, 220, { kind: 'pack', size: 'mini 10' }),
  kk('kitkat-br', 'KitKat x BR Ice Cream', '', '#EFC9D8', 'assets/kitkat/kitkat-09.webp', 950, 948),
  kk('kitkat-milo', 'KitKat x MILO', '', '#C3D2C0', 'assets/kitkat/kitkat-11.webp', 950, 931),
  kk('kitkat-holiday', 'KitKat Holiday', '', '#E6C3BB', 'assets/kitkat/kitkat-13.webp', 950, 938),
  rm('kokomen', 'Paldo Kokomen', 'Chicken flavored spicy soup', '5 packs, 21.15 oz (600 g)', '#F3E3AB', 'assets/ramen/ramen-04.webp', 887, 770),
  rm('cheesy', 'OTOKI Cheesy Ramen', 'Cheddar', '4 packs', '#C4E2E2', 'assets/ramen/ramen-01.webp', 771, 696),
  rm('bibimmen', 'Paldo Bibimmen', 'Spicy, sweet & sour', '5 × 4.59 oz (130 g)', '#EBCDB9', 'assets/ramen/ramen-05.webp', 840, 715),
  rm('spicy-cheesy', 'OTOKI Spicy Cheesy Ramen', 'Spicy chili & cheddar', '4 packs, 16.9 oz (480 g)', '#D3DBBE', 'assets/ramen/ramen-02.webp', 684, 666),
  rm('gomtang', 'Paldo Gomtang', 'Korean beef flavored noodle soup', '5 packs, 17.99 oz (510 g)', '#D6CCD2', 'assets/ramen/ramen-06.webp', 880, 777),
  rm('stir-fry-cheesy', 'OTOKI Stir-Fry Cheesy Ramen', 'Cheddar & mascarpone', '4 × 3.88 oz (110 g)', '#F2D4A6', 'assets/ramen/ramen-03.webp', 708, 670),
  rm('jjajangmen', 'Paldo Jjajangmen', 'Black bean sauce', '4 × 200 g', '#D9D2C2', 'assets/ramen/ramen-07.webp', 804, 775),
  rm('toomba', 'Nongshim Shin Ramyun Toomba Stir Fry', 'Spicy & creamy', '4 × 4.83 oz (137 g)', '#C9D3DA', 'assets/ramen/ramen-08.webp', 905, 939),
];
const ITEM = new Map(CATALOG.map((p) => [p.id, p]));
const GROUPS = [['highup', 'High Up', 'A Japanese-ramune-style sparkling water in 330 ml cans.'], ['kitkat', 'KitKat Japan', ''], ['ramen', 'Ramen', '']];

const ORDER = ['hangyodon', 'kuromi-goth', 'snoopy-pastel', 'line-friends', 'pochacco'];
const CARTONS = { 'kuromi-goth': ['assets/cartons/kuromi-goth.webp', 'Purple shipping carton of High Up Kuromi Goth, 24 cans of 330 ml'], pochacco: ['assets/cartons/pochacco.webp', 'Yellow shipping carton of High Up Pochacco, 24 cans of 330 ml'] };
// Designs without a clean cut-out: the can's box in the lineup photo, in pixels.
const CUTS = { 'pochacco-3': [775, 28, 275, 508], 'pochacco-4': [1147, 28, 271, 508] };
const PHOTO = { pochacco: [1449, 565] };

// --- state ------------------------------------------------------------------

const homeState = { series: 'snoopy-pastel', design: 1 };
const soloState = { series: '', design: 1 };
let view = '';                                                    // the view on screen
const onStage = () => (view === 'series' ? soloState : homeState);

const bar = $('#bar'), room = $('.scene'), solo = $('.solo'), stage = $('.stage', room), hero = $('.hero');
const canBox = $('.can', room), plinth = $('.plinth', room), poster = $('.poster'), wallText = $('.wall-t', room), soloText = $('.wall-t', solo);
const notes = $$('.note'), progressLine = $('.progress i'), skipScene = $('.skipscene'), daylight = $('.daylight', room);
const cut = make('div', { className: 'cut' }, make('img', { alt: '' }));
canBox.append(cut);
let viewer = null;

const canId = (s = onStage()) => `${s.series}-${s.design}`;
const hasCan = (id) => !CUTS[id];
const canAlt = () => { const s = onStage(); return `High Up sparkling water can, ${ITEM.get(s.series).name} series, design ${s.design}`; };

function setText(el, text) {
  if (el.textContent === text) return;
  el.textContent = text;
  if (root.classList.contains('motion')) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: EASE.in });
}
function facts(s) {
  const p = ITEM.get(s.series);
  return { name: p.name, flavor: p.flavor, case: p.pack ? `\u00A0· ${p.pack.replace(/ /g, '\u00A0')}` : '', n: String(s.design), flavorNote: p.flavor === 'Original' ? 'Flavor' : 'Flavor as printed on the can' };
}
function fillLabels() {
  const f = facts(homeState);
  for (const el of $$('[data-f]', room)) setText(el, f[el.dataset.f]);
  $('.exhibit-h').textContent = f.name;
  $('[data-serieslink]').href = `#series-${homeState.series}`;
}

function fitWall() {
  if (view !== 'home') return;
  // Optical size changes the letter widths, so measure at the real size and correct once more.
  const box = $('.wall', room).clientWidth, cap = innerHeight * 0.32;
  let size = 100;
  for (let i = 0; i < 4; i++) {
    wallText.style.fontSize = `${size.toFixed(2)}px`;
    size = Math.min(size * (box / wallText.getBoundingClientRect().width), cap);
  }
  wallText.style.fontSize = `${size.toFixed(2)}px`;
}


/** The series name fills the wall: one line on wide screens, one word per line on phones. */
function fitSolo() {
  if (view !== 'series') return;
  const one = !narrow.matches, wall = $('.wall', solo);
  // In a short window the can stands to the right, so the name ends where the can begins.
  const box = one && innerHeight <= 700 ? canBox.getBoundingClientRect().left + canBox.offsetWidth / 2 - canBox.offsetHeight / 1.3 * 0.27 - 18 - wall.getBoundingClientRect().left : wall.clientWidth;
  const words = soloText.textContent.trim().split(/\s+/).join(one ? ' ' : '\n');
  if (soloText.textContent !== words) soloText.textContent = words;
  const cap = one ? innerHeight * 0.32 : words.includes('\n') ? Math.min(innerWidth * 0.27, innerHeight * 0.115) : innerWidth * 0.3;
  let size = 100;
  for (let i = 0; i < 4; i++) {
    soloText.style.fontSize = `${size.toFixed(2)}px`;
    size = Math.min(size * (box / soloText.getBoundingClientRect().width), cap);
  }
  soloText.style.fontSize = `${size.toFixed(2)}px`;
  solo.style.setProperty('--title', `${soloText.getBoundingClientRect().height.toFixed(0)}px`);
}
function fitAbout() {
  if (view !== 'about') return;
  const el = $('.about-wall span'), wall = el.parentElement, box = wall.clientWidth - 2 * parseFloat(getComputedStyle(wall).paddingLeft);
  let size = 100;
  for (let i = 0; i < 4; i++) { el.style.fontSize = `${size.toFixed(2)}px`; size *= box / el.scrollWidth; }
  el.style.fontSize = `${(size * 0.998).toFixed(2)}px`;
}
const fitAll = () => { fitWall(); fitSolo(); fitAbout(); };

let wallRun = 0;
async function changeWall() {
  const run = ++wallRun;
  const moving = root.classList.contains('motion') && now.p0 > 0.5;
  if (moving) {
    await wallText.animate([{ translate: '0 0' }, { translate: '0 -125%' }], { duration: 260, easing: EASE.out, fill: 'forwards' }).finished.catch(() => {});
    if (run !== wallRun) return;
  }
  wallText.textContent = ITEM.get(homeState.series).name;
  fitWall();
  wallText.getAnimations().forEach((a) => a.cancel());
  if (moving) wallText.animate([{ translate: '0 125%' }, { translate: '0 0' }], { duration: 800, easing: EASE.hero });
}

// --- the can ------------------------------------------------------------------
// One 3D viewer for the whole page. It moves with its box between the home room and the series room.

function showCan(duration = 1000) {
  const id = canId(), box = CUTS[id];
  canBox.classList.toggle('is-cut', !!box);
  const stageEl = view === 'series' ? solo : room;
  stageEl.classList.toggle('cutout', !!box);
  if (box) {
    const [x, y, w, h] = box, [W, H] = PHOTO[onStage().series], img = cut.firstChild;
    img.src = ITEM.get(onStage().series).lineup;
    img.alt = canAlt();
    cut.style.aspectRatio = `${w} / ${h}`;
    Object.assign(img.style, { width: `${W / w * 100}%`, height: `${H / h * 100}%`, left: `${-x / w * 100}%`, top: `${-y / h * 100}%` });
    if (root.classList.contains('motion')) cut.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: EASE.in });
    return;
  }
  const src = `assets/cans/${id}.webp`;
  poster.src = src;
  poster.alt = canAlt();
  if (view !== 'series') $('.still').src = src;
  if (viewer?.supported) viewer.setCan(id, { duration }).catch(() => {});
}

function placeCan() {
  const home = view === 'series' ? $('.stage', solo) : view === 'home' ? stage : null;
  if (!home) return;
  if (canBox.parentElement !== home) {
    if (home === stage) home.insertBefore(canBox, $('.progress')); else $('.plinth', solo).after(canBox);
    viewer?.resize();
  }
  goal.turn = now.turn = 0;
  showCan(0);
  mountViewer();
}

let mounting = false;
function mountViewer() {
  if (viewer || mounting || calm.matches || (view !== 'home' && view !== 'series')) return;
  mounting = true;
  const first = hasCan(canId()) ? canId() : `${onStage().series}-1`;
  mountCan(canBox, {
    cansUrl: 'assets/cans/cans.json', imageBase: 'assets/cans/', can: first, lighting: 'light',
    idle: false, restYaw: -12, restPitch: 3, fit: 0.8, shadowColor: '#1B1A22', shadowOpacity: 0.42, label: canAlt,
  }).then((controller) => {
    mounting = false;
    if (calm.matches) { controller.dispose(); return; }
    viewer = controller;
    root.classList.toggle('has3d', viewer.supported);
    root.dataset.ready = String(viewer.supported);
    if (hasCan(canId()) && viewer.can !== canId()) viewer.setCan(canId()).catch(() => {});
    setMode();
    for (const series of ['snoopy-pastel', 'line-friends', 'hangyodon', 'kuromi-goth']) for (let n = 1; n <= 4; n++) new Image().src = `assets/cans/${series}-${n}.webp`;
  });
}

/** Buttons turn the can as dragging does: up to 32 degrees each way. */
function turn(step) {
  goal.turn = clamp(goal.turn + step * 12, -24, 24);
  $$('.turn').forEach((b) => { b.disabled = Math.sign(+b.dataset.turn) === Math.sign(goal.turn) && Math.abs(goal.turn) >= 24; });
  if (view === 'home' && root.classList.contains('motion')) wake();
  else { now.turn = goal.turn; restPose(600); }
}
function restPose(duration = 0) {
  if (!viewer?.supported) return;
  const scale = view === 'home' ? box.h0 / box.h1 : 1;
  viewer.setPose({ yaw: clamp(-12 + now.turn, -32, 32), pitch: 3, scale }, { duration });
}
document.addEventListener('click', (e) => { const b = e.target.closest('.turn'); if (b) turn(+b.dataset.turn); });

function markDesigns(host, design) {
  $$('.designs button', host).forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.n === design)));
}
function chooseSeries(series) {
  if (series === homeState.series) return;
  homeState.series = series;
  homeState.design = 1;
  document.body.dataset.room = series;
  $$('.series button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.series === series)));
  $$('.designs button', room).forEach((b, i) => {
    const img = $('img', b);
    img.src = `assets/cans/${series}-${b.dataset.n}.webp`;
    if (root.classList.contains('motion')) img.animate([{ transform: 'translateY(16px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 500, delay: i * 50, easing: EASE.in, fill: 'backwards' });
  });
  markDesigns(room, 1);
  fillLabels();
  changeWall();
  showCan();
}
$('.series').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) chooseSeries(b.dataset.series); });
for (const [host, state] of [[room, homeState], [solo, soloState]]) {
  $('.designs', host).addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || +b.dataset.n === state.design) return;
    state.design = +b.dataset.n;
    markDesigns(host, state.design);
    if (host === room) fillLabels(); else setText($('[data-s=n]', solo), String(state.design));
    showCan();
  });
}

// --- scroll ---------------------------------------------------------------
// One loop reads the scroll position, smooths it and places the can and its plinth.

const now = { p0: 0, p1: 0, turn: 0 };
const goal = { p0: 0, p1: 0, turn: 0 };
let box = null, raf = 0, last = 0, near = [];

function measure() {
  if (view !== 'home') return;
  const css = getComputedStyle(room);
  const px = (name) => parseFloat(css.getPropertyValue(name));
  box = { vh: stage.clientHeight, vw: stage.clientWidth, h0: px('--h0'), h1: px('--h1'), ground: px('--ground'), cx0: px('--cx0'), boxH: canBox.offsetHeight, boxW: canBox.offsetWidth, plinthW: plinth.offsetWidth };
}
function readScroll() {
  bar.classList.toggle('scrolled', scrollY > 8);
  const painted = view === 'home' ? room : view === 'series' ? solo : $(`.view[data-view=${view}]`);
  const rect = painted.getBoundingClientRect();
  bar.classList.toggle('off', rect.bottom <= bar.offsetHeight / 2);
  if (view !== 'home' || !root.classList.contains('motion') || !box) return;
  const s = -rect.top / box.vh;
  const scene = (rect.height / box.vh) - 1;                      // screens of pinned travel
  goal.p0 = clamp(s / (narrow.matches ? 0.5 : 0.85));
  goal.p1 = clamp((s - 0.6) / (scene - 0.75));
  skipScene.classList.toggle('on', s > 0.3 && s < scene - 0.1);
  if (narrow.matches) {
    hero.classList.toggle('gone', s > 0.18);
    const step = s < 0.42 ? -1 : s < 1.05 ? 0 : s < 1.65 ? 1 : 2;
    notes.forEach((n, i) => n.classList.toggle('on', i === step));
  } else {
    hero.classList.remove('gone');
    near = notes.map((n) => {
      const r = n.getBoundingClientRect();
      return clamp(1.25 - Math.abs(r.top + r.height / 2 - box.vh / 2) / (box.vh * 0.42));
    });
  }
  if (rect.bottom > -200) wake();
}

function place() {
  if (view !== 'home') return;
  const b = box, t = inOut(now.p0);
  const h = lerp(b.h0, b.h1, t), cx = lerp(b.cx0, b.vw / 2, t);
  const base = viewer?.supported ? b.h1 : b.h0;                  // the poster is drawn at h0
  const scale = h / base;
  canBox.style.transform = `translate(${(cx - b.boxW / 2).toFixed(2)}px, ${(b.ground - b.boxH / 2 - h / 2).toFixed(2)}px)`;
  canBox.style.clipPath = `inset(0 0 ${Math.max(0, b.boxH / 2 - h / 2 - 17).toFixed(2)}px 0)`;
  if (viewer?.supported) {
    const yaw = now.p1 > 0 || now.p0 >= 1 ? lerp(-20, 20, now.p1) : lerp(-12, -20, t);
    viewer.setPose({ yaw: clamp(yaw + now.turn, -32, 32), pitch: 3, scale }, { duration: 0 });
  } else {
    poster.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(4)})`;
  }
  const px = narrow.matches ? 0 : cx - b.plinthW / 2;
  plinth.style.transform = `translate(${px.toFixed(2)}px, ${b.ground}px)`;
  wallText.style.transform = `translateY(${(125 * (1 - inOut(clamp((now.p0 - 0.45) / 0.55)))).toFixed(2)}%)`;
  progressLine.style.transform = `scaleY(${now.p1.toFixed(4)})`;
  daylight.style.translate = `${(-(t * 7 + now.p1 * 16)).toFixed(3)}vw 0`;
  notes.forEach((n, i) => n.style.setProperty('--near', (near[i] ?? 1).toFixed(3)));
}

function frame(time) {
  raf = 0;
  const k = 1 - Math.exp(-Math.min(time - last, 64) * 0.0085);   // about 0.13 at 60 fps
  last = time;
  let busy = false;
  for (const key in goal) {
    now[key] = lerp(now[key], goal[key], k);
    if (Math.abs(now[key] - goal[key]) < 0.0004) now[key] = goal[key]; else busy = true;
  }
  if (near.some((v, i) => Math.abs((notes[i].near ?? 0) - v) > 0.001)) { near.forEach((v, i) => { notes[i].near = v; }); busy = true; }
  place();
  if (busy) wake();
}
function wake() {
  if (raf || !root.classList.contains('motion')) return;
  if (performance.now() - last > 80) last = performance.now() - 16;
  raf = requestAnimationFrame(frame);
}


function setMode() {
  const motion = !calm.matches && !low.matches;
  root.classList.toggle('motion', motion);
  measure();
  fitAll();
  if (motion && view === 'home') {
    readScroll();
    Object.assign(now, goal);
    place();
  } else {
    cancelAnimationFrame(raf);
    raf = 0;
    for (const el of [canBox, plinth, poster, wallText]) el.style.transform = '';
    canBox.style.clipPath = '';
    daylight.style.translate = '';
    if (box || view === 'series') restPose();
    readScroll();
  }
}
addEventListener('scroll', readScroll, { passive: true });
let resizing = 0;
addEventListener('resize', () => { cancelAnimationFrame(resizing); resizing = requestAnimationFrame(() => { setMode(); moveInk(false); railButtons(); labelAdds(); }); });
calm.addEventListener('change', () => {
  if (calm.matches && viewer) { viewer.dispose(); viewer = null; root.classList.remove('has3d'); }
  setMode();
  mountViewer();
});
document.fonts?.ready.then(() => { fitAll(); moveInk(false); });

// --- arriving: rise 24 px and fade, once -----------------------------------------
// Everything rests fully visible; the move only plays for things that start below the screen.

const arrive = new IntersectionObserver((entries) => {
  let i = 0;
  for (const { isIntersecting, target } of entries) {
    if (!isIntersecting) continue;
    arrive.unobserve(target);
    if (!root.classList.contains('motion')) continue;
    target.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }],
      { duration: view === 'home' ? 600 : 400, delay: Math.min(i++, 5) * 50, easing: EASE.in, fill: 'backwards' });
  }
}, { rootMargin: '0px 0px 24px' });
const seen = new WeakSet();
function watchArrivals() {
  for (const el of $$('[data-rise]', $(`.view[data-view=${view}]`))) {
    if (seen.has(el)) continue;
    seen.add(el);
    if (el.getBoundingClientRect().top > innerHeight) arrive.observe(el);
  }
}

// --- rails and Line City ----------------------------------------------------

function railStep(rail, dir) {
  const items = [...rail.children];
  const centred = getComputedStyle(items[0]).scrollSnapAlign === 'center';
  const at = (el) => centred
    ? el.offsetLeft - rail.offsetLeft - (rail.clientWidth - el.offsetWidth) / 2
    : el.offsetLeft - items[0].offsetLeft;
  const here = items.reduce((best, el, i) => (Math.abs(at(el) - rail.scrollLeft) < Math.abs(at(items[best]) - rail.scrollLeft) ? i : best), 0);
  if (!dir) return here;
  const next = clamp(here + dir, 0, items.length - 1);
  rail.scrollTo({ left: at(items[next]), behavior: calm.matches ? 'auto' : 'smooth' });
  return next;
}
function railButtons() {
  for (const nav of $$('.railnav')) {
    const rail = document.getElementById(nav.dataset.for);
    const max = rail.scrollWidth - rail.clientWidth;
    const [prev, next] = $$('button', nav);
    prev.disabled = rail.scrollLeft < 8;
    next.disabled = rail.scrollLeft > max - 8;
  }
}
for (const nav of $$('.railnav')) {
  const rail = document.getElementById(nav.dataset.for);
  nav.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) railStep(rail, +b.dataset.dir); });
  rail.addEventListener('keydown', (e) => {
    if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || rail.scrollWidth <= rail.clientWidth + 2) return;
    e.preventDefault();
    const i = railStep(rail, e.key === 'ArrowRight' ? 1 : -1);
    $('a, button', rail.children[i])?.focus({ preventScroll: true });
  });
  rail.addEventListener('scroll', () => {
    railButtons();
    if (rail.id === 'cities') setCity(railStep(rail, 0) + 1);
  }, { passive: true });
}
const show = $('.show'), cities = $('#cities');
function setCity(n) {
  if (show.dataset.city === String(n)) return;
  show.dataset.city = n;
  $$('button', cities).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.city === String(n))));
}
cities.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (cities.scrollWidth > cities.clientWidth + 2) b.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
  setCity(b.dataset.city);
});
if (cities.scrollWidth > cities.clientWidth + 2) setCity(1);
railButtons();


// --- products view ------------------------------------------------------------------

const tabs = $('.tabs'), ink = $('.tabs .ink'), body = $('#catalog-body');
const shop = { cat: 'all', mode: 'explore' };
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const thumbOf = (p) => (p.img ? `<img src="${p.img}" alt="" loading="lazy">` : p.can ? `<img src="assets/cans/${p.id}-${p.can}.webp" alt="" loading="lazy">` : `<i style="background-image:url(${p.lineup})"></i>`);
const lineOf = (p) => [p.size, p.pack].filter(Boolean).join(' · ');

function cardHtml(p) {
  const name = esc(p.name), alt = p.cat === 'highup' ? (p.count > 1 ? `The ${p.count === 3 ? 'three' : 'four'} High Up ${name} cans` : `High Up ${name} can`) : name;
  const tag = p.page ? `a href="#series-${p.id}" tabindex="-1" aria-hidden="true"` : 'span', end = p.page ? 'a' : 'span';
  let field;
  if (p.cat === 'highup') field = `<${tag} class="field line n${p.count}" style="--f:${p.color}"><img src="${p.lineup || `assets/cans/${p.id}-${p.can}.webp`}" loading="lazy" alt="${alt}"></${end}>`;
  else if (p.kind === 'pack') field = `<span class="field pack" style="--f:${p.color}"><img src="${p.img}" width="${p.w}" height="${p.h}" loading="lazy" alt="${alt}"></span>`;
  else field = `<span class="field pic${p.crop ? ' crop' : ''}" style="--f:${p.color}"><span class="frame"><img src="${p.img}" width="${p.w}" height="${p.h}" loading="lazy" alt="${alt}"></span></span>`;
  const title = p.page ? `<a href="#series-${p.id}">${name}</a>` : name;
  return `<li class="card" id="item-${p.id}" tabindex="-1" data-rise>${field}<h3>${title}</h3>${p.flavor ? `<span>${esc(p.flavor)}</span>` : ''}<span class="c-m">${lineOf(p)}</span><button class="add" type="button" data-add="${p.id}"><span></span></button></li>`;
}
function rowHtml(p) {
  const name = esc(p.name), cell = (v, label) => (v ? `<td>${esc(v)}</td>` : `<td class="nil"><span aria-label="${label} not listed yet">–</span></td>`);
  return `<tr id="item-${p.id}"><td><span class="thumb${p.kind === 'pic' ? ' sq' : ''}" style="--f:${p.color}">${thumbOf(p)}</span></td><th scope="row">${p.page ? `<a href="#series-${p.id}">${name}</a>` : name}</th>${cell(p.flavor, 'Flavor')}${cell(p.size, 'Size')}${cell(p.pack, 'Case size')}<td><button class="add" type="button" data-add="${p.id}" data-short><span></span></button></td></tr>`;
}
function renderCatalog() {
  const groups = GROUPS.filter(([cat]) => shop.cat === 'all' || shop.cat === cat);
  body.innerHTML = groups.map(([cat, title, line]) => {
    const items = CATALOG.filter((p) => p.cat === cat);
    const head = `<div class="sub"><h2 class="as-h3">${title}</h2>${line ? `<p>${line}</p>` : ''}</div>`;
    return shop.mode === 'explore'
      ? `<section class="group" aria-label="${title}">${head}<ul class="cards${cat === 'highup' ? ' three' : ''}">${items.map(cardHtml).join('')}</ul></section>`
      : `<section class="group tight" aria-label="${title}">${head}<table class="buyers"><colgroup><col class="t"><col class="n"><col class="f"><col><col><col class="a"></colgroup><thead><tr><th><span class="vh">Picture</span></th><th scope="col">${cat === 'highup' ? 'Series' : 'Product'}</th><th scope="col">Flavor</th><th scope="col">Size</th><th scope="col">Case size</th><th><span class="vh">Inquiry list</span></th></tr></thead><tbody>${items.map(rowHtml).join('')}</tbody></table></section>`;
  }).join('') + (shop.mode === 'list' ? '<p class="listnote">Facts that are not known yet are left out or shown as a dash.</p>' : '');
  const of = (cat) => (shop.cat === 'all' || shop.cat === cat ? CATALOG.filter((p) => p.cat === cat).length : 0);
  const series = of('highup'), goods = of('kitkat') + of('ramen');
  $('[data-shown]').textContent = [series && `${series} series`, goods && `${goods} products`].filter(Boolean).join(', ');
  $$('button', tabs).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === shop.cat)));
  $$('.views button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === shop.mode)));
  labelAdds();
}
function moveInk(animate = true) {
  if (view !== 'products') return;
  const b = $('[aria-pressed=true]', tabs);
  if (!animate) ink.style.transition = 'none';
  ink.style.transform = `translateX(${b.offsetLeft}px) scaleX(${b.offsetWidth / 100})`;
  if (!animate) { ink.offsetWidth; ink.style.transition = ''; }
}
function changeCatalog(next) {
  Object.assign(shop, next);
  renderCatalog();
  moveInk();
  const top = body.getBoundingClientRect().top - bar.offsetHeight - $('.toolbar').offsetHeight;
  if (top < 0) scrollBy({ top, behavior: 'instant' });
  if (root.classList.contains('motion')) body.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 350, easing: EASE.in });
  watchArrivals();
}
tabs.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && b.dataset.filter !== shop.cat) changeCatalog({ cat: b.dataset.filter }); });
$('.views').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && b.dataset.mode !== shop.mode) changeCatalog({ mode: b.dataset.mode }); });

// --- series view ----------------------------------------------------------------------

function fillSeries(id) {
  const p = ITEM.get(id), host = $('.view[data-view=series]');
  soloState.series = id;
  soloState.design = 1;
  const f = facts(soloState);
  for (const el of $$('[data-s]', host)) el.textContent = f[el.dataset.s];
  soloText.textContent = p.name;
  $('.designs', solo).replaceChildren(...[1, 2, 3, 4].map((n) => {
    const b = make('button', { type: 'button' }), key = `${id}-${n}`, c = CUTS[key];
    b.dataset.n = n;
    b.setAttribute('aria-pressed', String(n === 1));
    if (c) {
      const [x, y, w, h] = c, [W, H] = PHOTO[id];
      const box = make('span', { className: 'tcut' }, make('img', { src: p.lineup, alt: `Design ${n}, still picture` }));
      Object.assign(box.style, { aspectRatio: `${w} / ${h}` });
      Object.assign(box.firstChild.style, { width: `${W / w * 100}%`, height: `${H / h * 100}%`, left: `${-x / w * 100}%`, top: `${-y / h * 100}%` });
      b.append(box);
    } else b.append(make('img', { src: `assets/cans/${key}.webp`, alt: `Design ${n}` }));
    return b;
  }));
  $$('[data-add]', host).forEach((b) => { b.dataset.add = id; });
  const row = $('.lineup-row', host);
  row.setAttribute('aria-label', `The four High Up ${p.name} cans side by side`);
  row.replaceChildren(...[0, 1, 2, 3].map((i) => { const el = make('i'); el.style.cssText = `--i:${i};background-image:url(${p.lineup})`; return make('span', {}, el); }));
  const carton = CARTONS[id];
  $('.s-case', host).classList.toggle('bare', !carton);
  const fig = $('.s-case figure', host);
  fig.hidden = !carton;
  if (carton) { [$('img', fig).src, $('img', fig).alt] = carton; $('strong', fig).textContent = `High Up — ${p.name}`; }
  const at = ORDER.indexOf(id);
  for (const [sel, step, word] of [['[data-prev]', -1, 'Previous series'], ['[data-next]', 1, 'Next series']]) {
    const q = ITEM.get(ORDER[(at + step + ORDER.length) % ORDER.length]), a = $(sel, host);
    a.href = `#series-${q.id}`;
    a.dataset.room = q.id;
    a.replaceChildren(make('div', {}, make('span', { textContent: word }), make('b', { textContent: q.name })), make('img', { src: `assets/cans/${q.id}-${q.can}.webp`, alt: '', loading: 'lazy' }));
  }
  labelAdds();
}

// --- moving between views ----------------------------------------------------------------

const ROOMS = { products: 'paper', wholesale: 'kuromi-goth', about: 'line-friends', contact: 'snoopy-pastel' };
const TITLES = { home: 'MITIN', products: 'The catalog — MITIN', wholesale: 'Wholesale — MITIN', about: 'About — MITIN', contact: 'Write to us — MITIN' };
let aim = null;                                                   // where a link wants to land inside the next view

function route() {
  const name = location.hash.slice(1);
  if (name === 'brands') return { view: 'home', spot: 'brands' };
  if (name.startsWith('series-') && ORDER.includes(name.slice(7))) return { view: 'series', series: name.slice(7) };
  return { view: TITLES[name] ? name : 'home' };
}
function swap(to) {
  view = to.view;
  $$('.view').forEach((v) => { v.hidden = v.dataset.view !== view; });
  if (view === 'series') fillSeries(to.series);
  if (view === 'products') { if (aim?.cat) { shop.cat = aim.cat; } renderCatalog(); }
  document.body.dataset.room = view === 'home' ? homeState.series : to.series ?? ROOMS[view];
  document.title = to.series ? `${ITEM.get(to.series).name} — MITIN` : TITLES[view];
  $$('.links a, .f-nav a, #menu nav a').forEach((a) => {
    const here = to.spot ? a.hash === '#brands' : a.hash === `#${view}` || (view === 'series' && a.hash === '#products');
    if (here) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  scrollTo({ top: 0, behavior: 'instant' });
  Object.assign(now, { p0: 0, p1: 0 });
  near = [];
  $$('.turn').forEach((b) => { b.disabled = false; });
  placeCan();
  setMode();
  moveInk(false);
  railButtons();
  readScroll();
}
function land(to, moveFocus) {
  let target = $(`.view[data-view=${view}] h1`);
  const spot = to.spot ? document.getElementById(to.spot) : aim?.item ? document.getElementById(`item-${aim.item}`) : null;
  if (spot) { spot.scrollIntoView({ behavior: 'instant', block: 'start' }); target = to.spot ? $('h2', spot) : spot; }
  aim = null;
  if (moveFocus) { target.tabIndex = -1; target.focus({ preventScroll: true }); }
  watchArrivals();
}
function go(first = false) {
  const to = route();
  if (!first && to.spot && view === 'home') {                      // already home: just travel to the brands
    const spot = document.getElementById(to.spot), h = $('h2', spot);
    spot.scrollIntoView({ behavior: root.classList.contains('motion') ? 'smooth' : 'instant' });
    h.tabIndex = -1;
    h.focus({ preventScroll: true });
    return;
  }
  for (const d of [drawer, menu]) if (d.open) d.close();
  if (first || calm.matches || !document.startViewTransition) {
    root.classList.add('nav');
    swap(to);
    land(to, !first);
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('nav')));
    return;
  }
  root.classList.add('nav');
  const run = document.startViewTransition(() => { swap(to); land(to, true); });
  run.ready.catch(() => {});
  run.finished.catch(() => {}).then(() => root.classList.remove('nav'));
}
addEventListener('hashchange', () => go());
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return;
  if (a.matches('[data-skip], [data-scroll]')) {
    e.preventDefault();
    const target = a.matches('[data-skip]') ? $('#main') : $(a.hash);
    target.scrollIntoView({ behavior: a.matches('[data-skip]') ? 'instant' : 'smooth' });
    target.focus({ preventScroll: true });
    return;
  }
  aim = a.dataset.goto ? { cat: a.dataset.goto } : a.dataset.item ? { cat: 'all', item: a.dataset.item } : a.hash === '#products' ? { cat: 'all' } : null;
  if (a.hash === location.hash || (a.hash === '#home' && !location.hash)) { e.preventDefault(); go(); }
});

// --- inquiry list -----------------------------------------------------------

const KEY = 'mitin.preview.inquiry.v1';
const picked = new Set();
function load() {
  picked.clear();
  try { for (const id of JSON.parse(localStorage.getItem(KEY))?.items ?? []) if (ITEM.has(id)) picked.add(id); } catch { /* storage is off or unreadable: start empty */ }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify({ v: 1, items: [...picked] })); } catch { /* the list still works until the page closes */ }
}
const tray = $('#tray');
let trayTimer = 0;
function labelAdds() {
  for (const b of $$('[data-add]')) {
    const p = ITEM.get(b.dataset.add);
    if (!p) continue;
    const on = picked.has(p.id), short = 'short' in b.dataset && narrow.matches;
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', `${'long' in b.dataset ? 'Add this series to the inquiry list' : 'Add to inquiry list'}: ${p.name}`);
    (b.firstElementChild ?? b).textContent = on ? (short ? 'Added' : 'On your list')
      : 'short' in b.dataset ? 'Add' : 'long' in b.dataset ? 'Add this series to the inquiry list' : 'Add to inquiry list';
  }
}
function renderList() {
  $$('[data-count]').forEach((el) => { el.textContent = picked.size; el.classList.toggle('on', el.classList.contains('count') && picked.size > 0); });
  $$('[data-none]').forEach((el) => { el.hidden = picked.size > 0; });
  const row = (id, withImage) => {
    const p = ITEM.get(id), li = make('li');
    if (withImage) {
      const pic = make('span', { className: 'thumbbox' });
      pic.innerHTML = thumbOf(p);
      li.append(pic, make('div', { textContent: p.name }, make('span', { textContent: p.range })));
    } else li.append(make('span', { textContent: p.cat === 'highup' ? `High Up — ${p.name}` : p.name }));
    const b = make('button', { type: 'button', textContent: 'Remove' });
    b.setAttribute('aria-label', `Remove ${p.name}`);
    b.onclick = () => {
      const home = li.closest('dialog, .f');
      toggle(id, false);
      (home.querySelector('li button') ?? home.querySelector('button, a'))?.focus();
    };
    li.append(b);
    return li;
  };
  $('[data-drawer]').replaceChildren(...[...picked].map((id) => row(id, true)));
  $('[data-picked]').replaceChildren(...[...picked].map((id) => row(id, false)));
  $('[data-drawer]').hidden = !picked.size;
  labelAdds();
  refreshMail();
}
function toggle(id, announce = true) {
  if (picked.has(id)) picked.delete(id); else picked.add(id);
  save();
  renderList();
  clearTimeout(trayTimer);
  if (!announce) return;
  $('p', tray).textContent = `${ITEM.get(id).name} ${picked.has(id) ? 'added' : 'removed'}`;
  tray.hidden = false;
  const hide = () => { if (tray.matches(':hover, :focus-within')) trayTimer = setTimeout(hide, 2000); else tray.hidden = true; };
  trayTimer = setTimeout(hide, 5000);
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-add]'); if (b) toggle(b.dataset.add); });
addEventListener('storage', (e) => { if (e.key === KEY) { load(); renderList(); } });

// --- drawer and phone menu --------------------------------------------------

const drawer = $('#drawer'), menu = $('#menu');
function closeDialog(d) {
  if (d !== drawer || !root.classList.contains('motion')) return d.close();
  d.classList.add('closing');
  setTimeout(() => { d.classList.remove('closing'); d.close(); }, 250);
}
$$('[data-open-list]').forEach((b) => b.addEventListener('click', () => { tray.hidden = true; drawer.showModal(); }));
$('.menubtn').addEventListener('click', () => menu.showModal());
for (const d of [drawer, menu]) {
  d.addEventListener('click', (e) => {
    const link = e.target.closest('[data-close]');
    if (link?.hash) { d.close(); return; }                          // the link itself changes the view
    if (link) return closeDialog(d);
    if (e.target === d && e.clientX < d.getBoundingClientRect().left) closeDialog(d);
  });
  d.addEventListener('cancel', (e) => { e.preventDefault(); closeDialog(d); });
}

// --- forms: one email, two ways to take it with you ----------------------------------
// Nothing leaves the page. The link opens the visitor's own email app; the button copies the same text.

const WORDS = { name: 'name', business: 'business name', email: 'email address' };
function check(field) {
  const message = !field.value.trim() ? `Enter your ${WORDS[field.name]}.` : field.validity.typeMismatch ? 'Enter an email address like name@shop.com.' : '';
  document.getElementById(field.getAttribute('aria-describedby')).textContent = message;
  if (message) field.setAttribute('aria-invalid', 'true'); else field.removeAttribute('aria-invalid');
  return !message;
}
function letter(form) {
  const v = (n) => form.elements[n].value.trim(), wholesale = form.dataset.form === 'wholesale';
  const subject = `${wholesale ? 'Wholesale inquiry' : 'Message'}${v('business') ? ` from ${v('business')}` : ''}`;
  const lines = [`Name: ${v('name')}`, `Business name: ${v('business')}`, `Email: ${v('email')}`];
  if (wholesale) lines.push('', 'Inquiry list:', ...(picked.size ? [...picked].map((id) => { const p = ITEM.get(id); return `- ${p.cat === 'highup' ? 'High Up, ' : ''}${p.name}`; }) : ['(empty)']));
  if (v('message')) lines.push('', 'Message:', v('message'));
  return { subject, body: lines.join('\n') };
}
function refreshMail() {
  for (const form of $$('[data-form]')) {
    const { subject, body: text } = letter(form);
    $('[data-send]', form).href = `mailto:${MAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text.replace(/\n/g, '\r\n'))}`;
  }
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* try the older way */ }
  const area = make('textarea', { value: text, readOnly: true });
  area.style.cssText = 'position:fixed;left:0;top:0;opacity:0';
  const back = document.activeElement;
  document.body.append(area);
  area.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { /* not allowed here */ }
  area.remove();
  back?.focus({ preventScroll: true });
  return ok;
}
for (const form of $$('[data-form]')) {
  const result = $('.result', form), noun = form.dataset.form === 'wholesale' ? 'inquiry' : 'message';
  form.addEventListener('submit', (e) => { e.preventDefault(); $('[data-send]', form).click(); });
  form.addEventListener('input', (e) => { if (e.target.hasAttribute('aria-invalid')) check(e.target); refreshMail(); });
  $('[data-send]', form).addEventListener('click', (e) => {
    refreshMail();
    const bad = $$('[required]', form).filter((f) => !check(f));
    if (bad.length) { e.preventDefault(); result.textContent = ''; bad[0].focus(); return; }
    result.textContent = `Your email app should open now. If it does not, copy the ${noun} and write to ${MAIL}.`;
  });
  $('[data-copyform]', form).addEventListener('click', async () => {
    const { subject, body: text } = letter(form), all = `To: ${MAIL}\nSubject: ${subject}\n\n${text}`;
    if (await copyText(all)) { result.textContent = `Copied. Paste it into an email to ${MAIL}.`; return; }
    const area = make('textarea', { className: 'manual', id: `${form.id}-manual`, value: all, readOnly: true, rows: 8 });
    area.setAttribute('aria-label', `The ${noun} text`);
    result.replaceChildren('This browser did not allow copying. Select the text here instead:', area);
    area.select();
  });
}
$$('[data-copy]').forEach((b) => {
  const label = b.textContent;
  b.setAttribute('aria-live', 'polite');
  b.addEventListener('click', async () => {
    b.textContent = await copyText(MAIL) ? 'Address copied' : 'Could not copy';
    setTimeout(() => { b.textContent = label; }, 2500);
  });
});

// --- start --------------------------------------------------------------------

root.classList.toggle('motion', !calm.matches && !low.matches);
load();
renderList();
go(true);
