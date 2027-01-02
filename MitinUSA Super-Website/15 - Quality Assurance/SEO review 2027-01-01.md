---
type: results
status: current
updated: 2027-01-01
---

# Search engine review, 1 January 2027

I read the finished files of the public build (5 pages, what a search engine gets today) and the preview build (36 pages, how it looks once things are confirmed). The basics are sound: every page has a title, a description and a language, and the preview asks search engines to stay out on all 36 pages. The public site is not ready to be found: it shows no product, its one company sentence is not yet confirmed, and old addresses would be moved "for good" to an empty catalog. No page was changed, built or tested for this review.

## What has been repaired since

Added on 2 January 2027. The findings below are left as they were written. These are repaired, each with a test, in [[Refinement pass 1 - results]]:

| Finding | What was done |
|---|---|
| 2 | An old address whose new page is not public yet is moved "for now", not "for good" |
| 6, in part | Every page carries its title, description and the site's name for link previews. A picture for them still needs one cleared picture and the site's address |
| 8 | Each "See this series" link names its series for a screen reader and a search engine. What is seen is unchanged |
| 14, in part | Picture texts say "shown together" instead of "the lineup photo" |

Also new: "Products" is marked in the menus on the pages below it. Everything else waits for the owner or for the site's address, as listed under "Waits for the owner".

## Findings

### Fix before launch

**1. The one company sentence on the public Home page is not confirmed.**
- Why it matters: search results may show this sentence as your own words.
- Evidence: public `index.html` description: "MITIN imports snacks and drinks and supplies stores across the United States and Canada." `14 - Decisions and Questions/Confirmation sheet.md`, line T0: "Written by the director as a draft". Open question Q-B9 says it "is not confirmed".
- Repair: answer Q-B9 (confirm, correct or strike it). Then change the sentence on Home and About to match.

**2. Old addresses are redirected "permanently" to a catalog that is empty.**
- Why it matters: browsers and search engines remember a permanent move, so old visitors may keep landing on the catalog after the real page exists.
- Evidence: public `_redirects`: `/team-4 /products/ 301`, and the same for `/2nd-gallery`, `/3rd-gallery` and `/sparkling-water` (301 means "moved for good"). In `site/tools/host-files.mjs` their real targets are the ramen, KitKat and High Up pages, which the public build does not have yet.
- Repair: launch only once those three pages are built. Or have `redirectLines` use 302 ("for now") whenever it falls back to the catalog, with its tests changed to match.

**3. Today a search engine would find no product at all.**
- Why it matters: a store buyer searching for your goods cannot find you by them.
- Evidence: public `products/index.html`: "The catalog is being prepared." A word count over the visible text of the 5 public pages finds "sparkling water", "ramen", "KitKat", "Japan" and "Korea" on none. "Snack", "drink" and "import" are on Home only.
- Repair: confirm brands, products, pictures and statements, then build again. See "Waits for the owner".

### Should fix

**4. Series pages do not say "sparkling water" in their readable text.**
- Why it matters: it is the most likely search word for these pages, and visitors do not see it either.
- Evidence: 0 of the 24 series pages in the preview contain it once tags and scripts are removed. It is in the title, the description, picture texts and the data for search engines (`"category":"Sparkling water"`). On `kuromi-goth` the main text reads "Kuromi Goth Flavor Grape Wagashi High Up Size 330 ml".
- Repair: show the category on the series page (`site/src/pages/products/sparkling-water/[series].astro`). The wording needs your approval.

**5. The site has no icon.**
- Why it matters: browser tabs, bookmarks and often search results would show a blank or general symbol instead of MITIN.
- Evidence: 0 of 36 preview pages and 0 of 5 public pages have an icon link; the public build has no `favicon` file.
- Repair: once you clear the logo for publication, make an icon from it and name it in `site/src/layouts/Base.astro`.

**6. There are no cards for sharing.**
- Why it matters: a link sent to a buyer by message or social media would likely show only text, or a bare address, with no picture.
- Evidence: no `og:` or `twitter:` tag on any page of either build (these tags set the title and picture of a shared link).
- Repair: add title, description and site name tags in `Base.astro`. A picture needs a cleared image and the site's address.

**7. Some descriptions say little, and two pages share one.**
- Why it matters: the description is often the text under your name in a search result.
- Evidence: "Ramen. Collect what interests you, then send one inquiry." and "KitKat Japan. Collect what interests you, then send one inquiry." Home and About use the same sentence. The test in the checklist checks that titles differ, not descriptions.
- Repair: write one description each for the category pages and About, from confirmed facts only, for your approval.

**8. Several links on Home have the same words, "See this series".**
- Why it matters: search engines and screen readers learn nothing about where each one leads.
- Evidence: 7 links with exactly that text in the preview, with no extra label, each to a different series.
- Repair: add the series name to each link, visibly or for screen readers only.

### Worth knowing

**9. Without the site's address, some help for search engines is missing.** This is by decision, not a mistake.
- Why it matters: if the host serves the site at two addresses (with and without `www`, or a host's own address), a search engine picks one itself.
- Evidence: no sitemap (list of pages), no canonical link (the "official address" tag) on 0 of 41 pages, and no `url` in the company data.
- Repair: build with `SITE_URL` once you settle the address.

**10. Home's headline and title do not say what a buyer searches for.**
- Why it matters: "wholesale" is what separates a store buyer's search from a shopper's.
- Evidence: main heading "MEETING HAPPINESS!" (your tagline); title "MITIN: imported snacks and drinks for stores". "Asian" appears on none of the 36 preview pages.
- Repair: keep the tagline. Decide whether the title or description may say "wholesale", "distributor" or "Asian".

**11. KitKat and ramen products have no pages of their own, and no data for search engines.**
- Why it matters: a search for one flavor can only lead to a long category page.
- Evidence: data is on Home and the 24 series pages only (25 of 36).
- Repair: none now. Reconsider if buyers search for single products.

**12. A checking tool may warn about the product data.**
- Why it matters: such a warning should not lead anyone to add a price or a rating.
- Evidence: the product data has only name, brand and category. From general knowledge, not checked here: some search engines show special product results only with a price or a review.
- Repair: none. Leave the warning.

**13. Hidden panels repeat headings on every page.**
- Why it matters: it is untidy for search engines, but unlikely to hurt.
- Evidence: public Home has "Write to us" and "Wholesale ordering" as second-level headings more than once; the footer and the menu each carry their own copy.
- Repair: optional. Make the headings in the menu and footer plain text.

**14. Small wording points.**
- Why it matters: they are minor polish.
- Evidence: picture text "High Up sparkling water cans, Marvel 5GS, the lineup photo" ("lineup photo" is studio talk). Can pictures say "design 1", not what is drawn. The Hello Kitty title has 61 characters and may be cut off in results.
- Repair: drop "the lineup photo"; leave the rest.

## Checked and found in order

- Every page of both builds: `lang="en"`, UTF-8 (character set), and a phone-width setting (viewport).
- One main heading per page. Only the preview's style guide has more (4); it is never public.
- All 36 preview pages say `noindex, nofollow` (stay out). None of the 5 public pages does. The preview has no `robots.txt`, which is fine.
- Public `robots.txt` lets every search engine in.
- All redirect targets in the public file are pages in that build. The intended targets exist in the preview. `/ramen` to Home is on purpose; `/bts-coffee` is temporary (302).
- `404.html` says the page is missing and links to Home and the catalog. It is meant to be linked from nowhere.
- Data for search engines reads as valid JSON on all 25 pages. It has no price, stock, rating or review. The types and fields (`Organization`: name, email, sameAs; `Product`: name, brand, category) match schema.org as I know it.
- Every picture has an `alt` entry (text for those who cannot see it), a width and a height. Empty ones: all 20 public (logo or decoration), 557 of 767 preview. The empty ones I sampled are logos or repeats beside a written name.
- Pictures below the first screen are set to load late; the main can picture loads first.
- Every page except the 404 page can be reached by links from Home, in both builds. No internal link leads to a missing page.
- Links to other sites: only `https://mitin.faire.com`, with clear text.
- Addresses are short, readable and end with a slash. The preview uses file names ending `index.html`, which is right for a private folder.

## Table of pages

"Both" means the same text in the public and preview builds.

| Page | Title (length) | Description (length) | `h1` (main heading) | Both unique |
|---|---|---|---|---|
| `/404.html` both | Page not found \| MITIN (22) | The address may be old or mistyped. (35) | This page is not here | yes |
| `/about/` preview | About \| MITIN (13) | MITIN imports snacks and drinks and supplies stores across the United States and Canada. (88) | About MITIN | title yes, description no |
| `/brands/` preview | Brands \| MITIN (14) | Brands in MITIN's range: High Up, KitKat Japan, OTOKI, Paldo and Nongshim. (74) | Brands | yes |
| `/contact/` both | Contact \| MITIN (15) | Write to MITIN at customerservice@mitinusa.com. (47) | Contact | yes |
| `/` both | MITIN: imported snacks and drinks for stores (44) | MITIN imports snacks and drinks and supplies stores across the United States and Canada. (88) | MEETING HAPPINESS! | title yes, description no |
| `/privacy/` preview | Privacy \| MITIN (15) | What this site keeps, and what it does not. (43) | Privacy | yes |
| `/products/` preview | The catalog \| MITIN (19) | High Up sparkling water, KitKat Japan and ramen. Collect what interests you, then send one inquiry. (99) | The catalog | yes |
| `/products/` public | The catalog \| MITIN (19) | The catalog is being prepared. Write to us to ask about the current range. (74) | The catalog | yes |
| `/products/kitkat/` preview | KitKat Japan \| MITIN (20) | KitKat Japan. Collect what interests you, then send one inquiry. (64) | KitKat Japan | yes |
| `/products/ramen/` preview | Ramen \| MITIN (13) | Ramen. Collect what interests you, then send one inquiry. (57) | Ramen | yes |
| `/products/sparkling-water/badtz-maru/` preview | Badtz-Maru, High Up sparkling water \| MITIN (43) | High Up sparkling water, Badtz-Maru series, Original flavor. (60) | Badtz-Maru | yes |
| `/products/sparkling-water/bikini-bottom/` preview | Bikini Bottom, High Up sparkling water \| MITIN (46) | High Up sparkling water, Bikini Bottom series, Strawberry Daifuku flavor. (73) | Bikini Bottom | yes |
| `/products/sparkling-water/bunny-konbini/` preview | Bunny Konbini, High Up sparkling water \| MITIN (46) | High Up sparkling water, Bunny Konbini series, Strawberry Daifuku flavor, 330 ml. (81) | Bunny Konbini | yes |
| `/products/sparkling-water/deadpool-wolverine/` preview | Deadpool & Wolverine, High Up sparkling water \| MITIN (53) | High Up sparkling water, Deadpool & Wolverine series, Lemon Warabi Mochi flavor. (80) | Deadpool & Wolverine | yes |
| `/products/sparkling-water/hangyodon/` preview | Hangyodon, High Up sparkling water \| MITIN (42) | High Up sparkling water, Hangyodon series, Lemon Warabi flavor. (63) | Hangyodon | yes |
| `/products/sparkling-water/hello-kitty-50th/` preview | Hello Kitty 50th Anniversary, High Up sparkling water \| MITIN (61) | High Up sparkling water, Hello Kitty 50th Anniversary series, Strawberry Daifuku flavor. (88) | Hello Kitty 50th Anniversary | yes |
| `/products/sparkling-water/` preview | High Up sparkling water \| MITIN (31) | High Up sparkling water. Collect what interests you, then send one inquiry. (75) | High Up sparkling water | yes |
| `/products/sparkling-water/kuromi-goth/` preview | Kuromi Goth, High Up sparkling water \| MITIN (44) | High Up sparkling water, Kuromi Goth series, Grape Wagashi flavor, 330 ml. (74) | Kuromi Goth | yes |
| `/products/sparkling-water/line-city/` preview | Line City, High Up sparkling water \| MITIN (42) | High Up sparkling water, Line City series, Strawberry Daifuku flavor. (69) | Line City | yes |
| `/products/sparkling-water/line-friends/` preview | Line Friends, High Up sparkling water \| MITIN (45) | High Up sparkling water, Line Friends series, Original flavor. (62) | Line Friends | yes |
| `/products/sparkling-water/line-space/` preview | Line Space, High Up sparkling water \| MITIN (43) | High Up sparkling water, Line Space series, Grape Wagashi flavor. (65) | Line Space | yes |
| `/products/sparkling-water/marvel-5gs/` preview | Marvel 5GS, High Up sparkling water \| MITIN (43) | High Up sparkling water, Marvel 5GS series, Strawberry Lemonade flavor. (71) | Marvel 5GS | yes |
| `/products/sparkling-water/marvel-low-calories/` preview | Marvel Low Calories, High Up sparkling water \| MITIN (52) | High Up sparkling water, Marvel Low Calories series, Honey Lemon flavor. (72) | Marvel Low Calories | yes |
| `/products/sparkling-water/pochacco/` preview | Pochacco, High Up sparkling water \| MITIN (41) | High Up sparkling water, Pochacco series, Original flavor, 330 ml. (66) | Pochacco | yes |
| `/products/sparkling-water/pompompurin/` preview | Pompompurin, High Up sparkling water \| MITIN (44) | High Up sparkling water, Pompompurin series, Original flavor. (61) | Pompompurin | yes |
| `/products/sparkling-water/sanrio-cups/` preview | Sanrio Cups, High Up sparkling water \| MITIN (44) | High Up sparkling water, Sanrio Cups series, 330 ml. (52) | Sanrio Cups | yes |
| `/products/sparkling-water/sanrio-friends/` preview | Sanrio Friends, High Up sparkling water \| MITIN (47) | High Up sparkling water, Sanrio Friends series, Grape flavor. (61) | Sanrio Friends | yes |
| `/products/sparkling-water/snoopy-pastel/` preview | Snoopy Pastel, High Up sparkling water \| MITIN (46) | High Up sparkling water, Snoopy Pastel series, Grape Wagashi flavor. (68) | Snoopy Pastel | yes |
| `/products/sparkling-water/snoopy-tokyo-times/` preview | Snoopy Tokyo Times, High Up sparkling water \| MITIN (51) | High Up sparkling water, Snoopy Tokyo Times series, Honey Lemon flavor. (71) | Snoopy Tokyo Times | yes |
| `/products/sparkling-water/spongebob-moods/` preview | SpongeBob Moods, High Up sparkling water \| MITIN (48) | High Up sparkling water, SpongeBob Moods series, Original flavor. (65) | SpongeBob Moods | yes |
| `/products/sparkling-water/transformers-autobots/` preview | Transformers Autobots, High Up sparkling water \| MITIN (54) | High Up sparkling water, Transformers Autobots series, Original flavor. (71) | Transformers Autobots | yes |
| `/products/sparkling-water/transformers-bumblebee/` preview | Transformers Bumblebee, High Up sparkling water \| MITIN (55) | High Up sparkling water, Transformers Bumblebee series, Grape flavor. (69) | Transformers Bumblebee | yes |
| `/products/sparkling-water/transformers-ukiyoe/` preview | Transformers Ukiyoe, High Up sparkling water \| MITIN (52) | High Up sparkling water, Transformers Ukiyoe series, Lemon Warabi Mochi flavor. (79) | Transformers Ukiyoe | yes |
| `/products/sparkling-water/transformers/` preview | Transformers, High Up sparkling water \| MITIN (45) | High Up sparkling water, Transformers series, Original flavor, 330 ml. (70) | Transformers | yes |
| `/products/sparkling-water/yellow-sally/` preview | Yellow Sally, High Up sparkling water \| MITIN (45) | High Up sparkling water, Yellow Sally series, Lemon Warabi flavor. (66) | Yellow Sally | yes |
| `/styleguide/` preview | Style guide \| MITIN (19) | Colors, type, spacing, motion and walls used on the MITIN site. (63) | 4 of them | yes |
| `/wholesale/` both | Wholesale \| MITIN (17) | Two ways to order from MITIN: on Faire, or by sending an inquiry list by email. (79) | Wholesale | yes |

## Waits for the owner

- **The site's address.** It unlocks the sitemap, the official address on each page and the address in the company data.
- **Facts that would help, once you confirm them:**
  - The Home sentence (Q-B9): Home and About.
  - Where the company is, where the range comes from, and High Up distribution (lines T1 to T3): About.
  - Brands, products, flavors, sizes, case sizes and picture clearance: Products, the category pages and the series pages.
  - Anything on how stores order, such as a minimum order or where you ship, if you wish to state it: Wholesale. I know of no confirmed fact of this kind.
- **The logo's clearance** (icon) and one cleared picture (sharing card).
- **Where `/bts-coffee` should finally lead.**

## Not checked, and why

- No search engine has seen the site and nothing is deployed. Ranking, how results look and what buyers really search for are unknown.
- No real host: redirects, the 404 answer, headers, and how addresses without a slash or with `index.html` behave.
- No build, test run or browser (not allowed for this review). So nothing a script changes after loading was seen.
- The checklist's tests and its trial build with a made-up address were not run.
- The old site was not visited, so the list of old addresses may be incomplete.
- No online checker was used for the data or the sharing cards.

## About the checklist

- Steps 4 and 5 need tests and builds. It gives no way to review by reading files only.
- It does not ask for an icon, sharing cards, or different descriptions on different pages.
- It does not ask whether what search engines are told is also readable on the page (finding 4), or confirmed (finding 1).
- It says an unbuilt old address leads to the catalog, but not that it stays "permanent" (finding 2).
