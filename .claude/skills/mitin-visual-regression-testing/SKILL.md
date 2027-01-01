---
name: mitin-visual-regression-testing
description: Use when a change to the MITIN site could alter how other pages look, such as an edit to a shared style, component, token, font or library version, when someone asks whether anything moved, shifted, overlaps or broke visually, when pictures before and after a change are needed, or when screenshots of every page are wanted.
---

# Visual regression testing

## Overview

Two things guard the look today: layout measurements inside the browser tests, and a person who compares pictures from before and after a change. Neither replaces the other.

## When to use

- A change to anything that several pages share.
- Before a preview, for every page type.
- Not for judging a new design: see `mitin-premium-website-design`.

## Steps

1. Take the "before" pictures first, from the code without your change. In `site/`:

   ```bash
   npm run build && npm run build:preview
   node tools/screens.mjs
   rm -rf shots/before && cp -r shots/pages shots/before
   ```

   Add a word to take fewer: `node tools/screens.mjs 390x844` or `node tools/screens.mjs brands`. It keeps the pictures with that word in their file name.
2. Write down which pages should change, and how. Every other page must stay the same.
3. Make the change. Build both versions again and take the same pictures. They overwrite those in `shots/pages/`. The tool never deletes an old picture, so check the file dates.
4. Open the pairs, `shots/before/<name>.png` and `shots/pages/<name>.png`, at 1440x900 and 390x844 at least. Look at the edges of the change first, then at the top bar, the footer and the lettering.
5. Run the layout checks:

   ```bash
   npx playwright test tests/e2e/matrix.spec.ts
   ```

   Every such run first builds all three versions again. Port 8860 must be free.
6. For each difference you did not expect, find the cause. Fix it, or name it in the hand-over.
7. If a fault got past the tests and can be measured, add a measurement for it to the test of that page.
8. Run `npm test` in the background into a log file. It takes about 22 minutes and must end with exit code 0.

## Pass or fail

What the browser tests measure today, in `site/tests/e2e/`:

| Condition | File |
|---|---|
| Every page type: no error, nothing wider than the window, links and buttons at least 44 px high, layout shift below 0.1 while loading and again after scrolling | `matrix.spec.ts` |
| Home: the parts of the first screen do not cover each other, and no caption covers the can or the lettering | `home.spec.ts` |
| Series pages: size of the can, letter tails, long names, both ends of the first screen | `series.spec.ts` |
| Tiles: size of the product, cans inside their field | `products.spec.ts` |
| Opening walls and brand walls: the product is clear of the lettering | `opening-wall.spec.ts`, `text-pages.spec.ts` |
| Bar, menu and footer: colors, one line, room for the links | `shell.spec.ts` |

The six window sizes are in `site/playwright.config.ts`: 1440x900, 1366x620, 1024x768, 768x1024, 390x844, 360x740. The screenshot tool uses the same six, and three more for the top of Home. It takes the public build's Home and Products in two sizes.

- **Stored baseline pictures with automatic comparison: not set up in this project yet.** No test fails because a picture looks different. Do not report "visual regression passed". Say which pairs you compared by eye, and in which sizes.
- Safari and Firefox: not set up in this project yet.

## Ask the owner first

- Installing a comparison tool or using an outside service for it.
- Putting any screenshot into git. They show pictures that are not cleared, and the repository is public.

## Deliverables

- The list of pages that changed on purpose, and of any other difference.
- The pages and sizes compared by eye, and those that were not.
- A new measurement in a test for each fault that got through.
- Nothing from `site/shots/` in git. `site/.gitignore` leaves the folder out.

## Common mistakes

| Mistake | Instead |
|---|---|
| Taking "before" pictures after the change | Take them first |
| Taking pictures without building | The tool shows `dist/`, not the source. Build both versions |
| Counting green tests as "nothing changed" | They measure layout, not looks. Open the pairs |
| Looking at the desktop only | One phone size as well |
| Going back to old code with git while others work in the tree | Ask whoever assigned the work for a separate copy |
| Reporting a slow or different 3D frame as a fault | The test machine has no graphics card. Look again after the can has loaded |
