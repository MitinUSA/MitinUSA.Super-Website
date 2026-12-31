import { mountCan } from './shared/can.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const EASE = { in: 'cubic-bezier(.22,1,.36,1)', hero: 'cubic-bezier(.16,1,.3,1)', out: 'cubic-bezier(.32,0,.67,0)' };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const inOut = (t) => t * t * (3 - 2 * t);

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const narrow = matchMedia('(max-width: 959px)');
const low = matchMedia('(max-height: 559px)');

// --- the room -------------------------------------------------------------

const SERIES = {
  'snoopy-pastel': { name: 'Snoopy Pastel', flavor: 'Grape Wagashi', caseText: '' },
  'line-friends': { name: 'Line Friends', flavor: 'Original', caseText: '' },
  hangyodon: { name: 'Hangyodon', flavor: 'Lemon Warabi Mochi', caseText: '' },
  'kuromi-goth': { name: 'Kuromi Goth', flavor: 'Grape Wagashi', caseText: ' · Case of 24' },
};
const state = { series: 'snoopy-pastel', design: 1 };

const bar = $('#bar'), room = $('.room'), stage = $('.stage'), hero = $('.hero');
const canBox = $('.stage .can'), plinth = $('.plinth'), poster = $('.poster'), wallText = $('.wall-t');
const notes = $$('.note'), progressLine = $('.progress i');
let viewer = null;

const canId = () => `${state.series}-${state.design}`;
const canAlt = () => `High Up sparkling water can, ${SERIES[state.series].name} series, design ${state.design}`;

/** Text that changes with the series slides up from under its own line. */
function setText(el, text) {
  if (el.textContent === text) return;
  el.textContent = text;
  if (!root.classList.contains('motion')) return;
  el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: EASE.in });
}

function fillLabels() {
  const s = SERIES[state.series];
  const values = { name: s.name, flavor: s.flavor, case: s.caseText, n: String(state.design), flavorNote: s.flavor === 'Original' ? 'Flavor' : 'Flavor as printed on the can' };
  for (const el of $$('[data-f]', room)) setText(el, values[el.dataset.f]);
  $('.exhibit-h').textContent = s.name;
}

function fitWall() {
  // Optical size changes the letter widths, so measure at the real size and correct once more.
  const box = $('.wall').clientWidth, cap = innerHeight * 0.32;
  let size = 100;
  for (let i = 0; i < 4; i++) {
    wallText.style.fontSize = `${size.toFixed(2)}px`;
    size = Math.min(size * (box / wallText.getBoundingClientRect().width), cap);
  }
  wallText.style.fontSize = `${size.toFixed(2)}px`;
}

let wallRun = 0;
async function changeWall() {
  const run = ++wallRun;
  const moving = root.classList.contains('motion') && now.p0 > 0.5;
  if (moving) {
    await wallText.animate([{ translate: '0 0' }, { translate: '0 -125%' }], { duration: 260, easing: EASE.out, fill: 'forwards' }).finished.catch(() => {});
    if (run !== wallRun) return;
  }
  wallText.textContent = SERIES[state.series].name;
  fitWall();
  wallText.getAnimations().forEach((a) => a.cancel());
  if (moving) wallText.animate([{ translate: '0 125%' }, { translate: '0 0' }], { duration: 800, easing: EASE.hero });
}

function showCan() {
  const src = `assets/cans/${canId()}.webp`;
  poster.src = src;
  poster.alt = canAlt();
  $('.still').src = src;
  if (viewer?.supported) viewer.setCan(canId(), { duration: 1000 }).catch(() => {});
}

function markDesign() {
  $$('.designs button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.n === state.design)));
}

function chooseSeries(series) {
  if (series === state.series) return;
  state.series = series;
  state.design = 1;
  room.dataset.room = series;
  $('#wholesale').dataset.room = series;
  paintBar();
  $$('.series button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.series === series)));
  $$('.designs button').forEach((b, i) => {
    const img = $('img', b);
    img.src = `assets/cans/${series}-${b.dataset.n}.webp`;
    if (root.classList.contains('motion')) {
      img.animate([{ transform: 'translateY(16px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 500, delay: i * 50, easing: EASE.in, fill: 'backwards' });
    }
  });
  markDesign();
  fillLabels();
  changeWall();
  showCan();
}

$('.series').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) chooseSeries(b.dataset.series);
});
$('.designs').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b || +b.dataset.n === state.design) return;
  state.design = +b.dataset.n;
  markDesign();
  fillLabels();
  showCan();
});

// --- scroll ---------------------------------------------------------------
// One loop reads the scroll position, smooths it and places the can and its plinth.

const now = { p0: 0, p1: 0, look: 0 };
const goal = { p0: 0, p1: 0, look: 0 };
let box = null, raf = 0, last = 0, near = [];

function measure() {
  const css = getComputedStyle(room);
  const px = (name) => parseFloat(css.getPropertyValue(name));
  box = { vh: stage.clientHeight, vw: stage.clientWidth, h0: px('--h0'), h1: px('--h1'), ground: px('--ground'), cx0: px('--cx0'), boxH: canBox.offsetHeight, boxW: canBox.offsetWidth, plinthW: plinth.offsetWidth };
}

function readScroll() {
  bar.classList.toggle('scrolled', scrollY > 8);
  const rect = room.getBoundingClientRect();
  const inRoom = rect.bottom > bar.offsetHeight / 2;
  if (inRoom !== bar.inRoom) { bar.inRoom = inRoom; paintBar(); }
  if (!root.classList.contains('motion') || !box) return;
  const s = -rect.top / box.vh;
  const scene = (rect.height / box.vh) - 1;                      // screens of pinned travel
  goal.p0 = clamp(s / (narrow.matches ? 0.5 : 0.85));
  goal.p1 = clamp((s - 0.6) / (scene - 0.75));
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

function paintBar() {
  if (bar.inRoom) bar.dataset.room = state.series; else delete bar.dataset.room;
}

function place() {
  const b = box, t = inOut(now.p0);
  const h = lerp(b.h0, b.h1, t), cx = lerp(b.cx0, b.vw / 2, t);
  const base = viewer?.supported ? b.h1 : b.h0;                  // the poster is drawn at h0
  const scale = h / base;
  canBox.style.transform = `translate(${(cx - b.boxW / 2).toFixed(2)}px, ${(b.ground - b.boxH / 2 - h / 2).toFixed(2)}px)`;
  if (viewer?.supported) {
    const yaw = now.p1 > 0 || now.p0 >= 1 ? lerp(-20, 20, now.p1) : lerp(-12, -20, t);
    viewer.setPose({ yaw: clamp(yaw + now.look * 5 * (1 - t), -20, 20), pitch: 3, scale }, { duration: 0 });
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
const daylight = $('.daylight');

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
  fitWall();
  if (motion) {
    readScroll();
    Object.assign(now, goal);
    place();
  } else {
    cancelAnimationFrame(raf);
    raf = 0;
    for (const el of [canBox, plinth, poster, wallText]) el.style.transform = '';
    daylight.style.translate = '';
    if (viewer?.supported) viewer.setPose({ yaw: -12, pitch: 3, scale: box.h0 / box.h1 }, { duration: 0 });
    readScroll();
  }
}
addEventListener('scroll', readScroll, { passive: true });
let resizing = 0;
addEventListener('resize', () => { cancelAnimationFrame(resizing); resizing = requestAnimationFrame(() => { setMode(); moveInk(false); railButtons(); }); });
calm.addEventListener('change', setMode);
document.fonts?.ready.then(() => { fitWall(); moveInk(false); });

// The can turns a few degrees towards the pointer, in the hero only.
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  room.addEventListener('pointermove', (e) => { goal.look = clamp((e.clientX / innerWidth - 0.5) * 2, -1, 1); wake(); });
  room.addEventListener('pointerleave', () => { goal.look = 0; wake(); });
}

setMode();
mountCan(canBox, {
  cansUrl: 'assets/cans/cans.json', imageBase: 'assets/cans/', can: canId(), lighting: 'light',
  idle: false, restYaw: -12, restPitch: 3, fit: 0.8, shadowColor: '#1B1A22', shadowOpacity: 0.42, label: canAlt,
}).then((controller) => {
  viewer = controller;
  if (viewer.can && viewer.can !== canId()) viewer.setCan(canId()).catch(() => {});
  setMode();
  root.dataset.ready = String(viewer.supported);
  // Fetch the other hero cans once the first one is standing.
  for (const series of Object.keys(SERIES)) for (let n = 1; n <= 4; n++) new Image().src = `assets/cans/${series}-${n}.webp`;
});

// --- images arrive with a wipe ---------------------------------------------
// They rest fully visible; the wipe only plays for pictures that start below the screen.

const wipe = new IntersectionObserver((entries) => {
  let i = 0;
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    wipe.unobserve(entry.target);
    if (!root.classList.contains('motion')) continue;
    entry.target.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 600, delay: Math.min(i++, 5) * 50, easing: EASE.in, fill: 'backwards' });
  }
}, { rootMargin: '0px 0px 40px' });
$$('.tile .field, .roomcard .field, .card .field').forEach((el) => { if (el.getBoundingClientRect().top > innerHeight) wipe.observe(el); });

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

// --- catalog ----------------------------------------------------------------

const cards = $('#cards'), tabs = $('.tabs'), ink = $('.tabs .ink');
function moveInk(animate = true) {
  const b = $('[aria-pressed=true]', tabs);
  if (!animate) ink.style.transition = 'none';
  ink.style.transform = `translateX(${b.offsetLeft}px) scaleX(${b.offsetWidth / 100})`;
  if (!animate) { ink.offsetWidth; ink.style.transition = ''; }
}
function settleCards() {
  if (!root.classList.contains('motion')) return;
  $$('.card:not([hidden])', cards).forEach((c, i) => c.animate(
    [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
    { duration: 420, delay: Math.min(i, 5) * 40, easing: EASE.in, fill: 'backwards' }));
}
function filter(cat) {
  $$('button', tabs).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === cat)));
  let n = 0;
  for (const c of $$('.card', cards)) { c.hidden = cat !== 'all' && c.dataset.cat !== cat; n += !c.hidden; }
  $('[data-shown]').textContent = n;
  moveInk();
  settleCards();
}
tabs.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && b.getAttribute('aria-pressed') !== 'true') filter(b.dataset.filter); });
$('.views').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b || cards.dataset.view === b.dataset.view) return;
  cards.dataset.view = b.dataset.view;
  $('.catalog').classList.toggle('is-list', b.dataset.view === 'list');
  $$('.views button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  labelAdds();
  settleCards();
});
$$('[data-goto]').forEach((a) => a.addEventListener('click', () => filter(a.dataset.goto)));
$$('.tile').forEach((a) => a.addEventListener('click', () => filter('all')));

// --- inquiry list -----------------------------------------------------------

const picked = new Map();
const product = (id) => {
  if (id === 'line-city') return { name: 'Line City', detail: 'High Up', img: 'assets/cans/line-city-2.webp' };
  const c = $(`#item-${id}`);
  return { name: c.dataset.name, detail: $('.c-r', c).textContent, img: $('img', c).getAttribute('src') };
};
const tray = $('#tray');
let trayTimer = 0;
function labelAdds() {
  const list = cards.dataset.view === 'list' && narrow.matches;
  for (const b of $$('[data-add]')) {
    const on = picked.has(b.dataset.add), name = product(b.dataset.add).name;
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', `Add ${name} to inquiry list`);
    const short = list && b.closest('.card');
    (b.firstElementChild ?? b).textContent = on ? (short ? 'Added' : 'On your list') : (short ? 'Add' : 'Add to inquiry list');
  }
}
function renderList() {
  $$('[data-count]').forEach((el) => { el.textContent = picked.size; el.classList.toggle('on', el.classList.contains('count') && picked.size > 0); });
  $$('[data-none]').forEach((el) => { el.hidden = picked.size > 0; });
  const row = (id, p, withImage) => {
    const li = document.createElement('li');
    if (withImage) {
      const img = new Image();
      img.src = p.img; img.alt = '';
      const div = document.createElement('div'), sub = document.createElement('span');
      div.textContent = p.name; sub.textContent = p.detail; div.append(sub);
      li.append(img, div);
    } else li.append(Object.assign(document.createElement('span'), { textContent: p.name }));
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Remove' });
    b.setAttribute('aria-label', `Remove ${p.name}`);
    b.onclick = () => {
      const home = li.closest('dialog, .f');
      toggle(id, false);
      (home.querySelector('li button') ?? home.querySelector('button, a'))?.focus();
    };
    li.append(b);
    return li;
  };
  $('[data-drawer]').replaceChildren(...[...picked].map(([id, p]) => row(id, p, true)));
  $('[data-picked]').replaceChildren(...[...picked].map(([id, p]) => row(id, p, false)));
  $('[data-drawer]').hidden = !picked.size;
  labelAdds();
}
function toggle(id, announce = true) {
  if (picked.has(id)) picked.delete(id); else picked.set(id, product(id));
  renderList();
  clearTimeout(trayTimer);
  if (!announce) return;
  $('p', tray).textContent = `${product(id).name} ${picked.has(id) ? 'added' : 'removed'}`;
  tray.hidden = false;
  trayTimer = setTimeout(() => { if (!tray.matches(':hover, :focus-within')) tray.hidden = true; }, 6000);
}
$$('[data-add]').forEach((b) => b.addEventListener('click', () => toggle(b.dataset.add)));
renderList();

// --- drawer and phone menu --------------------------------------------------

const drawer = $('#drawer'), menu = $('#menu');
function closeDialog(d) {
  if (d !== drawer || !root.classList.contains('motion')) return d.close();
  d.classList.add('closing');
  setTimeout(() => { d.classList.remove('closing'); d.close(); }, 250);
}
$$('[data-open-list]').forEach((b) => b.addEventListener('click', () => { tray.hidden = true; drawer.showModal(); }));
$('.menubtn').addEventListener('click', () => { menu.dataset.room = state.series; menu.showModal(); });
for (const d of [drawer, menu]) {
  d.addEventListener('click', (e) => {
    const link = e.target.closest('[data-close]');
    if (!link && e.target !== d) return;
    if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientX >= r.left) return; }
    if (link?.hash) {                                              // let the page scroll once the dialog is out of the way
      e.preventDefault();
      d.close();
      const target = $(link.hash);
      target.scrollIntoView({ behavior: 'instant' });
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    } else closeDialog(d);
  });
  d.addEventListener('cancel', (e) => { e.preventDefault(); closeDialog(d); });
}

// --- form: checks itself, sends nothing ---------------------------------------

const form = $('#inquiry'), result = $('.result');
function check(field) {
  const empty = !field.value.trim();
  const message = empty ? `Enter your ${{ name: 'name', business: 'business name', email: 'email address' }[field.name]}.`
    : field.validity.typeMismatch ? 'Enter an email address like name@shop.com.' : '';
  document.getElementById(field.getAttribute('aria-describedby')).textContent = message;
  if (message) field.setAttribute('aria-invalid', 'true'); else field.removeAttribute('aria-invalid');
  return !message;
}
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const bad = $$('[required]', form).filter((f) => !check(f));
  if (bad.length) { result.textContent = ''; bad[0].focus(); return; }
  const n = picked.size;
  result.textContent = `The inquiry is complete, with ${n} ${n === 1 ? 'product' : 'products'} on the list. Nothing was sent: this is a prototype.`;
  result.focus();
});
form.addEventListener('input', (e) => { if (e.target.hasAttribute('aria-invalid')) check(e.target); });

// --- direction sheet: easing demos ----------------------------------------------

$('.play').addEventListener('click', () => {
  for (const dot of $$('.track b')) {
    const far = dot.parentElement.clientWidth - dot.offsetWidth;
    dot.getAnimations().forEach((a) => a.cancel());
    dot.animate([{ transform: 'none' }, { transform: `translateX(${far}px)` }], { duration: calm.matches ? 1 : +dot.dataset.ms, easing: dot.dataset.ease, fill: 'forwards' });
  }
});
