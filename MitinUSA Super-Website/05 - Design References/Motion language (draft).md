---
type: design
status: draft
updated: 2026-12-30
---

# Motion language (draft)

Director's proposal — awaiting owner approval. Source: [[Apple and Studio Technique Teardown (research)]]. Values are starting points to tune in a prototype. **They were not measured from Apple or any studio.**

## Principles

1. One thing moves at a time; everything else holds still.
2. Same action, same motion, everywhere.
3. No bounce by default. Slight spring only after a flick or swipe.
4. Motion never carries information on its own.
5. Visitors can always interrupt it, scroll normally, or turn it off.

## Easing

| Token | Curve | Use |
|---|---|---|
| `--ease-enter` | `cubic-bezier(0.22, 1, 0.36, 1)` | Text, cards and panels arriving |
| `--ease-hero` | `cubic-bezier(0.16, 1, 0.3, 1)` | One hero reveal per page |
| `--ease-move` | `cubic-bezier(0.65, 0, 0.35, 1)` | Camera moves, page transitions, color change |
| `--ease-exit` | `cubic-bezier(0.32, 0, 0.67, 0)` | Things leaving |

## Timing

| Element | Time |
|---|---|
| Hover in / out | 160 / 120 ms |
| Menu in / out | 200 / 150 ms |
| Card or text reveal | 400 ms |
| Drawer in / out | 400 / 280 ms |
| Series color change | 500 ms, all layers together |
| Hero headline | 700-900 ms, once |
| Camera move | 900-1200 ms, interruptible |

Stagger: 30 ms between words, 80 ms between lines, 50 ms between cards, 300 ms in total at most.

## Scroll

- At most two pinned scenes on the homepage, one or none on mobile. Never pin product lists, specifications or forms.
- Never trap the wheel, change scroll direction or force snapping. Give pinned scenes a visible "Skip" link.
- Reveal once; do not replay on the way back up.
- Smooth scrolling on desktop only; native scrolling on touch. (The round 1 concept prototypes use native scrolling everywhere.)

## 3D viewer

Horizontal drag turns the product; vertical swipes still scroll the page. Buttons do everything dragging does. One short introductory turn, then still. No endless floating loop.

## Reduced motion

Pinned scenes become a few still images with the same text; reveals appear at once; camera moves become short dissolves; auto-rotation is off. An on-page "Pause motion" control is also provided.

## Still to check

- Tune on the Windows laptop, a mid-range Android phone and an iPhone.
- Record real timing from the pages in [[To screenshot later]].
