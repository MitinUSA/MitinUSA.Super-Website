---
name: mitin-premium-website-design
description: Use when designing, restyling or laying out a page or a section of the MITIN site, when a screen looks bland, crowded, generic or unfinished, when the owner asks for more color or more focus on the product, or when judging whether a page looks good enough to show to the owner.
---

# Premium website design

## Overview

One vivid wall, one large product, few words. The look is approved ("Full Color", in the Bright strength), so the work is to carry it out with care, not to invent another one.

## When to use

- A new page or section, or a visible change to one.
- A judgement before a page goes to the owner.
- Not for changing a color or a shared size: see `mitin-design-system-management`.

Read first:

- `docs/superpowers/specs/2026-12-31-mitin-site-design.md`, sections 4.1 to 4.4 and 4.8.
- `MitinUSA Super-Website/06 - Design System/Design system.md`.
- The approved mock-up, `design/concepts/round-3/full-color/`, for the intended impression.

## Steps

1. Say in one sentence what the screen is for, and which product stands on which wall.
2. Build it from the parts that exist. Look at them on the style guide, in `site/`:

   ```bash
   npm run build:preview
   node tools/serve-preview.mjs dist/preview 8870 /preview/
   ```

   Open `http://localhost:8870/preview/styleguide/index.html`.
3. Design the phone version on purpose: spec 4.8.
4. For a new kind of page, add it to `PAGES` in `site/tools/screens.mjs`, to `PAGES` in `site/tests/e2e/pages.ts`, and to `site/tools/weight-limits.mjs`.
5. Take pictures and look at them yourself. Both builds must be fresh:

   ```bash
   npm run build && npm run build:preview
   node tools/screens.mjs 1440x900
   node tools/screens.mjs 390x844
   ```

   The word filters by file name, for example `brands`. Without it every picture the tool defines is taken: all preview pages in six sizes, plus a few extras. Pictures go to `site/shots/pages/`, which git ignores. Open at least one desktop and one phone picture of each page you touched.
6. Ask of each picture: Is the product the first thing I see? Can I read every word? Does anything touch, hide or crowd something else? Is there a gap that looks like a mistake? Would it still be MITIN's page without the logo? Fix, take it again, look again.
7. Run the tests of the page, then `npm test` in the background.

   ```bash
   npx playwright test tests/e2e/home.spec.ts
   ```

## Pass or fail

| Rule | Checked by (in `site/`) |
|---|---|
| Gray text and gray lines on White only | `tests/e2e/shell.spec.ts`, on Home, Products and series pages. Check other pages by eye |
| Neighbours never share a wall | `tools/check-rooms.mjs`; for brands `tests/unit/brands.test.ts` |
| The can is at least 56% of the window's height on a desktop and 42% on a phone (less in some low windows) | `tests/e2e/home.spec.ts`, `tests/e2e/series.spec.ts` |
| The product is at least 62% of its tile's height | `tests/e2e/products.spec.ts`, `tests/e2e/home.spec.ts` |
| It covers a fifth of the wall lettering at most, and no letter's tail | `tests/e2e/home.spec.ts`, `tests/e2e/series.spec.ts` |
| Links and buttons are at least 44 px high, nothing is wider than the window, and layout shift is below 0.1 | `tests/e2e/matrix.spec.ts`, every page type in six sizes |
| Nothing fades or slides in while the page scrolls | `tests/e2e/home.spec.ts`, `tests/e2e/products.spec.ts` |
| Text 16 px or more, small print 15 px or more | Spec 4.2. A test covers only parts of Home |
| No fault in the automatic accessibility scan | `tests/e2e/a11y.spec.ts` |
| Within its weight limit | `npm run check:weight` |

Green tests do not mean that a page looks good. Step 6 is part of the work.

## Ask the owner first

- Any change of the look: another style, other wall colors, another first screen, a new scroll scene. Show a mock-up or one finished screen first, and build it widely only after a yes.
- Headlines and sentences. They are drafts until approved: see `mitin-brand-guidelines`.
- A product picture that is not among the project's own. Stock photos and generated product pictures are never used.

## Deliverables

- The page, its tests, and its entries in the three lists of step 4 if it is new.
- Fresh pictures at desktop and phone size that you have looked at.
- In the hand-over: what you looked at, in which sizes, and what was not looked at.

## Common mistakes

| Mistake | Instead |
|---|---|
| A pale tint or an off-white ground | One of the ten walls, or White |
| A box, a badge or a stand around the product | The product on the wall with its shadow |
| Green for a button | Ink with white words, square corners |
| Checking desktop only and trusting tests for the phone | Look at both |
| Restyling other pages along the way | Change what was asked, and propose the rest |
