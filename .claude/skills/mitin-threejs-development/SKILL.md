---
name: mitin-threejs-development
description: Use when working on the 3D can of the MITIN site, its light, turning, loading or still picture, on the scroll scene on Home, or on a page script that talks to the can, when a canvas stays blank, doubles or survives a page change, when WebGL is missing, when 3D makes a page heavy or slow, or when someone asks for 3D on another page or a full turn.
---

# three.js development

## Overview

The still picture is the real content, and the 3D can is an improvement laid over it. Everything must work when the 3D never arrives, and nothing that was not photographed is ever shown. The project uses three.js directly, without a React layer.

## When to use

- Changes to the can, its stage, or the scroll scene on Home.
- Faults in loading, page changes or the fallback.
- Not for Blender models. None exist, and they wait for the owner: spec 4.6.

Read first: `docs/superpowers/specs/2026-12-31-mitin-site-design.md`, 4.3 and 4.6, and `design/concepts/round-1/shared/README.md` for how `can.js` works. The defaults there are the prototype's; the site's settings are in `can-stage.ts`.

## Steps

1. Know the files, in `site/src/`:

   | File | Its part |
   |---|---|
   | `scripts/can.js` | The viewer: shape, light, drag, clean-up |
   | `scripts/three-parts.js` | The only file that imports from `three`. Add a class here before using it |
   | `scripts/can-stage.ts` | Connects the viewer to a page: when it starts, the still, the buttons |
   | `scripts/hero.ts`, `scripts/exhibit-scene.ts` | Home: the series change, and the one scroll scene (GSAP) |
   | `scripts/lifecycle.ts` | `onPage`: start on every page, clean up before the next |
   | `components/CanStage.astro`, `styles/stage.css` | The still, the controls, the shadow |
   | `data/cans.json` | Each can's measured outline, written by a script. Never edit by hand |

2. Start every page script through `onPage`, and return a function that undoes everything: listeners, observers, timers, viewers. Get a stage through `stageOf`, because the order in which scripts start is not fixed.
3. Load the viewer with a dynamic `import()`, as `can-stage.ts` does, so that the page shows first.
4. Run the tests in `site/`, one size first, then all:

   ```bash
   node --test tests/unit/lifecycle.test.ts tests/unit/scene.test.ts tests/unit/cans.test.ts
   npx playwright test tests/e2e/can-stage.spec.ts tests/e2e/page-change.spec.ts --project=desktop
   npx playwright test tests/e2e/can-stage.spec.ts tests/e2e/home.spec.ts tests/e2e/series.spec.ts
   ```

5. Build both versions (`npm run build && npm run build:preview`), then measure the weight:

   ```bash
   npm run check:weight
   node tools/page-weight.mjs products/sparkling-water/hangyodon/index.html --phone
   ```

   `check:weight` has no limit for series pages, so measure one yourself before and after.
6. Look at it: `node tools/screens.mjs home` and `node tools/screens.mjs series`, then open the pictures in `shots/pages/`.

## Pass or fail

| Condition | Defined in |
|---|---|
| `three` is exactly 0.187.0 and `gsap` 3.15.1 | `site/package.json` |
| 3D only on Home, on High Up series pages with a cut-out can, and on the style guide. None on the catalog or text pages | spec 4.4; `tests/e2e/products.spec.ts` for the catalog |
| One 3D can for each page. Other stages keep their still | `tests/e2e/can-stage.spec.ts` |
| After leaving and returning three times: one canvas, one live WebGL context | the same |
| No WebGL, or the context is lost: the still shows, design buttons work, turn buttons are off | the same |
| Reduced motion: the still stays and no viewer code is requested | the same |
| Scripts off: the still shows and no dead button | `tests/e2e/home.spec.ts`, `tests/e2e/a11y.spec.ts` |
| Turn buttons: 10 degrees a step, 20 at most. Dragging: 32 at most | `can-stage.spec.ts`; `yawLimit` in `can.js` |
| Home, first screen: 2,000,000 bytes on a desktop, 1,200,000 on a phone. Whole page: 8,000,000 and 4,000,000 | `tools/weight-limits.mjs` |

Smoothness on a computer with a graphics card or on a real phone has never been tested. The test machine has no graphics card, so its first frame is slow. Say so, and do not report a frame rate from it.

## Ask the owner first

- 3D on another page, a second scroll scene, or a full turn.
- Any modeling. It needs Blender, reference material and written permission for licensed characters.
- A new or newer library. That is an installation.

## Deliverables

- The change, with a test for each new state, the fallback included.
- The weight before and after, in bytes.
- In the hand-over: what was not tested (graphics card, phones, Safari, Firefox).

## Common mistakes

| Mistake | Instead |
|---|---|
| Raising the turn limit to show more | Only the front was photographed. Keep the limit |
| Painting or mirroring a back | Ask for the maker's flat label files |
| Importing from `three` in another file | Add the name to `three-parts.js` |
| An endless turn or float | The can moves only by the visitor's hand or scroll |
| Changing the scene's conditions in one file | `exhibit-scene.ts` and `home.css` must say the same |
