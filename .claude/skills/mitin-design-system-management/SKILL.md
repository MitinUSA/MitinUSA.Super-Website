---
name: mitin-design-system-management
description: Use when adding or changing a color, a wall, a font size, a spacing step, a timing or a shared component of the MITIN site, when giving a series or product its wall, when a build stops with "neighbours on the same wall" or "has no room", when contrast is in doubt, or when the style guide page or the design system note no longer match the site.
---

# Design system management

## Overview

Every shared value is written in one place in the code, and the style guide page reads it from there. A change is finished only when the code, the tests, the design document and the note agree.

## When to use

- A change to a token, a wall or a shared component.
- A new record needs a wall, or a build stops over one.
- Not for laying out a page with what exists: see `mitin-premium-website-design`.

## Steps

1. Find the one place:

   | What | Where (in `site/`) |
   |---|---|
   | The ten walls, each with four colors, and the partner wall of each | `src/lib/palette.ts` |
   | White, Ink, Graphite, Line, Green, spacing, type sizes, curves, timings | `src/styles/tokens.css` |
   | A record's wall | `room` and `lettering` in its file in `src/content/` |
   | Home's KitKat and Ramen walls, and the invitation's | `src/lib/home-walls.ts` |
   | About's and Contact's walls without a series | `BARE_WALLS` in `src/lib/site-pages.ts` |
   | Shared parts and their styles | `src/components/`, `src/styles/` |

2. To give a record a wall, choose the one its picture stands out against, not the product's own color. Copy `room` and `lettering` together from `src/lib/palette.ts`, in capitals.
3. To change a token, change it in `tokens.css` and search for where it is used. Do not write a color into a component.
4. To change or add a wall, get the owner's yes first. Then change `palette.ts`, the list `APPROVED` in `tests/unit/palette.test.ts` and the table in spec 4.2. The test keeps its own copy on purpose.
5. Show a new shared component on the style guide, `src/pages/[previewOnly].astro`. Tokens and walls appear there by themselves. Components do not.
6. Run the quick checks in `site/`:

   ```bash
   node tools/check-rooms.mjs
   node --test tests/unit/palette.test.ts tests/unit/contrast.test.ts
   ```

7. Look at the style guide and at the pages that use what you changed, at desktop and phone size:

   ```bash
   npm run build && npm run build:preview
   node tools/screens.mjs styleguide
   ```

   The pictures are in `shots/pages/`.
8. Bring `MitinUSA Super-Website/06 - Design System/Design system.md` in step: values, wall of each series, components. Change its `updated` date.
9. Run `npm test` in the background. A shared change can break any page.

## Pass or fail

| Condition | Defined in |
|---|---|
| Ink on every wall and every floor: at least 7 to 1 | `site/tests/unit/palette.test.ts` |
| Lettering on its wall: at least 4.5 to 1 | the same |
| Every series and product has one of the ten walls, with that wall's own lettering | `site/tools/check-rooms.mjs` |
| Neighbours differ, in the preview and in the public build | the same. The list of who is a neighbour is in `site/README.md`, "The content" |
| The style guide shows exactly five named colors and the ten walls | `site/tests/e2e/shell.spec.ts` |
| Graphite and Line on White only | the same |

- The checks compare unrounded numbers: 4.499 fails.
- The style guide is in the preview only. `npm run check:public` refuses a public page that mentions it.

## Ask the owner first

- Any change to the five colors, the ten walls, the two fonts, the square corners or the motion timings. They are the approved look (spec 4.2 and 4.3).
- Using the stronger "Bold" colors of the mock-up. The owner chose "Bright".
- Moving a record to another of the ten walls needs no question. Mention it in the hand-over.

## Deliverables

- The change in its one place, with its test.
- A sample on the style guide for a new component.
- `Design system.md` in step, and spec 4.2 or 4.3 if an approved value changed.

## Common mistakes

| Mistake | Instead |
|---|---|
| A new color for one component | An existing token or wall |
| Changing `room` and forgetting `lettering` | Both, from the same line of the table |
| Fixing one pair of neighbours and making another | Run `check-rooms.mjs` again. It names every pair |
| Changing the test because it fails on a color | The test holds the approved value. Ask first |
| Adding a sixth color to `:root` in passing | The style guide test fails, rightly |
| Trusting the note over the code | The site is right. Correct the note |
| Changing the size of the 3D can in one file | `fit` in `src/scripts/can-stage.ts` and `.viewer` in `src/styles/stage.css` go together |
