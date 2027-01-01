---
name: mitin-product-content-verification
description: Use when the MITIN site should say something new or different about a product, a series, a brand or the company, when the owner confirms or corrects a fact, when a picture may be published, when a record moves from hold to confirmed, when a build stops over a record, or when someone asks why the public site shows no products.
---

# Product content verification

## Overview

Nothing about a product or the company reaches the public site unless the owner confirmed it and its source is written down. What is not known is left out, never guessed.

## When to use

- Adding or editing a series, product, brand or text record.
- Confirming something on the owner's word, or clearing a picture.
- `check-content`, `check-public` or `npm run build` stops over content.
- Not for headlines, tone and the logo: see `mitin-brand-guidelines`.

Read first: `site/README.md`, section "The content"; `docs/superpowers/specs/2026-12-31-mitin-site-design.md`, 4.9 and 4.11.

## Steps

1. Find the record. All are JSON files in `site/src/content/`: `series/`, `products/`, `brands/`, `texts/`. `site/src/content.config.ts` lists the allowed fields and refuses unknown ones.
2. Check the source. In series and products each of `flavor`, `size`, `caseSize` and `origin` is a pair of `value` and `source`. A text has its own `source`. No source, no fact: leave the field out. Keep every spelling as it is until it is verified, for example "Vita Jalkton".
3. Before a first confirmation, read "To do before the owner confirms the first product" in `MitinUSA Super-Website/15 - Quality Assurance/Stage 2 - decisions and open items.md`, and do what it lists: some tests are written for a site with nothing confirmed and must follow the first confirmation. Read `03 - Product Catalog/Products on hold.md` and `04 - Brand Assets/Permissions and red flags.md` in the vault too (only on the project machine, not in git).
4. Write the owner's exact words, with the date and what they cover, in `MitinUSA Super-Website/14 - Decisions and Questions/Decision log.md` (not in git). Do this before you change a status.
5. Change only what those words cover. These are separate switches:
   - the record: `status` from `hold` to `confirmed`;
   - each picture in `pictures`: `status` from `hold` to `cleared`;
   - the brand, in `brands/`: `status` to `confirmed`. Its `name` must match the record's `brand` letter for letter.
   - a text in `texts/`: `status` to `confirmed`.
6. Check in `site/`:

   ```bash
   node tools/check-content.mjs
   node tools/check-rooms.mjs
   npm run build
   ```

   `npm run build` runs both checks, builds `dist/site/`, writes the host files and ends with `tools/check-public.mjs`. If that last check fails, do not use the folder.
7. Open the changed pages, as the public sees them:

   ```bash
   node tools/serve-preview.mjs dist/site 8871 / --host-files
   ```

   Then open `http://localhost:8871/`.
8. If the public build now has a new page, add it to `PUBLIC_PAGES` in `site/tests/e2e/pages.ts`. Then run `npm test` in the background. It must end with exit code 0.

## Pass or fail

| Condition | Checked by |
|---|---|
| Records are complete, pictures exist in the size written down, every brand is on record | `site/tools/check-content.mjs` |
| No two neighbours share a wall, also among the confirmed records alone | `site/tools/check-rooms.mjs` |
| The public build holds no name, id, picture or text on hold, no "to confirm", no dead link | `site/tools/check-public.mjs` |
| A build with a few confirmed records holds together | `npm run test:fixture` |

`check-public` does **not** look for a single flavor or size, and no tool can tell a true fact from a false one. Read each fact against its source yourself.

With little confirmed, the public build leaves things out: a category without a confirmed record, Brands with fewer than two brands, About and Privacy without a confirmed text. A confirmed product without a cleared picture shows as a tile in type. With nothing confirmed there are five pages and no products. That is right, not a fault.

## Ask the owner first

- Every confirmation, and every picture. "Yes, we sell it" does not clear its pictures.
- Any price, stock level, review, award, badge, statistic or exclusivity claim: only what the owner supplies in writing (spec 4.9, point 4). Any health claim or certificate: `MitinUSA Super-Website/01 - Project Brief/Non-negotiables.md`, section 2.
- Permission for licensed characters and for the KitKat pictures. Both are open.
- Two sources that disagree. Show both, and do not choose.

## Deliverables

- The changed records, each fact with its source.
- The entry in the decision log, and the question marked as answered.
- In the hand-over: what became public, what stays on hold, and why.

## Common mistakes

| Mistake | Instead |
|---|---|
| Confirming a record and clearing its pictures together | Clear a picture only when the owner said so |
| Confirming a product and forgetting its brand | Ask for both. The build stops otherwise |
| Writing a company sentence into a page | A record in `texts/` with `status: "hold"` |
| Taking the old website as proof | It shows that MITIN said it once. The owner still confirms |
| Editing the trial records in `site/.fixture/` | They are made new by each trial build |
