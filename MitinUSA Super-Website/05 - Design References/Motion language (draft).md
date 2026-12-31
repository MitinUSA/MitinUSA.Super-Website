---
type: design
status: draft
updated: 2026-12-31
---

# Motion language (draft)

Director's proposal — awaiting owner approval. Sources: [[Apple and Studio Technique Teardown (research)]] and, since 31 December 2026, [[Apple first-hand teardown]]. The values in the tables below are the original starting points and were not measured from Apple or any studio. What the first-hand check measured, and what it changes, is in the next section.

## Changes proposed after the first-hand check

Six Apple pages were opened and measured on 31 December 2026: [[Apple first-hand teardown]]. Timings there are good to about 50 ms. Nothing below is decided yet; each point is to be tried in the chosen concept.

| Topic | This draft said | What was measured on Apple's pages | Proposed change |
|---|---|---|---|
| Card and text reveal | 400 ms, fast-start curve | Rises 30 px over about 600 ms and fades in over about 800 ms, with a symmetric ease, once | Try about 600 ms and a gentler curve on the homepage. Keep 400 ms or less in the catalog. |
| Pinned scenes | At most two on the homepage | 0, 1, 1 and 2 on four product pages; each track is 2.0-2.5 screens tall | Treat two as the ceiling and plan for one. |
| Pre-rendered scroll scenes | Not specified; the research notes suggested image sequences | One short video (2-5 seconds) moved directly by the scroll, with no added smoothing. No image sequences were found. | Prefer one short scrubbed video with frequent keyframes. Test on a real iPhone before relying on it. |
| Catalog pages | Not specified | Apple's family pages have no video, no 3D and no pinned scenes, and weigh 2.5-3.7 MB | Keep catalog and series lists quiet. Save cinematic treatment for the homepage and a few hero series. |
| Reduced motion | Stills with the same text | Confirmed: pins become stacked stills, videos wait behind a play button, and the 3D viewer does not load | No change. Design it as its own version, not a switched-off one. |
| Phones | One or no pinned scene | Same sections in the same order, with their own upright pictures; headlines about half size | Plan separate phone artwork for hero scenes. |

Not to copy from Apple: phone buttons only 36 px tall, 14 px body text on phones, 8 px gallery dots, and light grey text on white at 3.62:1 contrast. Our own minimums stay higher.

Limits: the check ran in a test browser without a real graphics chip, not in Safari or on a real iPhone, on one visit. Smoothness and frame rate were not measured.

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
- Real timing from Apple's pages is now recorded in [[Apple first-hand teardown]]. The other pages in [[To screenshot later]] are still to do.
