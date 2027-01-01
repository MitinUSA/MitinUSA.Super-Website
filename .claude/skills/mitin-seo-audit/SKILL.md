---
name: mitin-seo-audit
description: Use when a page of the MITIN site is added, renamed or removed, when a title or description changes, when the site's web address is settled or a launch is prepared, or when someone asks about search engines, SEO, being found online, sitemap, robots.txt, canonical links, structured data, rich results or redirects from the old site.
---

# Search engine audit

## Overview

Search engines are told only what the pages say, and no address the owner has not settled.

## When to use

- A page, title, description, address or redirect changes.
- The owner settles the address, or a launch is prepared.
- Not for whether a statement is true: see `mitin-product-content-verification`.

## Steps

1. **Title and description.** Every page passes `title` and `description` to `site/src/layouts/Base.astro`.
   Most are written in the page's file under `site/src/pages/`. Category pages and Products take theirs from
   `site/src/components/CatalogPage.astro`, and series pages build theirs from the record. Form: `Name | MITIN`, but not Home.
   A new sentence is a draft until the owner approves it.
2. **Structured data.** It is made in `site/src/lib/search.ts` only: `companyData` on Home, `seriesData` on
   each High Up series page, nothing elsewhere. KitKat and ramen have no pages of their own, so no data.
3. **Old addresses.** They are in `OLD_ADDRESSES` in `site/tools/host-files.mjs`: six, each written with and
   without a closing slash. One whose page is not built leads to the catalog. `/ramen` leads to Home on
   purpose, because it was the old site's home page. `/bts-coffee` is temporary (302), the rest permanent (301).
4. **Run the tests.** The first line needs no build. The second and third make their own builds:

   ```bash
   cd /home/user/MitinUSA.Super-Website/site
   node --test tests/unit/search.test.ts tests/unit/host-files.test.ts
   npm run test:fixture
   npx playwright test --project=desktop -g "same title|old address answers|does not exist"
   ```

5. **Look at a build with an address,** to see what `SITE_URL` adds. Use the made-up one until the owner has
   settled the real one:

   ```bash
   SITE_URL=https://www.example.com npm run build
   cat dist/site/sitemap.xml dist/site/robots.txt dist/site/_redirects
   npm run build
   ```

   The last line takes the made-up address out again.

## What `SITE_URL` does

It adds `sitemap.xml`, a canonical link on every page but Not found, the sitemap's line in `robots.txt`, and
`url` in the company's data. It must start with `https://`; only the host is used. Without it none of these
exist, which is right today and not a fault. The preview ignores it. See "For the web host" in `site/README.md`.

## Pass or fail

| Check | Passes when | Defined in |
|---|---|---|
| Titles | no two preview pages share one | `site/tests/e2e/text-pages.spec.ts` |
| Descriptions | every page has one | the same test |
| Structured data | on Home and series pages only | `site/tests/fixture/confirmed.test.ts` |
| What it may say | no price, offer, rating or review | `site/tests/unit/search.test.ts`; spec 4.9 rules out prices, stock and reviews |
| Held names | none in pages, data, sitemap or `robots.txt` of the public build | `site/tools/check-public.mjs` |
| Preview | every page says `noindex, nofollow` | `site/tools/check-preview.mjs` |
| Public build | no page says it; `robots.txt` lets everyone in | `check-public.mjs`, `host-files.mjs` |

No search engine has seen the site, and no real host has read `_redirects`. Lighthouse: Not set up in this
project yet.

## Ask the owner first

- The site's address. Never guess it, and never write it into the code: it comes from `SITE_URL`.
- Any account with a search engine, any domain or DNS change, and where `/bts-coffee` finally leads.
- Every new title, description or other sentence that says something about the company.

## Deliverables

- For a new page: its title and description in a test, as in `site/tests/e2e/text-pages.spec.ts`.
- For a new redirect: a line in `OLD_ADDRESSES`, in `host-files.test.ts` and in `host.spec.ts`.
- In the hand-over: the new titles and descriptions word for word, for the owner to approve.

## Common mistakes

| Mistake | Instead |
|---|---|
| Adding a price, rating or "in stock" because a checking tool asks for it | The site has none. Leave the warning |
| Reporting the missing sitemap as a fault | It waits for the address |
| "Fixing" `/ramen` to lead to the ramen page | It was the old home page |
| Filling titles with search words or claims such as "best" or "leading" | Name what is on the page |
| Editing `_redirects` or `sitemap.xml` in `dist` | Change `host-files.mjs` and build again |
