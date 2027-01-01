---
name: mitin-performance-audit
description: Use when the weight check of the MITIN site fails ("over the limit of ... bytes", "3D program was not loaded"), when a page feels heavy or slow, when a picture looks soft or blurry, or when pictures, picture sizes, fonts, scripts or a new page are added. Also when someone asks how fast the site is or proposes raising a limit.
---

# Page weight, loading and sharpness

## Overview

Weight has a limit and sharpness a floor. A change must keep both, and a limit is never raised.

## When to use

- `npm run check:weight` or a sharpness test fails, or a page, picture, font or script is added or changed.
- Not for how smoothly something moves: that needs a graphics card, and this machine has none.

## Steps

1. Build, then measure one page or all. The measurement reads `dist/preview`, so an old build gives old numbers.

   ```bash
   cd /home/user/MitinUSA.Super-Website/site
   npm run build:preview
   node tools/page-weight.mjs products/index.html --phone --max 1500000
   npm run check:weight
   ```

   Leave out `--phone` for a desktop. Add `--first-screen` for what loads before any scrolling.
2. Read the table by type. Pictures, scripts or fonts: which one grew? Compare with "How much a page loads" in
   `MitinUSA Super-Website/15 - Quality Assurance/Preview 3 results.md`.
3. Use the levers in this order:
   - Picture widths and `sizes`: the constants at the top of `SeriesCard.astro`, `ProductCard.astro` and
     `CollectionSection.astro` in `site/src/components/`.
   - `onPhone(width)` in `site/src/lib/picture-files.ts`, which stops phones with many dots to a pixel from
     taking a file up to twice as large. After it comes the plain `vw` size for a narrow window.
   - Quality: 60 for lists (`listPicture` in the same file), with a component's own `quality` where it has one.
   - Loading: pictures below the first screen are `lazy`, and Products must not load the 3D or GSAP.
4. Check sharpness, and that no phone takes a larger file than the one that was weighed:

   ```bash
   npx playwright test --project=desktop -g "enough dots|larger pictures than|62% of the height"
   ```

5. Look at the changed pictures yourself, with the tool in `mitin-responsive-design-audit`.

## Pass or fail

Weight in bytes, as a web host sends it: text packed with gzip, pictures and fonts as they are. A phone is
measured with 2 and with 3 dots to a pixel. Defined in `site/tools/weight-limits.mjs`, from section 4.10 of
`docs/superpowers/specs/2026-12-31-mitin-site-design.md`.

| Page | Desktop | Phone |
|---|---|---|
| Catalog pages, Brands, About, Wholesale, Contact, Privacy | 2,500,000 | 1,500,000 |
| Home, first screen | 2,000,000 | 1,200,000 |
| Home, whole | 8,000,000 | 4,000,000 |

Dots of the picture file for each pixel shown (`site/tests/e2e/products.spec.ts`, `home.spec.ts`,
`text-pages.spec.ts`; the helpers are in `pages.ts`):

| Where | Least |
|---|---|
| Lists on a phone, 390 px | 1.5 |
| The High Up row on Home, on a phone | 2 |
| Lists in a 600 px window with one dot to a pixel | 0.95 |
| Brands at 1440 px | 0.98 |
| `marvel-5gs`, `marvel-low-calories` only: the files are that small | 1.35 phone, 0.86 narrow |

- Layout shift stays below 0.1 on every page type (`site/tests/e2e/matrix.spec.ts`).
- Series pages, Not found and the style guide have no weight limit. Measure a changed series page by hand.
- Speed on a real phone or a real host has never been measured, so the 2.5 seconds and 200 ms of spec 4.10
  are targets, not results. Lighthouse: Not set up in this project yet.

## Ask the owner first

- For a larger original, when a picture is soft because its file is small, or to leave content out.

## Deliverables

- Bytes before and after, for desktop and both phone measurements, in the hand-over and the results note.
- For a new page: its address in `AS_CATALOG` (`site/tools/weight-limits.mjs`) and in its unit test.

## Common mistakes

| Mistake | Instead |
|---|---|
| Raising a limit, or editing its test | Use the levers, or report that the page does not fit |
| Lowering quality until the page fits, without looking | Run the sharpness tests and look at the pictures |
| Adding `1500` and `2000` px widths "to be safe" | Each width costs bytes and preview files (512 at most). Measure first |
| "The site loads fast" | "It is light: N bytes. Speed on a real phone was not measured" |
