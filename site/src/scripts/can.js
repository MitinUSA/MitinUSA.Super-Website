/**
 * can.js: a small real-time 3D beverage can for product pages.
 *
 *   import { mountCan } from './can.js';
 *   const can = await mountCan(element, { cansUrl: cans, can: 'kuromi-goth-1' });
 *
 * The only artwork that exists for a can is ONE front photo. So the photo is projected
 * back onto the front half of a lathe whose outline was measured from the same photo
 * (tools/build-cans.py). Behind the silhouette each row simply continues its edge colour.
 * Rotation is limited so that nobody is shown a back that we do not have.
 * three.js comes from npm through ./three-parts.js. The API and the limits are documented in
 * design/concepts/round-1/shared/README.md, and tools/build-cans.py is in design/concepts/round-1.
 */

// ---------------------------------------------------------------------------
// Constants. Lengths are in "can heights": the can is 1 unit tall, centred on 0.
// ---------------------------------------------------------------------------

const SEGMENTS = 144;         // around the axis; a multiple of 4 puts vertices exactly on ±90°
const RINGS = 128;            // along the height
const CAMERA_DISTANCE = 5.2;  // close to the camera of the source photos (long lens)
const EDGE_INSET = 0.985;     // k: keeps sampling clear of antialiased silhouette pixels
const EDGE_RELAX = 0.15;      // how much of the edge stretch is shared with the rest (see buildShape)
const TEXTURE_CACHE = 6;      // artwork textures kept on the GPU per viewer
const DEG = Math.PI / 180;

const IDLE = { yaw: 2.2, pitch: 0.45, period: 14 };  // degrees, degrees, seconds
const DRAG_GAIN = 0.62;                              // 1 would stick the surface to the pointer
const RELEASE_MS = 1500;                             // spring back to rest after a drag

const DEFAULTS = {
  cansUrl: 'shared/cans.json', imageBase: undefined, can: undefined,
  lighting: 'dark', shadow: true, shadowColor: '#000', shadowOpacity: 0.35,
  yawLimit: 32, pitchLimit: 8, restYaw: -14, restPitch: 3,
  interactive: true, idle: true, fit: 0.86, label: 'Beverage can', track: undefined,
};

/**
 * Lighting rigs. `ambient`, `key`, `rimL`, `rimR` and `kicker` are ordinary lights that
 * shape the label. `panels` are softboxes added to three's RoomEnvironment; they exist
 * mainly as reflections. `lid` scales the reflections on the bare aluminium. Azimuth 0 is behind the camera, +90 is screen right, 180 is
 * behind the can. A panel at azimuth a shows up on the can near sin(a / 2).
 */
const RIGS = {
  // Dark stage: neutral key from the left, a cool rim on both edges, a hint of warmth.
  dark: {
    exposure: 1.0, envIntensity: 0.55, room: 0.12, lid: 1.0,
    sheen: { roughness: 0.38, clearcoat: 0.45, clearcoatRoughness: 0.16 },
    ambient: { color: '#eef0ff', intensity: 1.35 },
    key: { color: '#fff8f0', intensity: 2.35, az: -30, el: 20 },
    kicker: { color: '#ffd9bd', intensity: 0.3, az: 74, el: -6 },
    rimL: { color: '#a9c8ff', intensity: 2.4, az: -138, el: 10 },
    rimR: { color: '#cfdcff', intensity: 2.0, az: 140, el: 10 },
    panels: [
      { az: -64, el: 6, w: 0.8, h: 9, color: '#ffffff', power: 9 },
      { az: -154, el: 3, w: 2.0, h: 13, color: '#b9d2ff', power: 24 },
      { az: 154, el: 3, w: 2.0, h: 13, color: '#dbe6ff', power: 22 },
      { az: 116, el: -3, w: 0.6, h: 9, color: '#ffc9a3', power: 6 },
      { az: 180, el: 14, w: 9, h: 2.4, color: '#dfe8ff', power: 2.2 },
    ],
  },
  // Off-white pages: one big soft source. The edges fall off a little darker, because on
  // a bright page shade, not light, is what draws the outline.
  light: {
    exposure: 1.0, envIntensity: 0.5, room: 0.3, lid: 1.5,
    sheen: { roughness: 0.44, clearcoat: 0.35, clearcoatRoughness: 0.24 },
    ambient: { color: '#ffffff', intensity: 1.55 },
    key: { color: '#fffaf2', intensity: 1.95, az: -24, el: 24 },
    kicker: { color: '#ffffff', intensity: 0.3, az: 55, el: 10 },
    rimL: { color: '#ffffff', intensity: 0.0, az: -120, el: 10 },
    rimR: { color: '#ffffff', intensity: 0.0, az: 120, el: 10 },
    panels: [
      { az: -68, el: 8, w: 2.4, h: 10, color: '#ffffff', power: 6 },
      { az: 92, el: 6, w: 1.2, h: 10, color: '#ffffff', power: 4 },
      { az: 180, el: 16, w: 8, h: 3, color: '#ffffff', power: 2.4 },
    ],
  },
  // Saturated colour fields: flatter and brighter, with crisp white reflections.
  pop: {
    exposure: 1.0, envIntensity: 0.6, room: 0.3, lid: 1.4,
    sheen: { roughness: 0.34, clearcoat: 0.55, clearcoatRoughness: 0.1 },
    ambient: { color: '#ffffff', intensity: 2.1 },
    key: { color: '#ffffff', intensity: 1.35, az: -18, el: 16 },
    kicker: { color: '#ffffff', intensity: 0.4, az: 50, el: 0 },
    rimL: { color: '#ffffff', intensity: 0.8, az: -135, el: 10 },
    rimR: { color: '#ffffff', intensity: 0.8, az: 135, el: 10 },
    panels: [
      { az: -72, el: 5, w: 0.9, h: 10, color: '#ffffff', power: 15 },
      { az: -156, el: 2, w: 1.5, h: 13, color: '#ffffff', power: 12 },
      { az: 156, el: 2, w: 1.5, h: 13, color: '#ffffff', power: 12 },
      { az: 180, el: 16, w: 8, h: 3, color: '#ffffff', power: 2.4 },
    ],
  },
};

// ---------------------------------------------------------------------------
// Motion helpers
// ---------------------------------------------------------------------------

const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (t) => t * t * (3 - 2 * t);

/** Expo-out: visually equal to cubic-bezier(0.16, 1, 0.3, 1). */
const expoOut = (t) => (t >= 1 ? 1 : (1 - 2 ** (-10 * t)) / (1 - 2 ** -10));

/** A single soft bump on 0..1: smooth start, peak 1 at t = 1/3, long soft landing. */
const bump = (t) => (t <= 0 || t >= 1 ? 0 : 17.5370 * t ** 1.5 * (1 - t) ** 3);

/**
 * Soft limit. Follows `v` 1:1 at first, then eases towards `room` without reaching it,
 * so an offset can never leave the allowed range however hard someone pulls.
 */
function rubber(v, room) {
  if (room <= 0) return 0;
  const knee = room * 0.8, soft = room - knee, m = Math.abs(v);
  return m <= knee ? v : Math.sign(v) * (knee + soft * (1 - Math.exp(-(m - knee) / soft)));
}

/**
 * One animated number: a critically damped spring by default (it keeps its velocity when
 * the target changes, and cannot overshoot from rest), or an eased tween.
 */
class Channel {
  constructor(value, epsilon) {
    this.x = this.target = value;
    this.v = 0;
    this.omega = 8;
    this.epsilon = epsilon;
    this.tween = null;
  }
  to(target, ms, ease) {
    this.target = target;
    this.tween = null;
    if (!(ms > 0)) return this.snap(target);
    if (typeof ease === 'function') this.tween = { from: this.x, t: 0, s: ms / 1000, ease };
    else this.omega = 6600 / ms;   // a critically damped spring is ~99% there at ωt = 6.6
  }
  snap(value = this.target) {
    this.x = this.target = value;
    this.v = 0;
    this.tween = null;
  }
  get moving() {
    return !!this.tween || Math.abs(this.x - this.target) > this.epsilon || Math.abs(this.v) > this.epsilon * 4;
  }
  step(dt) {
    if (this.tween) {
      const w = this.tween, before = this.x;
      w.t = Math.min(w.t + dt / w.s, 1);
      this.x = lerp(w.from, this.target, w.ease(w.t));
      this.v = (this.x - before) / dt;
      if (w.t === 1) this.snap();
    } else if (this.moving) {
      // Exact solution of the critically damped spring: stable for any time step.
      const d = this.x - this.target, k = this.v + this.omega * d, e = Math.exp(-this.omega * dt);
      this.x = this.target + (d + k * dt) * e;
      this.v = (this.v - this.omega * k * dt) * e;
      if (!this.moving) this.snap();
    }
  }
}

// ---------------------------------------------------------------------------
// Artwork: photo -> texture, measurements -> lathe
// ---------------------------------------------------------------------------

const isAbsolute = (url) => /^(data:|blob:|https?:|\/)/.test(url);

async function loadCans(source) {
  let data = source;
  if (typeof source === 'string') {
    const response = await fetch(source);
    if (!response.ok) throw new Error(`${source}: HTTP ${response.status}`);
    data = await response.json();
  }
  const list = Array.isArray(data) ? data : data.cans ?? data;
  const cans = Array.isArray(list) ? list : Object.entries(list).map(([id, can]) => ({ id, ...can }));
  if (!cans.length) throw new Error('no cans in the data');
  return new Map(cans.map((can) => [can.id, can]));
}

/** Radius (in photo pixels) at height t, 0 = top and 1 = bottom. */
function radiusAt(can, t) {
  const p = can.profile, f = clamp(t, 0, 1) * (p.length - 1), i = Math.min(Math.floor(f), p.length - 2);
  return lerp(p[i], p[i + 1], f - i) * can.max_radius_px;
}

/**
 * Prepare the photo for texturing. No pixel inside the can's outline is repainted.
 *  - The label is drawn opaque. (Some cutouts have faint semi-transparent patches whose
 *    colour is still stored in the file.)
 *  - Outside the outline each row is filled with that row's own edge colour. The back of
 *    the can shows this colour, and mipmaps cannot pull transparent pixels into the edge.
 *  - The result is enlarged 2x with the browser's high-quality filter, which magnifies
 *    more smoothly than the GPU's bilinear filter does.
 */
function prepareArtwork(image, can) {
  const w = can.width, h = can.height;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, 0, 0, w, h);
  const pixels = ctx.getImageData(0, 0, w, h), d = pixels.data;
  const first = can.top_row + 2, last = can.bottom_row - 2;
  const edges = [];   // per row: [first column kept, last column kept, left colour, right colour]

  for (let y = first; y <= last; y++) {
    const row = y * w * 4;
    let lo = 0, hi = w - 1;
    while (lo < w && d[row + lo * 4 + 3] < 128) lo++;
    while (hi > lo && d[row + hi * 4 + 3] < 128) hi--;
    lo += 2;
    hi -= 2;
    if (y >= can.body_top && y <= can.body_bottom) {
      const r = radiusAt(can, (y - can.body_top) / (can.body_bottom - can.body_top)) * EDGE_INSET;
      lo = Math.max(lo, Math.round(can.cx - r));
      hi = Math.min(hi, Math.round(can.cx + r));
    }
    const mean = (x) => [0, 1, 2].map((ch) =>
      (d[row + (x - 1) * 4 + ch] + d[row + x * 4 + ch] + d[row + (x + 1) * 4 + ch]) / 3);
    edges[y] = hi - lo < 6 ? null : [lo, hi, mean(lo + 1), mean(hi - 1)];
  }
  // The median of three neighbouring rows drops single noisy rows, which would show up
  // as horizontal streaks once they are drawn out across the back.
  const median = (a, b, c) => Math.max(Math.min(a, b), Math.min(Math.max(a, b), c));
  for (let y = first; y <= last; y++) {
    if (!edges[y]) continue;
    const row = y * w * 4, [lo, hi] = edges[y], above = edges[y - 1] ?? edges[y], below = edges[y + 1] ?? edges[y];
    for (const [side, from, to] of [[2, 0, lo], [3, hi + 1, w]]) {
      for (let ch = 0; ch < 3; ch++) {
        const c = median(above[side][ch], edges[y][side][ch], below[side][ch]);
        for (let x = from; x < to; x++) d[row + x * 4 + ch] = c;
      }
    }
    for (let x = 0; x < w; x++) d[row + x * 4 + 3] = 255;
  }
  // Rows above and below the can repeat its first and last row.
  for (let y = 0; y < first; y++) d.copyWithin(y * w * 4, first * w * 4, (first + 1) * w * 4);
  for (let y = last + 1; y < h; y++) d.copyWithin(y * w * 4, last * w * 4, (last + 1) * w * 4);
  ctx.putImageData(pixels, 0, 0);

  const factor = w < 1000 ? 2 : 1;
  const out = document.createElement('canvas');
  out.width = w * factor;
  out.height = h * factor;
  const octx = out.getContext('2d');
  octx.imageSmoothingEnabled = true;
  octx.imageSmoothingQuality = 'high';
  octx.drawImage(canvas, 0, 0, out.width, out.height);
  return out;
}

/**
 * Radii and projected UVs of one can.
 *
 * For a point at angle θ (0 faces the camera) and height y, the photo is sampled at
 *     column = cx + k · r(y) · s(θ) · p      row = middle + y · p
 * with s(θ) ≈ sinθ, the exact inverse of photographing a cylinder. Exact sinθ stretches the
 * last few degrees before ±90° without bound once they turn into view. So s mixes in a
 * little of the even spread 2θ/π: the edge stretch near 85° halves, and in return the
 * middle of the label is about 6% wider than in the photo.
 * where p is the perspective of the photo's own camera (≈1.04 at the front, 1 at the
 * side). p is what turns the curved near edge of the rim back into a level ring. Its
 * camera distance follows from how far that edge bulges in the photo (`bulge`). Beyond
 * ±90° s is held at ±1 and p at 1, so the back repeats each row's edge colour and
 * never shows mirrored artwork.
 */
function buildShape(can) {
  const bodyHeight = can.body_bottom - can.body_top;
  const middle = (can.body_top + can.body_bottom) / 2;
  const radii = new Float32Array(RINGS + 1);
  const uv = new Float32Array((RINGS + 1) * (SEGMENTS + 1) * 2);
  const bulge = can.bulge ?? 0;
  const photoDistance = bulge > 1
    ? radiusAt(can, 0) * (bodyHeight / 2 + bulge) / bulge
    : Infinity;
  let n = 0;
  for (let i = 0; i <= RINGS; i++) {
    const t = i / RINGS, r = radiusAt(can, t);
    radii[i] = r / bodyHeight;
    for (let j = 0; j <= SEGMENTS; j++) {
      const theta = (j / SEGMENTS - 0.5) * 2 * Math.PI;
      const front = Math.abs(theta) <= Math.PI / 2 + 1e-6;
      const p = front ? 1 / (1 - (r * Math.max(Math.cos(theta), 0)) / photoDistance) : 1;
      const spread = lerp(Math.sin(theta), theta / (Math.PI / 2), EDGE_RELAX);
      const across = front ? clamp(spread * p, -1, 1) : Math.sign(theta);
      const column = can.cx + EDGE_INSET * r * across;
      const row = clamp(middle + (t - 0.5) * bodyHeight * p, can.top_row + 2, can.bottom_row - 2);
      uv[n++] = (column + 0.5) / can.width;
      uv[n++] = 1 - (row + 0.5) / can.height;
    }
  }
  return { radii, uv };
}

// ---------------------------------------------------------------------------
// Fallback controller: every method exists and does nothing
// ---------------------------------------------------------------------------

function inertController() {
  const done = () => Promise.resolve();
  return {
    supported: false, ready: Promise.resolve(false), can: null, canvas: null,
    setCan: done, setPose: done, setProgress() {}, setLighting() {}, setInteractive() {}, resize() {}, dispose() {},
  };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Mount a can in `container`. Never rejects: if WebGL, the data or the first image is
 * unavailable, the container's poster stays and an inert controller is returned.
 */
export async function mountCan(container, options = {}) {
  const given = Object.fromEntries(Object.entries(options).filter(([, v]) => v !== undefined));
  const opts = { ...DEFAULTS, ...given };
  const canvas = document.createElement('canvas');
  try {
    // Ask for the context before loading three.js, so an unsupported browser downloads nothing.
    const gl = canvas.getContext('webgl2', {
      alpha: true, antialias: true, depth: true, stencil: false,
      premultipliedAlpha: true, powerPreference: 'high-performance',
    });
    if (!gl) return inertController();
    const [THREE, cans] = await Promise.all([
      import('./three-parts.js'),
      loadCans(opts.cansUrl),
    ]);
    const viewer = new Viewer({ THREE, RoomEnvironment: THREE.RoomEnvironment, container, canvas, gl, cans, opts });
    try {
      await viewer.start();
    } catch (error) {
      viewer.dispose();
      throw error;
    }
    return viewer.controller();
  } catch (error) {
    console.warn('[can.js] 3D viewer unavailable, keeping the poster:', error);
    return inertController();
  }
}

// ---------------------------------------------------------------------------
// Viewer
// ---------------------------------------------------------------------------

class Viewer {
  constructor({ THREE, RoomEnvironment, container, canvas, gl, cans, opts }) {
    Object.assign(this, { THREE, RoomEnvironment, container, canvas, gl, cans, opts });
    this.artwork = new Map();       // id -> Promise<{ id, texture, radii, uv }>
    this.environments = new Map();  // rig name -> PMREM render target
    this.abort = new AbortController();
    this.waiters = [];
    this.fade = null;               // the running artwork cross-fade
    this.nod = null;
    this.cut = null;                // 2D snapshot fading out over a sudden change
    this.drag = null;
    this.frame = 0;
    this.idleClock = 0;
    this.maxRatio = 2;
    this.onScreen = true;
    this.lost = this.disposed = this.revealed = false;
    this.interactive = !!opts.interactive;
    this.lighting = RIGS[opts.lighting] ? opts.lighting : 'dark';
    this.reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');
    this.reduced = this.reducedQuery.matches;

    // The pose the page asks for ...
    this.pose = {
      yaw: new Channel(this.limitYaw(opts.restYaw), 0.01),
      pitch: new Channel(this.limitPitch(opts.restPitch), 0.01),
      roll: new Channel(0, 0.01),
      x: new Channel(0, 1e-4), y: new Channel(0, 1e-4), scale: new Channel(1, 1e-4),
    };
    // ... plus what the visitor adds by dragging, plus how much idle drift is mixed in.
    this.user = { yaw: new Channel(0, 0.01), pitch: new Channel(0, 0.01) };
    this.idle = new Channel(0, 0.002);
    this.track = this.normalizeTrack(opts.track);

    this.buildScene();
  }

  limitYaw(v) { return clamp(v, -this.opts.yawLimit, this.opts.yawLimit); }
  limitPitch(v) { return clamp(v, -this.opts.pitchLimit, this.opts.pitchLimit); }

  // --- scene ---------------------------------------------------------------

  buildScene() {
    const { THREE, canvas, opts } = this;
    const renderer = this.renderer = new THREE.WebGLRenderer({
      canvas, context: this.gl, alpha: true, antialias: true, powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;  // leaves label colours alone, only rolls off highlights
    renderer.setClearColor(0x000000, 0);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(12, 1, 1, 12);
    this.camera.position.z = CAMERA_DISTANCE;

    // stage (x, scale) > tilt (pitch) > { shadow, body (y, roll) > spin (yaw) > can }
    this.stage = new THREE.Group();
    this.tilt = new THREE.Group();
    this.body = new THREE.Group();
    this.spin = new THREE.Group();
    this.scene.add(this.stage);
    this.stage.add(this.tilt);
    this.tilt.add(this.body);
    this.body.add(this.spin);

    this.lights = { ambient: new THREE.AmbientLight() };
    for (const name of ['key', 'kicker', 'rimL', 'rimR']) this.lights[name] = new THREE.DirectionalLight();
    this.scene.add(...Object.values(this.lights));

    this.buildCan();
    if (opts.shadow) this.buildShadow();
    this.applyRig();
  }

  buildCan() {
    const { THREE } = this;
    const count = (RINGS + 1) * (SEGMENTS + 1);
    const geometry = this.geometry = new THREE.BufferGeometry();
    const dynamic = (size) => new THREE.BufferAttribute(new Float32Array(count * size), size).setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('position', dynamic(3));
    geometry.setAttribute('normal', dynamic(3));
    geometry.setAttribute('uv', dynamic(2));       // projection of the current artwork
    geometry.setAttribute('uvNext', dynamic(2));   // projection of the artwork fading in
    const index = [];
    for (let i = 0; i < RINGS; i++) {
      for (let j = 0; j < SEGMENTS; j++) {
        const a = i * (SEGMENTS + 1) + j, b = a + SEGMENTS + 1;
        index.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    geometry.setIndex(index);
    geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1);

    // Printed aluminium. The label shader mixes two artworks for the cross-fade; the new
    // one arrives from the left with a very wide, soft edge.
    this.fadeUniforms = { mapNext: { value: null }, fadeMix: { value: 0 } };
    this.label = new THREE.MeshPhysicalMaterial({ metalness: 0 });
    this.label.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.fadeUniforms);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec2 uvNext;\nvarying vec2 vUvNext;')
        .replace('#include <uv_vertex>', '#include <uv_vertex>\nvUvNext = uvNext;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D mapNext;\nuniform float fadeMix;\nvarying vec2 vUvNext;')
        .replace('#include <map_fragment>', `
          vec4 artNow = texture2D( map, vMapUv );
          vec4 artNext = texture2D( mapNext, vUvNext );
          float arrive = smoothstep( 0.0, 1.0, fadeMix * 1.8 - clamp( vUvNext.x, 0.0, 1.0 ) * 0.8 );
          diffuseColor *= mix( artNow, artNext, arrive );`)
        // The lamps shape the label; reflections come from the softboxes. A lamp is a point,
        // and its hard glint on the shoulder would sit right on the small print.
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
          reflectedLight.directSpecular *= 0.08;
          clearcoatSpecularDirect *= 0.08;`);
    };
    this.spin.add(new THREE.Mesh(geometry, this.label));

    // Lid and base are plain aluminium: no tab or print is drawn because none was
    // photographed. Points run so that the faces look outwards. Radii are relative to the rim (lid) and to the base lip (base).
    this.metal = new THREE.MeshStandardMaterial({ color: '#c9ccd1', metalness: 1, roughness: 0.32 });
    const ring = (points) => new THREE.Mesh(
      new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), SEGMENTS), this.metal);
    this.lid = ring([
      [1, 0], [0.994, 0.003], [0.98, 0.005], [0.962, 0.005], [0.945, 0.001], [0.93, -0.012],
      [0.915, -0.026], [0.88, -0.03], [0.84, -0.026], [0.8, -0.022], [0, -0.022],
    ]);
    this.base = ring([[0, 0.066], [0.6, 0.05], [0.84, 0.026], [0.92, 0.002], [0.95, -0.003], [0.98, -0.003], [1, 0]]);
    this.lid.position.y = 0.5;
    this.base.position.y = -0.5;
    this.spin.add(this.lid, this.base);
  }

  /** A soft ground shadow: a tight contact core inside a wide falloff. */
  buildShadow() {
    const { THREE, opts } = this;
    const size = 256, canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d'), pixels = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const d = Math.hypot(x + 0.5 - size / 2, y + 0.5 - size / 2) / (size / 2);
        const wide = Math.max(1 - d, 0) ** 1.7;
        const core = 1 - smoothstep(clamp((d - 0.28) / 0.34, 0, 1));
        const i = (y * size + x) * 4;
        pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = 255;
        pixels.data[i + 3] = 255 * Math.min(wide * 0.75 + core * 0.7, 1);
      }
    }
    ctx.putImageData(pixels, 0, 0);
    this.shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(canvas), color: opts.shadowColor,
        transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide,
      }));
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.position.y = -0.504;
    this.shadow.renderOrder = -1;
    this.tilt.add(this.shadow);
  }

  // --- lighting ------------------------------------------------------------

  applyRig() {
    const rig = RIGS[this.lighting];
    this.lights.ambient.color.set(rig.ambient.color);
    this.lights.ambient.intensity = rig.ambient.intensity;
    for (const name of ['key', 'kicker', 'rimL', 'rimR']) {
      const { color, intensity, az, el } = rig[name], light = this.lights[name];
      light.color.set(color);
      light.intensity = intensity;
      light.position.copy(this.direction(az, el, 5));
    }
    Object.assign(this.label, rig.sheen);
    this.scene.environment = this.environment(this.lighting);
    this.scene.environmentIntensity = rig.envIntensity;
    this.metal.envMap = this.scene.environment;
    this.metal.envMapIntensity = rig.lid;
    this.renderer.toneMappingExposure = rig.exposure;
  }

  direction(az, el, length) {
    const a = az * DEG, e = el * DEG;
    return new this.THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(length);
  }

  /** RoomEnvironment (dimmed) plus this rig's softboxes, prefiltered once per rig. */
  environment(name) {
    let target = this.environments.get(name);
    if (!target) {
      const { THREE } = this, rig = RIGS[name];
      const room = new this.RoomEnvironment();
      room.traverse((o) => {
        if (o.isLight) o.intensity *= rig.room;
        else if (o.material?.emissiveIntensity > 1) o.material.emissiveIntensity *= rig.room;
      });
      for (const p of rig.panels) {
        const panel = new THREE.Mesh(
          new THREE.PlaneGeometry(p.w, p.h),
          new THREE.MeshBasicMaterial({ color: new THREE.Color(p.color).multiplyScalar(p.power), side: THREE.DoubleSide }));
        panel.position.copy(this.direction(p.az, p.el, 8)).sub(room.position);
        room.add(panel);
        room.updateMatrixWorld(true);
        panel.lookAt(0, 0, 0);
      }
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      target = pmrem.fromScene(room, 0.01);
      pmrem.dispose();
      room.dispose();
      this.environments.set(name, target);
    }
    return target.texture;
  }

  // --- artwork -------------------------------------------------------------

  /** Load and prepare one can. Results are cached; the oldest unused textures are freed. */
  loadArtwork(id) {
    const cached = this.artwork.get(id);
    if (cached) {
      this.artwork.delete(id);
      this.artwork.set(id, cached);   // most recently used goes last
      return cached;
    }
    const can = this.cans.get(id);
    if (!can) return Promise.reject(new Error(`unknown can "${id}"`));
    const { cansUrl, imageBase } = this.opts;
    const base = imageBase ?? (typeof cansUrl === 'string' ? cansUrl.replace(/[^/]*$/, '') : '');
    const url = isAbsolute(can.file) ? can.file : base + (base && !base.endsWith('/') ? '/' : '') + can.file;

    const job = (async () => {
      const { THREE } = this, image = new Image();
      image.crossOrigin = 'anonymous';
      image.src = url;
      await image.decode();
      if (this.disposed) throw new Error('viewer disposed');
      const texture = new THREE.CanvasTexture(prepareArtwork(image, can));
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.generateMipmaps = true;
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.anisotropy = Math.min(16, this.renderer.capabilities.getMaxAnisotropy());
      this.renderer.initTexture(texture);   // upload now, not in the middle of an animation
      return { id, texture, ...buildShape(can) };
    })();
    this.artwork.set(id, job);
    job.catch(() => this.artwork.delete(id));
    return job;
  }

  trimArtwork() {
    const inUse = [this.current?.id, this.fade?.next.id];
    for (const [id, job] of [...this.artwork]) {
      if (this.artwork.size <= TEXTURE_CACHE) break;
      if (inUse.includes(id)) continue;
      this.artwork.delete(id);
      job.then((art) => art.texture.dispose(), () => {});
    }
  }

  setAttributeData(name, data) {
    const attribute = this.geometry.attributes[name];
    attribute.array.set(data);
    attribute.needsUpdate = true;
  }

  /** Write the lathe for a blend of two profiles (they differ only by a few pixels). */
  shape(a, b, mix) {
    const { position, normal } = this.geometry.attributes, P = position.array, N = normal.array;
    const radius = (i) => lerp(a.radii[i], b.radii[i], mix);
    let n = 0;
    for (let i = 0; i <= RINGS; i++) {
      const r = radius(i), up = Math.max(i - 1, 0), down = Math.min(i + 1, RINGS);
      const slope = (radius(down) - radius(up)) / ((down - up) / RINGS);   // outward growth per unit downwards
      const len = Math.hypot(1, slope);
      for (let j = 0; j <= SEGMENTS; j++, n += 3) {
        const theta = (j / SEGMENTS - 0.5) * 2 * Math.PI, s = Math.sin(theta), c = Math.cos(theta);
        P[n] = r * s;
        P[n + 1] = 0.5 - i / RINGS;
        P[n + 2] = r * c;
        N[n] = s / len;
        N[n + 1] = slope / len;
        N[n + 2] = c / len;
      }
    }
    position.needsUpdate = normal.needsUpdate = true;
    this.lid.scale.set(radius(0), 1, radius(0));
    this.base.scale.set(radius(RINGS), 1, radius(RINGS));
  }

  /** Make `art` the only artwork on the can. */
  show(art) {
    this.current = art;
    this.label.map = this.fadeUniforms.mapNext.value = art.texture;
    this.fadeUniforms.fadeMix.value = 0;
    this.setAttributeData('uv', art.uv);
    this.setAttributeData('uvNext', art.uv);
    this.shape(art, art, 0);
  }

  /** Resolves when `id` is shown or a later call has replaced it; rejects if it cannot load. */
  async setCan(id, { duration = 1100 } = {}) {
    if (this.disposed) return;
    this.wanted = id;
    let next;
    try {
      next = await this.loadArtwork(id);
    } catch (error) {
      if (this.wanted === id) this.wanted = this.current.id;   // keep showing what we have
      throw error;
    }
    // Let a running cross-fade finish (quickly) instead of popping. The latest request wins.
    while (this.fade && this.wanted === id) {
      this.fade.rate = 3;
      await this.fade.done;
    }
    if (this.disposed || this.wanted !== id || this.current.id === id) return;
    this.updateLabel(id);

    if (this.reduced || duration <= 0 || !this.canAnimate) {
      this.softCut(() => this.show(next));
      this.trimArtwork();
      return;
    }
    this.fadeUniforms.mapNext.value = next.texture;
    this.setAttributeData('uvNext', next.uv);
    let finish;
    const done = new Promise((resolve) => { finish = resolve; });
    this.fade = { next, t: 0, s: duration / 1000, rate: 1, done, finish };
    // Nod towards the side with more room.
    this.nod = { t: 0, s: Math.max(duration, 700) * 1.25 / 1000, yaw: this.pose.yaw.target > 0 ? -8 : 8 };
    this.wake();
    await done;
  }

  endFade() {
    const fade = this.fade;
    this.fade = null;
    this.show(fade.next);
    this.trimArtwork();
    fade.finish();
  }

  // --- pose ----------------------------------------------------------------

  /** Resolves when the can has settled, or when a later call replaces this one. */
  setPose(pose = {}, { duration = 900, ease = 'spring' } = {}) {
    if (this.disposed) return Promise.resolve();
    this.releaseWaiters();
    const target = { ...pose };
    if (target.yaw !== undefined) target.yaw = this.limitYaw(target.yaw);
    if (target.pitch !== undefined) target.pitch = this.limitPitch(target.pitch);
    const curve = ease === 'expo' ? expoOut : typeof ease === 'function' ? ease : null;
    const keys = Object.keys(this.pose).filter((key) => Number.isFinite(target[key]));

    if (this.reduced || !this.canAnimate || !(duration > 0)) {
      const change = () => keys.forEach((key) => this.pose[key].snap(target[key]));
      const visible = keys.some((key) => Math.abs(this.pose[key].x - target[key]) > this.pose[key].epsilon);
      if (visible && this.reduced) this.softCut(change);
      else { change(); this.wake(); }
      return Promise.resolve();
    }
    for (const key of keys) this.pose[key].to(target[key], duration, curve);
    this.wake();
    return new Promise((resolve) => this.waiters.push(resolve));
  }

  releaseWaiters() {
    for (const resolve of this.waiters.splice(0)) resolve();
  }

  /** Track keyframes `{ at, yaw, pitch, x, y, scale, roll }`; missing values carry over. */
  normalizeTrack(track) {
    if (typeof track === 'function' || !track?.length) return track;
    let last = { yaw: this.opts.restYaw, pitch: this.opts.restPitch, x: 0, y: 0, scale: 1, roll: 0 };
    return track
      .map((key, i) => ({ at: i / Math.max(track.length - 1, 1), ...key }))
      .sort((a, b) => a.at - b.at)
      .map((key) => (last = { ...last, ...key }));
  }

  /** Map scroll (or any 0..1 value) to the track. A short spring smooths coarse wheel steps. */
  setProgress(t) {
    if (this.disposed || !this.track) return;
    t = clamp(t, 0, 1);
    if (typeof this.track === 'function') return void this.setPose(this.track(t), { duration: 420 });
    const i = Math.max(this.track.findIndex((key) => key.at >= t), 0);
    const b = this.track[i], a = this.track[Math.max(i - 1, 0)];
    let mix = b.at > a.at ? clamp((t - a.at) / (b.at - a.at), 0, 1) : 1;
    if (t > this.track.at(-1).at) return void this.setPose(this.track.at(-1), { duration: 420 });
    mix = this.reduced ? Math.round(mix) : smoothstep(mix);   // reduced motion: whole keyframes only
    const pose = {};
    for (const key of Object.keys(this.pose)) pose[key] = lerp(a[key], b[key], mix);
    this.setPose(pose, { duration: 420 });
  }

  setLighting(name) {
    if (this.disposed || !RIGS[name] || name === this.lighting) return;
    this.lighting = name;
    this.softCut(() => this.applyRig());
  }

  // --- frame loop ----------------------------------------------------------

  get canAnimate() { return this.revealed && this.onScreen && !document.hidden && !this.lost; }
  get idling() { return this.opts.idle && !this.reduced; }

  /** Ask for a frame. Off screen, animations jump to their end instead of waiting. */
  wake() {
    if (this.disposed || !this.revealed) return;
    this.dirty = true;
    if (!this.canAnimate) return this.settle();
    if (!this.frame) {
      this.last = performance.now();
      this.frame = requestAnimationFrame(this.tick);
    }
  }

  sleep() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.settle();
  }

  settle() {
    this.drag = null;
    Object.values(this.pose).forEach((c) => c.snap());
    Object.values(this.user).forEach((c) => c.snap(0));
    this.nod = null;
    if (this.fade) this.endFade();
    this.clearCut();
    this.releaseWaiters();
  }

  tick = (now) => {
    this.frame = 0;
    if (this.disposed || !this.canAnimate) return;
    const elapsed = (now - this.last) / 1000;

    const channels = [...Object.values(this.pose), ...Object.values(this.user)];
    const busy = this.drag || this.fade || this.nod || this.cut || this.dirty
      || channels.some((c) => c.moving) || this.idle.moving;
    // The drift moves about 1° per second, so ~30 fps is enough when nothing else happens.
    if (!busy && this.idling && elapsed < 0.03) {
      this.frame = requestAnimationFrame(this.tick);
      return;
    }
    this.last = now;
    this.dirty = false;
    const dt = clamp(elapsed, 0.001, 0.1);   // after a hitch, continue instead of jumping
    if (busy) this.adapt(elapsed);

    channels.forEach((c) => c.step(dt));
    const wantIdle = this.idling && !this.drag ? 1 : 0;
    if (this.idle.target !== wantIdle) this.idle.to(wantIdle, wantIdle ? 4000 : 500);
    this.idle.step(dt);
    this.idleClock += dt;
    if (this.nod && (this.nod.t += dt / this.nod.s) >= 1) this.nod = null;
    if (this.fade) {
      const fade = this.fade;
      fade.t += (dt * fade.rate) / fade.s;
      if (fade.t >= 1) this.endFade();
      else {
        const mix = expoOut(fade.t);
        this.fadeUniforms.fadeMix.value = mix;
        this.shape(this.current, fade.next, mix);
      }
    }
    if (this.cut && (this.cut.t += dt / 0.18) >= 1) this.clearCut();
    else if (this.cut) this.cut.canvas.style.opacity = 1 - expoOut(this.cut.t);

    this.render();
    if (this.waiters.length && !Object.values(this.pose).some((c) => c.moving)) this.releaseWaiters();

    const more = this.drag || this.fade || this.nod || this.cut || this.dirty || this.idling
      || this.idle.moving || channels.some((c) => c.moving);
    if (more && !this.frame) this.frame = requestAnimationFrame(this.tick);
  };

  render() {
    if (this.lost || this.disposed) return;
    const { pose, user, opts } = this;
    // Offsets are squeezed into the room that is left, so the limits always hold.
    const phase = (this.idleClock / IDLE.period) * 2 * Math.PI;
    const add = (base, offset, limit) => base + rubber(offset, offset > 0 ? limit - base : limit + base);
    const yaw = add(pose.yaw.x,
      user.yaw.x + this.idle.x * IDLE.yaw * Math.sin(phase) + (this.nod ? this.nod.yaw * bump(this.nod.t) : 0),
      opts.yawLimit);
    const pitch = add(pose.pitch.x, user.pitch.x + this.idle.x * IDLE.pitch * Math.sin(phase * 0.5), opts.pitchLimit);
    this.view = { yaw, pitch };

    this.stage.position.set(pose.x.x * this.visibleWidth, 0, 0);
    this.stage.scale.setScalar(Math.max(pose.scale.x, 0.001));
    this.body.position.y = (pose.y.x * this.visibleHeight) / this.stage.scale.y;
    this.body.rotation.z = -pose.roll.x * DEG;
    this.tilt.rotation.x = pitch * DEG;
    this.spin.rotation.y = yaw * DEG;
    if (this.shadow) {
      // The higher the can floats, the wider and fainter its shadow gets.
      const lift = Math.max(this.body.position.y, 0);
      this.shadow.scale.setScalar(this.shadowSize * (1 + lift * 0.9));
      this.shadow.material.opacity = opts.shadowOpacity * Math.exp(-lift * 3.5);
    }
    this.renderer.render(this.scene, this.camera);
  }

  /** On a slow GPU give up some of the extra high-DPI resolution rather than smoothness. */
  adapt(elapsed) {
    this.pace = lerp(this.pace ?? 0.016, Math.min(elapsed, 0.1), 0.06);
    if (this.pace < 0.028 || this.maxRatio <= 1) return;
    this.maxRatio = Math.max(1, Math.min(this.maxRatio, window.devicePixelRatio || 1) * 0.75);
    this.pace = 0.016;
    this.resize();
  }

  /** Apply a sudden change behind a 180 ms dissolve of the previous frame. */
  softCut(change) {
    if (!this.canAnimate) {
      change();
      this.wake();
      return;
    }
    this.clearCut();
    this.render();   // the drawing buffer is only readable right after drawing
    const copy = document.createElement('canvas');
    copy.width = this.canvas.width;
    copy.height = this.canvas.height;
    copy.getContext('2d').drawImage(this.canvas, 0, 0);
    copy.setAttribute('aria-hidden', 'true');
    copy.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    this.canvas.after(copy);
    this.cut = { canvas: copy, t: 0 };
    change();
    this.render();
    this.wake();
  }

  clearCut() {
    this.cut?.canvas.remove();
    this.cut = null;
  }

  // --- input ---------------------------------------------------------------

  bindInput() {
    const { canvas, user } = this, on = (type, fn) => canvas.addEventListener(type, fn, { signal: this.abort.signal });

    on('pointerdown', (e) => {
      if (!this.interactive || this.drag || !e.isPrimary || e.button !== 0) return;
      canvas.setPointerCapture(e.pointerId);
      const radius = this.pixelsPerUnit * 0.275 * this.pose.scale.x;
      this.drag = {
        id: e.pointerId, x: e.clientX, y: e.clientY, yaw: user.yaw.x, pitch: user.pitch.x,
        gain: (DRAG_GAIN / Math.max(radius, 20)) / DEG,
      };
      canvas.style.cursor = 'grabbing';
      this.wake();
    });
    on('pointermove', (e) => {
      const g = this.drag;
      if (!g || e.pointerId !== g.id) return;
      const { yawLimit, pitchLimit } = this.opts;
      const yaw = clamp(g.yaw + (e.clientX - g.x) * g.gain, -yawLimit * 3, yawLimit * 3);
      const pitch = clamp(g.pitch + (e.clientY - g.y) * g.gain * 0.5, -pitchLimit * 3, pitchLimit * 3);
      // A stiff spring instead of a direct copy gives the can weight and hides pointer jitter.
      user.yaw.to(yaw, this.reduced ? 0 : 200);
      user.pitch.to(pitch, this.reduced ? 0 : 200);
      this.wake();
    });
    const release = (e) => {
      if (!this.drag || e.pointerId !== this.drag.id) return;
      this.drag = null;
      canvas.style.cursor = this.interactive ? 'grab' : '';
      this.recenter();
    };
    on('pointerup', release);
    on('pointercancel', release);        // the browser took over for a vertical scroll
    on('lostpointercapture', release);

    on('keydown', (e) => {
      if (!this.interactive || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') this.nudge(e.key === 'ArrowRight' ? 8 : -8);
      else if (e.key === 'Home') this.recenter();
      else return;
      e.preventDefault();
    });
    on('blur', () => { if (!this.drag) this.recenter(); });
  }

  nudge(step) {
    const { yawLimit } = this.opts, base = this.pose.yaw.target;
    const yaw = clamp(this.user.yaw.target + step, -yawLimit - base, yawLimit - base);
    if (this.reduced) this.softCut(() => this.user.yaw.snap(yaw));
    else { this.user.yaw.to(yaw, 600); this.wake(); }
  }

  /** Back to the page's pose. The spring starts with the hand's velocity: that is the inertia. */
  recenter() {
    const { yaw, pitch } = this.user;
    if (!yaw.x && !pitch.x && !yaw.target && !pitch.target) return;
    if (this.reduced) return this.softCut(() => { yaw.snap(0); pitch.snap(0); });
    yaw.to(0, RELEASE_MS);
    pitch.to(0, RELEASE_MS);
    this.wake();
  }

  setInteractive(value) {
    this.interactive = !!value;
    const { style } = this.canvas;
    style.cursor = value ? 'grab' : '';
    style.pointerEvents = value ? 'auto' : 'none';
    style.touchAction = value ? 'pan-y' : 'auto';
    if (value) this.canvas.tabIndex = 0;
    else {
      this.canvas.removeAttribute('tabindex');
      this.drag = null;
      this.recenter();
    }
  }

  // --- lifecycle -----------------------------------------------------------

  async start() {
    const { container, canvas, opts } = this;
    const id = opts.can ?? this.cans.keys().next().value;
    this.wanted = id;
    const art = await this.loadArtwork(id);
    this.show(art);

    this.poster = container.querySelector('img');
    if (getComputedStyle(container).position === 'static') container.style.position = 'relative';
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;'
      + 'user-select:none;-webkit-user-select:none;outline-offset:-4px';
    canvas.setAttribute('role', 'img');
    this.updateLabel(id);
    container.append(canvas);
    this.bindInput();
    this.setInteractive(this.interactive);
    this.resize();
    await this.renderer.compileAsync(this.scene, this.camera);   // no shader hitch on the first frame

    const { signal } = this.abort;
    this.resizer = new ResizeObserver(() => this.resize());
    this.resizer.observe(container);
    this.watcher = new IntersectionObserver((entries) => {
      this.onScreen = entries.at(-1).isIntersecting;
      if (this.onScreen) this.wake(); else this.sleep();
    });
    this.watcher.observe(container);
    document.addEventListener('visibilitychange', () => (document.hidden ? this.sleep() : this.wake()), { signal });
    this.reducedQuery.addEventListener('change', (e) => {
      this.reduced = e.matches;
      if (this.reduced) {
        this.settle();
        this.idle.snap(0);
      }
      this.wake();
    }, { signal });
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();   // tells the browser that we want the context back
      this.sleep();
      this.lost = true;
      this.showPoster(true);
    }, { signal });
    canvas.addEventListener('webglcontextrestored', () => {
      // three re-uploads geometry and textures itself, but prefiltered environments are gone.
      this.lost = false;
      this.environments.forEach((target) => target.dispose());
      this.environments.clear();
      this.applyRig();
      this.render();
      this.showPoster(false);
      this.wake();
    }, { signal });

    this.render();
    this.revealed = true;
    this.showPoster(false);
    this.wake();
    this.ready = new Promise((resolve) => requestAnimationFrame(() => resolve(true)));
  }

  /** Cross-fade between the page's poster image and the canvas. */
  showPoster(visible) {
    const fade = 'opacity 200ms cubic-bezier(0.16, 1, 0.3, 1)';
    this.canvas.style.transition = fade;
    this.canvas.style.opacity = visible ? 0 : 1;
    if (!this.poster) return;
    this.posterStyle ??= this.poster.getAttribute('style') ?? '';
    this.poster.style.transition = fade;
    this.poster.style.opacity = visible ? 1 : 0;
    this.poster.style.pointerEvents = 'none';
    // The canvas carries the accessible name now; do not announce the can twice.
    if (visible) this.poster.removeAttribute('aria-hidden');
    else this.poster.setAttribute('aria-hidden', 'true');
  }

  /** `label` may be a string, or a function (id, record) => string for pages that switch cans. */
  updateLabel(id) {
    const { label } = this.opts;
    this.canvas.setAttribute('aria-label', typeof label === 'function' ? label(id, this.cans.get(id)) : label);
  }

  resize() {
    const width = this.container.clientWidth, height = this.container.clientHeight;
    if (this.disposed || !width || !height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, this.maxRatio);
    if (this.renderer.getPixelRatio() !== ratio) this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(width, height, false);
    // `fit` is the can's share of the height. In a narrow container the width decides.
    const aspect = width / height, fit = clamp(this.opts.fit, 0.05, 1.5);
    this.visibleHeight = Math.max(1.04 / fit, 0.58 / 0.94 / aspect);
    this.visibleWidth = this.visibleHeight * aspect;
    this.shadowSize = Math.min(1.1, this.visibleWidth * 0.97);   // never cut off by the canvas edge
    this.pixelsPerUnit = height / this.visibleHeight;
    this.camera.aspect = aspect;
    this.camera.fov = (2 * Math.atan(this.visibleHeight / 2 / CAMERA_DISTANCE)) / DEG;
    this.camera.updateProjectionMatrix();
    if (this.revealed) {
      this.clearCut();
      if (!document.hidden) this.render();   // in the same frame, or the resized canvas would flash empty
      this.wake();
    }
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    this.abort.abort();
    this.resizer?.disconnect();
    this.watcher?.disconnect();
    this.releaseWaiters();
    this.fade?.finish();
    this.clearCut();
    for (const job of this.artwork.values()) job.then((art) => art.texture.dispose(), () => {});
    this.artwork.clear();
    this.environments.forEach((target) => target.dispose());
    this.scene.traverse((o) => {
      o.geometry?.dispose();
      o.material?.map?.dispose();
      o.material?.dispose();
    });
    this.renderer.dispose();
    this.renderer.forceContextLoss();   // browsers allow only a few live contexts per page
    this.canvas.remove();
    if (this.poster && this.posterStyle !== undefined) {
      this.poster.setAttribute('style', this.posterStyle);
      this.poster.removeAttribute('aria-hidden');
    }
  }

  controller() {
    const viewer = this;
    return {
      supported: true,
      ready: viewer.ready,
      canvas: viewer.canvas,
      get can() { return viewer.wanted; },
      /** What is on screen right now: { yaw, pitch } in degrees. */
      get view() { return { ...viewer.view }; },
      setCan: (id, o) => viewer.setCan(id, o),
      setPose: (pose, o) => viewer.setPose(pose, o),
      setProgress: (t) => viewer.setProgress(t),
      setLighting: (name) => viewer.setLighting(name),
      setInteractive: (value) => viewer.setInteractive(value),
      resize: () => viewer.resize(),
      dispose: () => viewer.dispose(),
    };
  }
}
