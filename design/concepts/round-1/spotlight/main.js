import { mountCan } from './shared/can.js';

// Loaded indirectly by the viewer, listed here as literals so a script can collect them:
// 'shared/can.js' 'shared/vendor/three.module.min.js' 'shared/vendor/RoomEnvironment.js' 'assets/cans/cans.json'

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const HERO = 'cubic-bezier(.16, 1, .3, 1)', EXIT = 'cubic-bezier(.32, 0, .67, 0)';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

/* ------------------------------------------------ series */
const SERIES = [
  { name: 'SpongeBob Moods', flavor: 'Original', light: '#F6D814', fall: '#C47A10', first: 3, cans: ['assets/cans/spongebob-moods-1.webp', 'assets/cans/spongebob-moods-2.webp', 'assets/cans/spongebob-moods-3.webp', 'assets/cans/spongebob-moods-4.webp'] },
  { name: 'Hangyodon', flavor: 'Lemon Warabi Mochi', light: '#7BC2CE', fall: '#23708F', first: 1, cans: ['assets/cans/hangyodon-1.webp', 'assets/cans/hangyodon-2.webp', 'assets/cans/hangyodon-3.webp', 'assets/cans/hangyodon-4.webp'] },
  { name: 'Kuromi Goth', flavor: 'Grape Wagashi', light: '#A67CC8', fall: '#6A3FA3', first: 0, extra: ' · Case of 24', cans: ['assets/cans/kuromi-goth-1.webp', 'assets/cans/kuromi-goth-2.webp', 'assets/cans/kuromi-goth-3.webp', 'assets/cans/kuromi-goth-4.webp'] },
  { name: 'Transformers Autobots', flavor: 'Original', light: '#C57159', fall: '#A8361F', first: 0, cans: ['assets/cans/transformers-autobots-1.webp', 'assets/cans/transformers-autobots-2.webp', 'assets/cans/transformers-autobots-3.webp', 'assets/cans/transformers-autobots-4.webp'] },
];
const idOf = (path) => path.match(/([^/]+)\.webp$/)[1];
const theatre = $('#theatre'), canBox = $('#can'), still = $('#still');
let series = 0, design = SERIES[0].first, viewer = null;

const describe = () => `High Up sparkling water can, ${SERIES[series].name} design ${design + 1}`;

function showCan() {
  const path = SERIES[series].cans[design];
  still.src = path;
  still.alt = describe();
  if (viewer?.supported) viewer.setCan(idOf(path), { duration: 1100 }).catch(() => {});
  else { const p = $('img', canBox); p.src = path; p.alt = describe(); }
  $$('#designs button').forEach((b, i) => b.setAttribute('aria-pressed', i === design));
}

/** Swap a line behind its own mask: old line leaves upwards, new one follows. */
async function swapLine(el, text) {
  const write = () => el.replaceChildren(Object.assign(document.createElement('i'), { textContent: 'High Up · ' }), text);   // phones hide the family name
  if (reduced.matches) return write();
  const token = el._token = {};
  await el.animate([{ transform: 'none' }, { transform: 'translateY(-110%)' }], { duration: 200, easing: EXIT }).finished.catch(() => {});
  if (el._token !== token) return;
  write();
  el.animate([{ transform: 'translateY(110%)' }, { transform: 'none' }], { duration: 700, easing: HERO });
}

function setSeries(i) {
  if (i === series) return;
  series = i;
  const s = SERIES[i];
  design = s.first;
  theatre.style.setProperty('--light', s.light);
  theatre.style.setProperty('--fall', s.fall);
  $$('[data-series]').forEach((b, n) => b.setAttribute('aria-pressed', n === i));
  $('#current').textContent = s.name;
  swapLine($('#spec'), `${s.name} · ${s.flavor} · 330 ml${s.extra ?? ''}`);
  $('#cap-flavor').textContent = s.flavor;
  $('#cap-series').textContent = s.name;
  $$('#designs img').forEach((img, n) => { img.src = s.cans[n]; });
  showCan();
  dip = 1;    // the light drops for a beat, then returns in the new color
  wake();
}
$$('[data-series]').forEach((b) => b.addEventListener('click', () => setSeries(+b.dataset.series)));
$$('[data-design]').forEach((b) => b.addEventListener('click', () => {
  design = +b.dataset.design;
  showCan();
}));

/* ------------------------------------------------ the stage: one rAF loop, native scroll */
const rigs = $$('.rig'), lightRig = $('.light-rig'), headline = $('#headline'), heroUi = $('.hero-ui');
const beats = $$('.beat').map((el) => ({ el, caption: $('.caption', el), lit: null }));
const cur = { x: 0, y: 0, glow: 1 };
let geo, frame = 0, dip = 0, pointer = 0, posed = '';

function measure() {
  const vw = root.clientWidth, h = $('.stage').offsetHeight;
  const small = matchMedia('(max-width: 900px)').matches;
  const cs = getComputedStyle(canBox);
  const cx = parseFloat(cs.left), cy = parseFloat(cs.top), ch = canBox.offsetHeight * 0.86;
  geo = {
    h, small,
    span: theatre.offsetHeight - h,
    dx: small ? 0 : vw * 0.255 - cx,
    dy: small ? h * 0.315 - cy : h * 0.52 - cy,
    scale: clamp(Math.min(small ? h * 0.49 : h * 0.7, 640) / ch, 0.8, 1.14),
  };
}

function step() {
  frame = 0;
  if (!root.classList.contains('film')) return;
  const top = -theatre.getBoundingClientRect().top;
  if (top > theatre.offsetHeight + 100) return;       // off screen: nothing to do
  const s = Math.max(top, 0) / geo.h;
  const move = smooth((s - 0.12) / 0.78);

  // Light: full in the hero, dims between captions, returns with each one.
  let lit = 1 - smooth((s - 0.25) / 0.4);
  for (const b of beats) {
    const r = b.el.getBoundingClientRect(), c = b.caption.getBoundingClientRect();
    const room = r.height - c.height, stick = parseFloat(b.stick ??= getComputedStyle(b.caption).top);
    const inn = smooth((stick + geo.h * (geo.small ? 0.28 : 0.46) - r.top) / (geo.h * (geo.small ? 0.18 : 0.3)));
    const last = b === beats.at(-1);
    const out = last ? 1 : 1 - smooth((stick - r.top - room) / (geo.h * (geo.small ? 0.07 : 0.3)));
    const v = Math.min(inn, out);
    lit = Math.max(lit, v);
    if (b.lit === null || Math.abs(v - b.lit) > 0.004) { b.lit = v; b.caption.style.opacity = v.toFixed(3); }
  }
  dip = dip > 0.01 ? dip * 0.94 : 0;
  const glow = mix(0.34, 1, lit) * (1 - 0.72 * Math.sin(Math.PI * clamp(dip)));

  cur.x += (move * geo.dx - cur.x) * 0.12;
  cur.y += (move * geo.dy - cur.y) * 0.12;
  cur.glow += (glow - cur.glow) * 0.12;
  const t = `translate3d(${cur.x.toFixed(2)}px, ${cur.y.toFixed(2)}px, 0)`;
  for (const r of rigs) r.style.transform = t;
  for (const l of lightRig.children) l.style.opacity = cur.glow.toFixed(3);

  const gone = smooth((s - 0.2) / 0.5);
  headline.style.transform = `translate3d(0, ${(-s * geo.h * 0.62).toFixed(1)}px, 0)`;
  headline.style.opacity = 1 - gone;
  headline.style.setProperty('--k', `${cur.x.toFixed(0)}px`);
  heroUi.style.opacity = 1 - smooth((s - 0.04) / 0.3);

  if (viewer?.supported && !intro) {
    const turn = smooth(top / geo.span);
    const yaw = clamp(mix(-14, 20, turn) + pointer * (1 - move) * 5, -20, 20);
    const scale = mix(1, geo.scale, move);
    const key = `${yaw.toFixed(1)}|${scale.toFixed(3)}`;
    if (key !== posed) { posed = key; viewer.setPose({ yaw, scale }, { duration: 700 }); }
  }
  const settled = !dip && Math.abs(move * geo.dx - cur.x) < 0.1 && Math.abs(move * geo.dy - cur.y) < 0.1 && Math.abs(glow - cur.glow) < 0.002;
  if (!settled) wake();
}
function wake() { frame ||= requestAnimationFrame(step); }
let intro = true;

measure();
new ResizeObserver(() => { beats.forEach((b) => { b.stick = undefined; }); measure(); wake(); }).observe(theatre);
addEventListener('scroll', () => { wake(); condense(); }, { passive: true });
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  theatre.addEventListener('pointermove', (e) => { pointer = clamp((e.clientX / innerWidth - 0.5) * 2, -1, 1); wake(); }, { passive: true });
}
reduced.addEventListener('change', (e) => {
  root.classList.toggle('film', !e.matches && !!viewer?.supported);
  if (e.matches) clearInline();
  measure(); wake();
});
function clearInline() {
  [...rigs, headline, heroUi, ...lightRig.children, ...beats.map((b) => b.caption)].forEach((el) => el.removeAttribute('style'));
  beats.forEach((b) => { b.lit = null; });
}
wake();

mountCan(canBox, {
  cansUrl: 'assets/cans/cans.json', imageBase: 'assets/cans/',
  can: 'spongebob-moods-4', lighting: 'dark', idle: false, restYaw: reduced.matches ? -14 : 12,
  shadowOpacity: 0.7, label: describe,
}).then((controller) => {
  viewer = controller;
  if (!viewer.supported) {                 // no WebGL: fall back to the still layout
    root.classList.remove('film');
    clearInline(); measure();
    return;
  }
  const wanted = idOf(SERIES[series].cans[design]);
  if (viewer.can !== wanted) viewer.setCan(wanted).catch(() => {});
  // The can turns into its resting pose as the light comes up.
  viewer.ready.then(() => { intro = false; posed = ''; if (!reduced.matches) viewer.setPose({ yaw: -14 }, { duration: 1200, ease: 'expo' }); wake(); });
});

/* ------------------------------------------------ navigation */
const nav = $('#nav'), menu = $('#menu');
function condense() { nav.classList.toggle('pill', scrollY > innerHeight * 0.55); }
condense();
$('.menu-btn').addEventListener('click', () => menu.showModal());
function closeMenu() {
  if (reduced.matches) return menu.close();
  menu.classList.add('closing');
  setTimeout(() => { menu.classList.remove('closing'); menu.close(); }, 290);
}
menu.addEventListener('cancel', (e) => { e.preventDefault(); closeMenu(); });
$('.menu-close').addEventListener('click', closeMenu);
$$('a', menu).forEach((a) => a.addEventListener('click', () => { menu.classList.remove('closing'); menu.close(); }));
matchMedia('(min-width: 901px)').addEventListener('change', (e) => { if (e.matches && menu.open) menu.close(); });

/* ------------------------------------------------ rail */
const rail = $('#rail'), cards = $$('.series', rail);
const pad = () => parseFloat(getComputedStyle(rail).paddingLeft);
const railIndex = () => cards.reduce((best, c, i) => Math.abs(c.offsetLeft - rail.offsetLeft - pad() - rail.scrollLeft) < Math.abs(cards[best].offsetLeft - rail.offsetLeft - pad() - rail.scrollLeft) ? i : best, 0);
function moveRail(dir) {
  const visible = Math.max(1, Math.floor((rail.clientWidth - pad()) / (cards[0].offsetWidth + 14)) - 1);
  const to = cards[clamp(railIndex() + dir * visible, 0, cards.length - 1)];
  rail.scrollTo({ left: to.offsetLeft - rail.offsetLeft - pad(), behavior: reduced.matches ? 'auto' : 'smooth' });
}
function railEnds() {
  $('[data-rail="-1"]').disabled = rail.scrollLeft < 8;
  $('[data-rail="1"]').disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 8;
}
$$('[data-rail]').forEach((b) => b.addEventListener('click', () => moveRail(+b.dataset.rail)));
rail.addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  e.preventDefault();
  moveRail(e.key === 'ArrowRight' ? 1 : -1);
});
rail.addEventListener('scroll', railEnds, { passive: true });
new ResizeObserver(railEnds).observe(rail);

/* ------------------------------------------------ catalog */
const items = $('#items'), rows = $$('.item', items);
function filterBy(cat) {
  let n = 0;
  rows.forEach((r) => { r.hidden = cat !== 'all' && r.dataset.cat !== cat; n += !r.hidden; });
  $$('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.filter === cat));
  $('#cat-status').textContent = `${n} products shown`;
}
$$('[data-filter]').forEach((b) => b.addEventListener('click', () => filterBy(b.dataset.filter)));
$$('[data-filter-link]').forEach((a) => a.addEventListener('click', () => filterBy(a.dataset.filterLink)));
$$('[data-view]').forEach((b) => b.addEventListener('click', () => {
  const list = b.dataset.view === 'list';
  items.className = `items ${list ? 'list' : 'cards'}`;
  $('.cols').style.display = list ? '' : 'none';
  $('.note').hidden = !list;
  $$('[data-view]').forEach((o) => o.setAttribute('aria-pressed', o === b));
}));

/* ------------------------------------------------ inquiry list */
const list = new Map();
const tray = $('#tray');
let listAhead = true;   // the tray points down to the form, so it retires once the form is reached
function product(id) {
  const row = rows.find((r) => r.dataset.id === id);
  if (row) { const i = $('img', row); return { name: $('h3', row).textContent, src: i.getAttribute('src'), half: false }; }
  const card = $(`.series [data-add="${id}"]`).closest('.series');
  return { name: $('h4', card).textContent, src: $('img', card).getAttribute('src') };
}
function toggle(id) {
  if (list.has(id)) list.delete(id); else list.set(id, product(id));
  $$(`[data-add="${id}"]`).forEach((b) => {
    const on = list.has(id);
    b.setAttribute('aria-pressed', on);
    b.firstElementChild.textContent = on ? 'Added' : 'Add';
  });
  renderList();
}
function renderTray() {
  const on = list.size > 0 && listAhead;
  tray.classList.toggle('on', on);
  tray.inert = !on;
}
function renderList() {
  const n = list.size;
  $$('[data-count]').forEach((el) => { el.textContent = n; });
  $('.counter').classList.toggle('has', n > 0);
  $('#tray-text').textContent = n ? `${n} product${n > 1 ? 's' : ''} on your list` : '';
  const img = ({ src }) => Object.assign(new Image(), { src, alt: '' });
  $('#tray-thumbs').replaceChildren(...[...list.values()].slice(-3).map(img));
  $('#picked-empty').hidden = n > 0;
  $('#picked').replaceChildren(...[...list].map(([id, p]) => {
    const li = document.createElement('li'), name = document.createElement('span'), rm = document.createElement('button');
    name.textContent = p.name;
    rm.type = 'button'; rm.textContent = 'Remove'; rm.setAttribute('aria-label', `Remove ${p.name}`);
    rm.addEventListener('click', () => { toggle(id); ($('#picked button') ?? $('#f-name')).focus(); });
    li.append(img(p), name, rm);
    return li;
  }));
  renderTray();
}
$$('[data-add]').forEach((b) => b.addEventListener('click', () => toggle(b.dataset.add)));
addEventListener('scroll', () => {
  const ahead = $('#wholesale').getBoundingClientRect().top > innerHeight * 0.75;
  if (ahead !== listAhead) { listAhead = ahead; renderTray(); }
}, { passive: true });

/* ------------------------------------------------ mock form */
const form = $('#form');
const messages = { name: 'Add your name.', business: 'Add your business name.', email: 'Add an email address like name@store.com.' };
function check(input) {
  const ok = input.checkValidity(), id = `${input.id}-err`;
  let err = document.getElementById(id);
  if (ok) { err?.remove(); input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); return true; }
  if (!err) { err = document.createElement('p'); err.id = id; err.className = 'err'; input.after(err); }
  err.textContent = messages[input.name];
  input.setAttribute('aria-invalid', 'true');
  input.setAttribute('aria-describedby', id);
  return false;
}
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const bad = $$('input', form).filter((i) => !check(i));
  if (bad.length) { $('#result').textContent = ''; bad[0].focus(); return; }
  $('#result').textContent = 'The form works, but nothing was sent. This is a prototype. To reach MITIN now, write to customerservice@mitinusa.com.';
});
$$('input', form).forEach((i) => i.addEventListener('input', () => { if (i.getAttribute('aria-invalid')) check(i); }));

/* ------------------------------------------------ headings: a masked rise, from a visible resting state */
if (!reduced.matches) {
  const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    seen.unobserve(e.target);
    e.target.animate([{ clipPath: 'inset(0 0 100% 0)', transform: 'translateY(60%)' }, { clipPath: 'inset(0 0 -20% 0)', transform: 'none' }], { duration: 850, easing: HERO });
  }));
  $$('.rise').forEach((h) => { if (h.getBoundingClientRect().top > innerHeight) seen.observe(h); });
}

/* ------------------------------------------------ direction sheet: easing demo */
$('#play').addEventListener('click', () => $$('.track').forEach((t) => {
  if (reduced.matches) return;
  const x = t.clientWidth - 14;
  t.firstElementChild.getAnimations().forEach((a) => a.cancel());
  t.firstElementChild.animate([{ transform: 'none' }, { transform: `translateX(${x}px)` }], { duration: 1200, easing: t.dataset.ease, fill: 'forwards' });
}));
