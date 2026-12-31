---
type: proposal
status: draft
updated: 2026-12-31
---

# Site map (draft)

> **Update 2026-12-31.** The page list now lives in section 4.4 of the written design (`docs/superpowers/specs/2026-12-31-mitin-site-design.md` in the repository). Differences from the table below: no BTS Coffee page until the product is confirmed, and KitKat and ramen items have no page of their own at launch. The list of old addresses to redirect, further down, still stands.

**Draft for discussion.** Derived from section 15 of [[Master Prompt (verbatim)]] and the old catalog in [[Old Repositories Catalog and Content (research)]]. Page addresses are placeholders.

| Page | Address | Purpose | Depends on |
|---|---|---|---|
| Home | `/` | Cinematic first impression; categories; wholesale call to action | Creative direction (Q-B1) |
| About | `/about` | Who MITIN is, using confirmed facts only | [[Company Facts]] |
| Products | `/products` | Visual browsing, filters and a plain buyer list | Current product list (Q-C1) |
| Sparkling water (High Up) | `/products/sparkling-water` | All series | Q-C1, Q-C6 |
| High Up series | `/products/sparkling-water/[series]` | One page per confirmed series, showing its can designs; 21 series had pages on the old site | Q-C1, Q-D1 |
| KitKat Japan | `/products/kitkat` | Confirmed editions | [[Products on hold]] |
| Ramen | `/products/ramen` | Grouped by brand | Q-C1 |
| BTS Coffee | `/products/bts-coffee` | Only if confirmed; no empty page | Q-C3 |
| Brands | `/brands` | Brands MITIN confirms it carries | Q-C5, Q-C8 |
| Wholesale inquiry | `/wholesale` | Selected products plus a short form | Q-F1 |
| Contact | `/contact` | General contact and consumer questions | Q-F1, Q-E2 |
| Privacy policy | `/privacy` | Names every service that handles form data | Form service (Q-F2) |
| Not found (404) | | Helpful way back | |

## Suggested ideas from the research

- An inquiry list instead of a cart. Both strong business references found use a wishlist in this way ([[Award Galleries and Reference Library (research)]]).
- Show series, not 80 separate cans, and keep all designs of a series visible ([[Apple and Studio Technique Teardown (research)]]).
- KitKat and ramen may not need individual pages; the old sites gave them none.

## Old addresses to redirect at launch

| Old Wix address | Content | Proposed destination |
|---|---|---|
| `/ramen` | The old **Home** page | `/` |
| `/team-4` | Ramen catalog | `/products/ramen` |
| `/2nd-gallery` | KitKat | `/products/kitkat` |
| `/3rd-gallery` | Sparkling water | `/products/sparkling-water` |
| `/bts-coffee` | BTS Coffee | To be decided |

`/sparkling-water` also exists on the live site and is titled "Home" in the search index ([[Live Web Presence and Company Facts (research)]]). Check every live address before launch.
