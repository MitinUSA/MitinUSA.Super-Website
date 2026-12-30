# can.js: a 3D can viewer built from one photo

`can.js` shows a beverage can in real-time 3D inside any element of a page. It is a plain ES
module with no build step. three.js is loaded from `vendor/`, never from a CDN.

## The constraint

For each can we have **one front photo** and nothing else: no back, no flat label file. We do not
invent the missing part. So:

- The can turns at most 32° left or right and 8° up or down. The unknown back never faces the viewer.
- Past the edge of the photo, each row continues with its own edge colour. At full turn this
  shows as plain bands. It is never mirrored, repeated or made-up artwork.
- Lid and base are plain aluminium. No tab is drawn, because none was photographed.

To show the back one day, get the printer's flat label files. That would replace the projection.

## Use

```html
<div class="stage" style="position:relative;height:640px">
  <img src="assets/cans/kuromi-goth-1.webp" alt="High Up sparkling water can, Kuromi design">
</div>
<script type="module">
  import { mountCan } from './shared/can.js';
  const can = await mountCan(document.querySelector('.stage'), {
    cansUrl: 'shared/cans.json', imageBase: 'assets/cans/',
    can: 'kuromi-goth-1', lighting: 'dark',
    label: 'High Up sparkling water can, Kuromi design',
  });
  await can.setCan('snoopy-tokyo-times-1');
</script>
```

URLs in the options are relative to the page. ES modules need `http://`; opening the file from disk
does not work. Images must be same-origin, CORS-enabled or `data:` URLs, because their pixels are read.
Every id you use must be in the `cans.json` you load: **the `cans.json` here covers `dev-cans/` only.**

### Options

| Option | Default | Meaning |
|---|---|---|
| `cansUrl` | `'shared/cans.json'` | URL, or the already loaded object |
| `imageBase` | folder of `cansUrl` | path in front of each can's `file` (skipped for absolute and `data:` URLs) |
| `can` | first in the file | id to show |
| `lighting` | `'dark'` | `'dark'`, `'light'` (off-white pages) or `'pop'` (saturated colour fields) |
| `shadow`, `shadowColor`, `shadowOpacity` | `true`, `'#000'`, `0.35` | ground shadow; on a colour field use a dark tint of that colour |
| `yawLimit`, `pitchLimit` | `32`, `8` | degrees either way; do not raise them (see above) |
| `restYaw`, `restPitch` | `-14`, `3` | the resting pose |
| `interactive` | `true` | drag and keyboard. When off, the canvas lets clicks through |
| `idle` | `true` | drift of ±2.2° over 14 s |
| `fit` | `0.86` | can height as a share of the container height; a narrow container limits by width |
| `label` | `'Beverage can'` | accessible name: a string, or `(id, record) => string` if the page switches cans |
| `track` | none | keyframes for `setProgress`, or a function `t => pose` |

### Controller

`mountCan` never rejects. Without WebGL 2, or if the data or first image fails to load, the poster
stays and every method does nothing.

| Member | |
|---|---|
| `supported` | `false` for the inert fallback |
| `ready` | resolves to `true` after the first frame, `false` for the fallback |
| `setCan(id, { duration = 1100 })` | cross-fades artwork and outline with a small nod. During rapid calls the last one wins. Rejects if the id is unknown or its image fails |
| `setPose({ yaw, pitch, roll, x, y, scale }, { duration = 900, ease })` | sets the resting pose. Angles in degrees; `x` and `y` are shares of the container (right and up positive). `ease`: `'spring'` (default), `'expo'` or a function |
| `setProgress(t)` | moves to 0..1 on `track`, for example from a scroll handler |
| `setLighting(name)`, `setInteractive(bool)`, `resize()`, `dispose()` | `resize` is automatic; `dispose` frees the GPU and restores the poster |
| `can`, `view`, `canvas` | current id, the drawn `{ yaw, pitch }`, the element |

```js
track: [{ at: 0, yaw: -28, scale: 0.9 }, { at: 0.5, yaw: 0, scale: 1 }, { at: 1, yaw: 24, x: 0.18 }]
```

A keyframe keeps the values it does not mention from the keyframe before it.

The poster is the first `<img>` in the container. Give it `position:absolute` so that it lies under
the canvas. It fades out after the first frame.

Keyboard: Left and Right turn by 8° (steps shrink close to the limit), Home or leaving the canvas
resets. Vertical swipes on a phone scroll the page. With `prefers-reduced-motion` there is no drift
or inertia, and pose changes dissolve in 180 ms.

## Adding cans

```
python3 tools/build-cans.py assets/cans shared/cans.json
```

Run from the folder above `shared/`. Needs Pillow and NumPy. The script measures every `*.webp`
and lists what it refused under `rejected`. In `dev-cans/`, `pompompurin-1` and `pompompurin-3` are
refused: background removal made holes in their labels.

## How the projection works

1. `build-cans.py` reads the outline from the photo's alpha channel: the axis `cx` and the can's
   radius at 96 heights. The radius profile is spun into the 3D body.
2. For a point at angle θ (0 = front) and height y, the photo is sampled at
   `column = cx + 0.985 · r(y) · s(θ) · p` and `row = middle + y · p`. This is stored once as UV
   coordinates; it is not recomputed per frame.
3. `p` undoes the perspective of the photo's own camera (1.04 at the front, 1 at the side). That is why
   the curved rim in the photo comes out as a level ring. The camera distance follows from the
   height of that curve (`bulge`).
4. `s(θ)` is 85% `sin θ` and 15% `2θ/π`. Pure `sin θ` would match the photo exactly from the front, but
   stretches the last degrees before the edge without bound when turned. The mix halves the
   stretch near 85°; the middle of the label gets about 6% wider. Constant: `EDGE_RELAX`.
5. Beyond ±90° the column stays at the edge.

## Known limits

- The label artwork in the photos was pasted on flat, without the squeeze a round can gives. Text
  close to the photo's edge therefore looks widened when turned towards the viewer: slightly at
  rest, clearly beyond about 25°. For hero poses stay within ±20°.
- The photos are about 380 x 690 px. Above roughly 700 device pixels of can height they look soft.
- Highlights baked into the photo turn with the label. They are faint, but real ones would stay put.
- Some source files have printer's dashed guide lines in the artwork (`pompompurin-2`, for example).
- Every viewer uses one WebGL context, and browsers allow about 8 to 16. Use one or two per page,
  switch with `setCan`, and use images for grids.

## Files

- `vendor/three.module.min.js`: npm `three@0.187.0`. The package no longer ships a minified build, so
  this is its `build/three.module.js` minified with esbuild 0.28.2, with all exports kept.
- `vendor/RoomEnvironment.js`: from the same package; only the import path was changed.
- `demo.html`: three stages. Serve this folder with `python3 -m http.server` and open `/demo.html`.
- `screenshots/`: rendered with software WebGL in headless Chromium.
