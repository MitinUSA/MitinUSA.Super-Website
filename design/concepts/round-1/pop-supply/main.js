import { mountCan } from './shared/can.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const HERO = 'cubic-bezier(0.16, 1, 0.3, 1)', EXIT = 'cubic-bezier(0.32, 0, 0.67, 0)';
const clamp = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b), lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
root.classList.add('js');
// The pinned scene needs motion to be welcome and a screen tall enough to hold it.
const wantMotion = () => !calm.matches && innerHeight >= 600;
root.classList.toggle('motion', wantMotion());

/* ---------- poster type: stretch every line until it fills its shelf ---------- */
const TRIM = 0.032;               // side bearings and trailing letter-space, in em
const WIDTHS = [50, 75, 100, 125, 150], cache = new Map();
const probe = document.createElement('span');
probe.style.cssText = 'position:absolute;left:-9999px;top:0;white-space:nowrap;visibility:hidden;font:900 200px/1 Anybody,Impact,"Arial Narrow",sans-serif;text-transform:uppercase;letter-spacing:.012em';
probe.setAttribute('aria-hidden', 'true');
document.body.append(probe);
function widths(text) {          // line width in em at each step of the width axis
  if (!cache.has(text)) {
    probe.textContent = text;
    cache.set(text, WIDTHS.map((w) => { probe.style.fontStretch = w + '%'; return probe.getBoundingClientRect().width / 200; }));
  }
  return cache.get(text);
}
function fit(el) {
  const rows = $$('.row', el).filter((r) => r.clientWidth);
  if (!rows.length) return;
  const lines = +el.dataset.lines || rows.length, lead = +el.dataset.lead || 0.78;
  let px = (innerHeight * (+(innerWidth < 900 && el.dataset.hmaxS || el.dataset.hmax) || 1)) / (lines * lead);
  for (const r of rows) px = Math.min(px, r.clientWidth / (widths(r.textContent)[0] - TRIM));
  el.style.setProperty('--px', px.toFixed(2) + 'px');
  for (const r of rows) {
    const need = r.clientWidth / px + TRIM, em = widths(r.textContent);
    let i = em.findIndex((v) => v >= need);
    if (i < 0) i = WIDTHS.length - 1;
    const w = i === 0 ? 50 : clamp(lerp(WIDTHS[i - 1], WIDTHS[i], (need - em[i - 1]) / ((em[i] - em[i - 1]) || 1)), 50, 150);
    r.firstElementChild.style.setProperty('--w', w.toFixed(2));
  }
}
const fitAll = () => $$('.fit').forEach(fit);

/* ---------- hero and scroll scene ---------- */
const SERIES = {
  'spongebob-moods': { name: 'SpongeBob Moods', field: 'blue', flavor: 'Original', can: 1, poster: 'assets/cans/spongebob-moods-1.webp' },
  'line-space': { name: 'Line Space', field: 'yuzu', flavor: 'Grape Wagashi', can: 2, poster: 'assets/cans/line-space-2.webp' },
  hangyodon: { name: 'Hangyodon', field: 'strawberry', flavor: 'Lemon Warabi Mochi', can: 2, poster: 'assets/cans/hangyodon-2.webp' },
  'kuromi-goth': { name: 'Kuromi Goth', field: 'melon', flavor: 'Grape Wagashi', can: 3, poster: 'assets/cans/kuromi-goth-3.webp', case24: true },
};
const ORDER = Object.keys(SERIES);
const INK = { blue: 'milk', yuzu: 'black', strawberry: 'black', melon: 'black' };
const show = $('.show'), stage = $('.stage'), box = $('#can'), front = $('#front'), caps = $$('.cap');
const poster = $('img', box);
let current = 'spongebob-moods', can = null, shownCan = 'spongebob-moods-1', spots = [], swapping = null;

const idOf = (s, n) => `${s}-${n ?? SERIES[s].can}`;
const label = (id) => `High Up sparkling water can, ${SERIES[id.replace(/-\d$/, '')].name} design. Drag or use the arrow keys to turn it.`;
function setCan(id, duration) {
  if (id === shownCan) return;
  shownCan = id;
  if (can?.supported) can.setCan(id, { duration }).catch(() => {});
  else { poster.src = `assets/cans/${id}.webp`; poster.alt = label(id).split('.')[0]; }
}

// The scene always tours the three series that are not in the hero, so every wipe changes color.
function dressScene() {
  const i = ORDER.indexOf(current);
  caps.forEach((cap, n) => {
    const s = ORDER[(i + n + 1) % 4], d = SERIES[s];
    cap.dataset.series = s;
    cap.className = `cap c${n + 1} f-${d.field}`;
    const name = $('[data-name]', cap);
    if (name) name.textContent = d.name;
    const still = $('.still', cap);
    still.src = d.poster;
    still.alt = `High Up sparkling water can, ${d.name} design`;
    if (n === 0) {
      const h = $('.fit', cap), words = d.flavor.split(' ');
      h.innerHTML = words.map((w) => `<span class="row"><b style="--w:60">${w}</b></span>`).join(' ');
      fit(h);
    }
  });
}

function measure() {
  const st = stage.getBoundingClientRect();
  const hero = { x: box.offsetLeft + box.offsetWidth / 2, y: box.offsetTop + box.offsetHeight / 2, h: box.offsetHeight / 1.6 };
  spots = [hero, ...caps.map((c) => {
    const r = $('.still', c).getBoundingClientRect();
    return { x: r.left - st.left + r.width / 2, y: r.top - st.top + r.height / 2, h: r.height / 1.045 };
  })];
}

// Scroll distance in screens. Each wipe is a hard edge; between wipes the can keeps turning.
const WIPES = [[0.06, 0.5], [0.82, 1.24], [1.54, 1.94]], END = 2.5;
const TURN = [[0, -9, 6], [0.5, -18, -5], [0.82, 12, -4], [1.24, 18, 5], [1.54, -10, 4], [1.94, -17, -4], [END, 17, 4]];
let s = 0, raf = 0, navDark = null;
function paint() {
  const p = WIPES.map(([a, b]) => clamp((s - a) / (b - a)));
  caps.forEach((c, i) => { c.style.clipPath = p[i] >= 1 ? 'none' : `inset(${((1 - p[i]) * 100).toFixed(3)}% 0 0 0)`; });
  front.style.clipPath = p[0] > 0 ? `inset(0 0 ${(p[0] * 100).toFixed(3)}% 0)` : 'none';

  const step = p.filter((v) => v > 0.46).length;
  let id = idOf(current);
  if (step) {
    const sr = caps[step - 1].dataset.series;
    id = idOf(sr);
    if (step === 3) {
      const n = clamp(Math.floor((s - 1.94) / ((END - 1.94) / 4)), 0, 3);
      id = idOf(sr, n + 1);
      $$('.pips li').forEach((li, i) => li.classList.toggle('on', i === n));
    }
  }
  if (!swapping) setCan(id, 450);

  let k = p.filter((v) => v > 0).length;                    // move between the two spots around this wipe
  const a = spots[Math.max(k - 1, 0)], b = spots[k], t = k ? smooth(p[k - 1]) : 1;
  const x = lerp(a.x, b.x, t), y = lerp(a.y, b.y, t), h = lerp(a.h, b.h, t);
  box.style.transform = `translate3d(${(x - spots[0].x).toFixed(1)}px,${(y - spots[0].y).toFixed(1)}px,0)`;
  let j = TURN.findIndex((q) => q[0] >= s); if (j < 0) j = TURN.length - 1;
  const q = TURN[Math.max(j - 1, 0)], r = TURN[j], m = r[0] > q[0] ? smooth(clamp((s - q[0]) / (r[0] - q[0]))) : 1;
  can?.setPose({ yaw: lerp(q[1], r[1], m), roll: lerp(q[2], r[2], m), pitch: 3, scale: h / spots[0].h }, { duration: 0 });
}
function navTone() {
  const y = 58;
  const dark = $$('[data-dark]').some((el) => { const r = el.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
  if (dark !== navDark) { navDark = dark; $('#nav').classList.toggle('dark', dark); }
  const by = innerHeight - 40;
  $('#tray').classList.toggle('dark', $$('[data-dark]').some((el) => { const r = el.getBoundingClientRect(); return r.top <= by && r.bottom > by; }));
  const f = $('#form').getBoundingClientRect();
  $('#tray').style.visibility = f.top < innerHeight && f.bottom > 0 ? 'hidden' : '';
}
function tick() {
  raf = 0;
  navTone();
  if (!root.classList.contains('motion')) return;
  const goal = clamp((scrollY - show.offsetTop) / innerHeight, 0, END + 0.2);
  if (Math.abs(goal - s) > 1.2) s = goal;                   // a jump, not a scroll
  s = Math.abs(goal - s) < 0.0006 ? goal : lerp(s, goal, 0.14);
  paint();
  if (s !== goal) raf = requestAnimationFrame(tick);
}
const ask = () => { raf ||= requestAnimationFrame(tick); };
addEventListener('scroll', ask, { passive: true });

function layout() {
  root.classList.toggle('motion', wantMotion());
  if (!wantMotion()) {
    box.style.transform = front.style.clipPath = '';
    caps.forEach((c) => { c.style.clipPath = ''; });
    can?.setPose({ yaw: -9, roll: 6, pitch: 3, scale: 1 }, { duration: 0 });
    setCan(idOf(current), 0);
  }
  fitAll(); measure(); arrows(); ask();
}
let lastW = innerWidth, lastH = innerHeight, timer;
addEventListener('resize', () => {
  // A phone's address bar sliding away is not a new layout.
  if (innerWidth === lastW && Math.abs(innerHeight - lastH) < 130 && matchMedia('(pointer: coarse)').matches) return ask();
  clearTimeout(timer);
  timer = setTimeout(() => { lastW = innerWidth; lastH = innerHeight; layout(); }, 60);
});
calm.addEventListener('change', layout);
front.addEventListener('focusin', () => { if (s > 0.05 && root.classList.contains('motion')) scrollTo(0, show.offsetTop); });

/* ---------- the signature: a new color grows out of the button ---------- */
const tinted = $$('.pitch p, .link, #swName, .ticker', front);
tinted.forEach((el) => el.classList.add('tint'));
let faces = $$('.face');
const spare = faces[0].cloneNode(true);
spare.style.visibility = 'hidden';
faces[0].after(spare);
faces.push(spare);
let wiping = null;
function choose(key, button) {
  if (key === current) return;
  wiping?.finish();
  current = key;
  const d = SERIES[key], ms = 750, motion = !calm.matches;
  $$('.dot').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.series === key)));
  const [old, next] = faces;
  next.className = `face f-${d.field}`;
  next.style.cssText = 'visibility:visible;z-index:2';
  old.style.zIndex = 1;
  const st = stage.getBoundingClientRect(), b = button.getBoundingClientRect();
  const cx = b.left - st.left + b.width / 2, cy = b.top - st.top + b.height / 2;
  const R = Math.hypot(Math.max(cx, st.width - cx), Math.max(cy, innerHeight - cy)) + 4;
  // Text over the field flips color at the moment the edge of the circle reaches it.
  for (const el of tinted) {
    const r = el.getBoundingClientRect();
    const dist = Math.hypot(clamp(cx, r.left - st.left, r.right - st.left) - cx, clamp(cy, r.top - st.top, r.bottom - st.top) - cy) + Math.min(r.width, 200) * 0.5;
    el.style.transitionDelay = motion ? `${Math.max(0, (-Math.log2(1 - clamp(dist / R, 0, 0.98)) / 10) * ms - 40)}ms` : '0ms';
  }
  front.className = `hero-front f-${d.field}`;
  root.style.setProperty('--field-now', `var(--${d.field})`);
  root.style.setProperty('--ink-now', `var(--${INK[d.field]})`);
  $('meta[name=theme-color]').content = { blue: '#2447F9', yuzu: '#FFD534', strawberry: '#FF5A4E', melon: '#19C28A' }[d.field];
  $('#swName').innerHTML = `<strong>${d.name}</strong><span>High Up · ${d.flavor}</span>`;
  const fl = $('#stFlavor'), cs = $('#stCase');
  fl.textContent = d.flavor;
  cs.hidden = !d.case24;
  if (motion) [fl, cs, $('.k1'), $('.k2')].forEach((el, i) => settle(el, i * 45, 16));
  const done = () => {
    if (wiping !== anim) return;
    wiping = null;
    old.style.cssText = 'visibility:hidden';
    next.style.cssText = '';
    stage.style.background = $('.hero').style.background = `var(--${d.field})`;
    faces = [next, old];
    dressScene(); measure(); ask();
  };
  const anim = motion
    ? next.animate([{ clipPath: `circle(26px at ${cx}px ${cy}px)` }, { clipPath: `circle(${R}px at ${cx}px ${cy}px)` }], { duration: ms, easing: HERO })
    : next.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150 });
  wiping = anim;
  anim.onfinish = done;
  swapping = key;
  setCan(idOf(key), 650);
  swapping = null;
}
function settle(el, delay, turn) {
  if (!el || el.hidden) return;
  const cs = getComputedStyle(el), r = cs.getPropertyValue('--r') || '0deg', tx = cs.getPropertyValue('--tx') || '-50%';
  el.animate([{ transform: `translate(${tx},-50%) rotate(calc(${r} + ${turn}deg)) scale(.86)` }, { transform: `translate(${tx},-50%) rotate(${r}) scale(1)` }], { duration: 500, delay, easing: HERO, fill: 'backwards' });
}
$$('.dot').forEach((b) => b.addEventListener('click', () => choose(b.dataset.series, b)));

$('#pause').addEventListener('click', (e) => {
  const off = $('.belt').classList.toggle('paused');
  e.currentTarget.classList.toggle('off', off);
  e.currentTarget.setAttribute('aria-label', off ? 'Play the moving brand names' : 'Pause the moving brand names');
});

/* ---------- parade rail ---------- */
const rail = $('#parade'), prev = $('#prev'), next = $('#next');
function arrows() {
  prev.disabled = rail.scrollLeft < 4;
  next.disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 4;
}
const slide = (dir) => {
  const w = rail.firstElementChild.offsetWidth, n = Math.max(1, Math.floor(rail.clientWidth / w) - 1);
  rail.scrollTo({ left: (Math.round(rail.scrollLeft / w) + dir * n) * w, behavior: calm.matches ? 'auto' : 'smooth' });
};
prev.addEventListener('click', () => slide(-1));
next.addEventListener('click', () => slide(1));
rail.addEventListener('scroll', arrows, { passive: true });
rail.addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  e.preventDefault();
  slide(e.key === 'ArrowRight' ? 1 : -1);
});

/* ---------- inquiry list ---------- */
const list = new Map();
const cleanName = (b) => b.getAttribute('aria-label').replace(/^(Add|Remove) /, '').replace(/ (to|from) inquiry list$/, '').replace(/^High Up /, '');
const pictureOf = (b) => b.closest('li, tr, section').querySelector('img').getAttribute('src');
const names = new Map();
$$('[data-add]').forEach((b) => { if (!names.has(b.dataset.add)) names.set(b.dataset.add, cleanName(b)); });
function renderList() {
  const n = list.size;
  $$('[data-count]').forEach((c) => { c.textContent = n; });
  $('.listbtn').setAttribute('aria-label', `Inquiry list, ${n} ${n === 1 ? 'product' : 'products'}`);
  $$('[data-add]').forEach((b) => {
    const on = list.has(b.dataset.add), nm = names.get(b.dataset.add);
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', on ? `${nm}, on your list. Press to remove` : `Add ${nm} to inquiry list`);
    const t = $('i', b);
    if (t) t.textContent = on ? 'On your list' : 'Add to inquiry list';
  });
  $$('[data-list]').forEach((ul) => {
    ul.replaceChildren(...[...list].map(([k, v]) => {
      const li = document.createElement('li'), im = new Image(), sp = document.createElement('span'), rm = document.createElement('button');
      im.src = v.src; im.alt = ''; sp.textContent = v.name;
      rm.type = 'button'; rm.textContent = 'Remove'; rm.setAttribute('aria-label', `Remove ${v.name}`);
      rm.addEventListener('click', () => {
        const home = ul.closest('dialog') ? $('#drawer .x') : $('#f-msg');
        list.delete(k); renderList(); home.focus();
      });
      li.append(im, sp, rm);
      return li;
    }));
  });
  $$('[data-empty]').forEach((p) => { p.hidden = n > 0; });
  const tray = $('#tray'), was = tray.hidden;
  tray.hidden = !n;
  $('[data-thumbs]').replaceChildren(...[...list.values()].slice(-4).map((v) => { const i = new Image(); i.src = v.src; i.alt = ''; return i; }));
  if (was && n && !calm.matches) tray.animate([{ transform: 'translateY(24px)' }, { transform: 'none' }], { duration: 400, easing: HERO });
  ask();
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-add]');
  if (b) {
    const k = b.dataset.add;
    if (!list.delete(k)) list.set(k, { name: names.get(k), src: pictureOf(b) });
    renderList();
  }
  const go = e.target.closest('[data-goto]');
  if (go) filter(go.dataset.goto);
});

/* ---------- catalog filters and views ---------- */
let view = 'explore';
function filter(cat) {
  $$('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filter === cat)));
  $$('[data-cat]').forEach((el) => { el.hidden = cat !== 'all' && el.dataset.cat !== cat; });
  $('#catStatus').textContent = `${$$('#buyer tr[data-cat]:not([hidden])').length} products shown`;
  ask();
}
$$('.chip').forEach((c) => c.addEventListener('click', () => filter(c.dataset.filter)));
$$('.seg button').forEach((b) => b.addEventListener('click', () => {
  view = b.dataset.view;
  $$('.seg button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  $('#explore').hidden = view !== 'explore';
  $('#buyer').hidden = view !== 'buyer';
  ask();
}));

/* ---------- drawer and phone menu ---------- */
$$('[data-open]').forEach((b) => b.addEventListener('click', () => {
  const d = $('#' + b.dataset.open);
  d.showModal();
  if (d.id === 'menu') {
    fit($('.fit', d));
    const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (!calm.matches) d.animate([{ clipPath: `circle(22px at ${x}px ${y}px)` }, { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${x}px ${y}px)` }], { duration: 600, easing: HERO });
  } else if (!calm.matches) d.animate([{ transform: 'translateX(100%)' }, { transform: 'none' }], { duration: 450, easing: HERO });
}));
async function shut(d) {
  if (d.id === 'drawer' && !calm.matches) await d.animate([{ transform: 'none' }, { transform: 'translateX(100%)' }], { duration: 220, easing: EXIT }).finished;
  d.close();
}
$$('dialog').forEach((d) => {
  $$('[data-close]', d).forEach((c) => c.addEventListener('click', () => (c.tagName === 'A' ? d.close() : shut(d))));
  d.addEventListener('click', (e) => { if (e.target === d && d.id === 'drawer' && e.clientX < d.getBoundingClientRect().left) shut(d); });
});
matchMedia('(min-width: 900px)').addEventListener('change', () => $('#menu').close());

/* ---------- mock form: nothing leaves the page ---------- */
const form = $('#form');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const bad = [];
  const check = (id, ok, text) => {
    const f = $('#' + id), small = $('#' + f.getAttribute('aria-describedby'));
    small.textContent = ok(f.value.trim()) ? '' : text;
    if (small.textContent) { f.setAttribute('aria-invalid', 'true'); bad.push(f); } else f.removeAttribute('aria-invalid');
  };
  check('f-name', Boolean, 'Enter your name.');
  check('f-biz', Boolean, 'Enter your business name.');
  check('f-mail', (v) => /^\S+@\S+\.\S+$/.test(v), 'Enter an email address, like name@store.com.');
  const msg = $('#formMsg');
  if (bad.length) { msg.textContent = ''; bad[0].focus(); return; }
  msg.textContent = 'The form is filled in correctly, but nothing was sent. This is a prototype. To reach MITIN, write to customerservice@mitinusa.com.';
  msg.focus();
});

/* ---------- direction sheet ---------- */
$('#stretch').addEventListener('input', (e) => $('#stretchWord').style.setProperty('--w', e.target.value));
$('#play').addEventListener('click', () => $$('.track i').forEach((i) => {
  const far = i.parentElement.clientWidth - 36;
  i.animate([{ transform: 'none' }, { transform: `translateX(${far}px)` }], { duration: +i.dataset.ms, easing: i.dataset.ease, fill: 'none' })
    .finished.then(() => i.animate([{ transform: `translateX(${far}px)`, offset: 0 }, { transform: `translateX(${far}px)`, offset: 0.5 }, { transform: 'none' }], { duration: 900, easing: 'ease-in-out' }));
}));

/* ---------- start ---------- */
dressScene();
layout();
document.fonts.load('900 100px Anybody', 'SHELF').then(() => { cache.clear(); layout(); }).catch(() => {});
document.fonts.ready.then(() => { cache.clear(); layout(); opening(); });
let opened = false;
function opening() {             // the headline doors open once: narrow letters stretch to fill the shelf
  if (opened || calm.matches || scrollY > 40) return;
  opened = true;
  $$('b', faces[0]).filter((b) => b.offsetWidth).forEach((b) => {
    const w = getComputedStyle(b).fontStretch;
    b.animate([{ fontStretch: '50%' }, { fontStretch: w }], { duration: 900, easing: HERO });
  });
  $$('.stickers .sticker').forEach((el, i) => settle(el, 120 + i * 60, 18));
}
can = await mountCan(box, {
  cansUrl: 'assets/cans/cans.json', imageBase: 'assets/cans/', can: shownCan,
  lighting: 'pop', idle: false, shadowColor: '#101014', shadowOpacity: 0.34, fit: 0.65, restYaw: -9, label,
});
shownCan = idOf(current, SERIES[current].can);
if (can.supported) can.setPose({ yaw: -9, roll: 6 }, { duration: 0 });
layout();
// Warm the browser cache so the first color change has its can ready.
for (const k of ORDER) new Image().src = SERIES[k].poster;
