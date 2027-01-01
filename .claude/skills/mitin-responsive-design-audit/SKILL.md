---
name: mitin-responsive-design-audit
description: Use when a layout, section or page of the MITIN site is added or changed, or when something overflows, overlaps, is cut off, scrolls sideways, wraps badly, jumps while loading or looks wrong at some window size, on a phone, a tablet or a short laptop screen. Also when screenshots of the site are needed.
---

# Layout in every window size

## Overview

A layout is done when the tests pass in every window and someone has looked at pictures of it.

## When to use

- After any change to a page, component or style sheet, or when a fault is reported at some size.
- Not for comparing with an older look: `mitin-visual-regression-testing`.

## Steps

1. While working, run one page in one window. Each run builds the site first, and only one can run at a time.

   ```bash
   cd /home/user/MitinUSA.Super-Website/site
   npx playwright test tests/e2e/matrix.spec.ts --project=phone-small -g "Wholesale is sound"
   ```

   `npx playwright test --list -g "words"` shows which tests some words find, without running them.
2. Run every page type in all six windows: the same command without `--project` and `-g`.
3. If Home, a series page, the bar, the footer or an opening wall changed, run the tests that set their own sizes:

   ```bash
   npx playwright test --project=desktop -g "in short and narrow windows|the first screen|sizes|in more windows|has room for"
   ```

4. Take pictures and look at each one. This needs both builds:

   ```bash
   npm run build && npm run build:preview && node tools/screens.mjs wholesale
   ```

   The word filters by name, such as `home-1-top` or `390x844`. Without it every picture the tool defines is taken: all preview pages in six sizes, plus a few extras.
   The pictures land in `site/shots/pages/`, which git ignores.
5. Look for words cut or touching, small or cut products, empty gaps. Try the longest product name too.

## The windows

| Project | Size | Project | Size |
|---|---|---|---|
| `desktop` | 1440 x 900 | `tablet` | 768 x 1024 |
| `laptop-short` | 1366 x 620 | `phone` | 390 x 844, touch |
| `tablet-wide` | 1024 x 768 | `phone-small` | 360 x 740, touch |

Home is also tried in the 20 sizes of `WINDOWS` in `site/tests/e2e/home.spec.ts`, such as 320 x 568, 375 x 553,
960 x 540 and 1280 x 600. Brands and the opening walls are tried from 320 x 568 to 2560 x 1440.

The phone menu is there below 960 px. Home shows stills instead of its scroll scene in windows that are too
low or too narrow for it (`site/src/scripts/exhibit-scene.ts`). That is right, not a fault.

## Pass or fail

Checked by `site/tests/e2e/matrix.spec.ts` for each page type in each window:

- Sideways scrolling is 0 px. Every link and button is 44 px high or more.
- Layout shift is below 0.1 while loading and after scrolling to the end and back.
- No error, no missing file, no request to another website.

From the other tests:

- A can on Home covers a fifth of the lettering at most on a wide wall, none on a phone (`home.spec.ts`).
- A product fills 62% of its tile's height or more (`products.spec.ts`, `home.spec.ts`).
- A can takes 42% or more of a 390 x 844 screen's height (spec 4.8).

No real phone has been used. Safari and Firefox: Not set up in this project yet.

## Ask the owner first

- A change to Home's approved first screen, or leaving out a section on phones (spec 4.8 keeps them all).

## Deliverables

- A new page type in `PAGES` in both `site/tests/e2e/pages.ts` and `site/tools/screens.mjs`.
- A test at any failing size found by hand. In the hand-over: which sizes were looked at by eye.

## Common mistakes

| Mistake | Instead |
|---|---|
| Hiding overflow with `overflow: hidden` | Find what is too wide. Cut-off words pass the sideways test |
| Checking 1440 and 390 only | Try the short ones too: 1366 x 620, 1024 x 600, 375 x 553 |
| Making text smaller to fit | 16 px is the least for body text (spec 4.2). Change the layout |
| "Works on phones" | "Works in a phone-sized window. No real phone was used" |
