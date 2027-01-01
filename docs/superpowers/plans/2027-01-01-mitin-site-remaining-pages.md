# MITIN site: the remaining pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the pages the site still lacks (the three category pages, Brands, About, Wholesale, Contact, Privacy, Not found), the way to send an inquiry by email, and what a web host and a search engine need, in the approved "Full Color" look.

**Architecture:** The site stays a static Astro build with one global visual state, the room. New pages reuse the catalog parts and the wall; three of them open on a shared `OpeningWall`. Company statements that wait for the owner become records with a status, like products, so the public build can never show one that is not confirmed. Sending an inquiry is one pure module that writes the email text, and one form part that opens the visitor's email app or copies the text. Redirects, headers and the sitemap are written after the public build from the pages that exist.

**Tech Stack:** Astro 7.5.5 static with its client router, plain CSS, TypeScript, three 0.187.0 and GSAP 3.15.1 (both unchanged), `node --test`, `@playwright/test`, axe. No new dependency.

**Spec:** `docs/superpowers/specs/2026-12-31-mitin-site-design.md`: sections 4.4 (pages), 4.5 (navigation), 4.7 (inquiry and contact), 4.9 (truth rules), 4.10 (targets), 4.11 (missing content) and 6. Visual reference for the look: `design/concepts/round-3/full-color/`, Bright strength. Where the mock-up and the spec differ, the spec wins. The mock-up's wording is not a source: every sentence on the site is written in this plan or comes from a record.

## Global Constraints

- Work in `site/`. Run everything from `site/`. `npm test` is green at the end of every task.
- No new dependency.
- Colors are exactly those of spec 4.2: White `#FFFFFF`, Ink `#14130F`, Graphite `#5B584F`, Line `#E4E1D8`, MITIN Green `#075543`, and the ten walls of `src/lib/palette.ts`. Text on a wall is Ink, lettering on a wall is its `--deep`, Graphite and Line only on White.
- Every main button is Ink with white text and square corners. The focus ring is Ink, White on the green footer and on Ink, at least 2 px.
- Body text at least 16 px, small print at least 15 px. Buttons and links at least 44 px tall and wide.
- The tagline is exactly `MEETING HAPPINESS!`. Inquiries: `customerservice@mitinusa.com` (`EMAIL` in `src/lib/nav.ts`). Faire: `https://mitin.faire.com` (`FAIRE`). The email address is always on the page as plain text too.
- Truth rules of spec 4.9: no fact, word or claim beyond this plan and the records; `hold` records and texts appear only in the preview build with a "to confirm" tag; the public build shows only what is `confirmed`, and a fact that is not known is left out. No prices, no cart, no stock.
- Honesty rules of spec 4.7: the site never says "sent". It says that a button opens the visitor's own email app, and that nothing is sent from the page. Nothing a visitor types leaves the browser except through their own email app.
- A page, a menu entry and a link exist only when there is something to show (spec 4.11). No link leads to a page the build left out.
- Every page works with scripts off for reading and navigation, with reduced motion, and by keyboard. With scripts off no control is shown that would do nothing. No sideways scrolling from 320 px.
- No scroll scene, no 3D and no video on the new pages. Nothing fades or slides in while a page scrolls.
- Behaviour of what exists is unchanged unless a task says so.
- Portable preview (`PORTABLE=1`): every address relative, every link naming a real file, no file or folder name starting with `_`.
- Commit by path only (never `git add -A` or `git add .`). Pictures, `dist/`, `shots/` and test output are git-ignored and stay so. No personal email address and no name of an AI model or tool in any file.

## Review Focus

1. A long inquiry list: the email link would be too long for some email apps. The page must still get the whole text to the visitor. Pinned in Task 5.
2. An empty inquiry list on Wholesale, and a list whose every item has been removed while the page is open: the page says so and still lets the visitor write. Pinned in Task 5.
3. A public build with little confirmed: no About text, fewer than two brands, one category. The pages and menu entries that have nothing are left out, and nothing links to them. Pinned in Tasks 2, 3, 4 and 6 on the small trial build (see Task 2) and on the public build.
4. A name, business or message with characters that mean something in an address or in markup (`&`, `?`, `#`, `%`, `<`, a line break, an emoji): the email text carries them unchanged. Pinned in Task 5.
5. The copy button where the browser refuses the clipboard, and both buttons with scripts off: the visitor is told, and the text or the address is there to copy by hand. Pinned in Task 5.

## Decisions taken in this plan

The spec leaves these open, or this plan departs from it on purpose. They are the director's calls and go to the owner with the plan. A reviewer treats them as decided.

1. **Weight is counted as a host sends it** (Task 1), with the same six limits. The spec says "total weight" and not how it is counted.
2. **The catalog tabs become links** to the category pages (Task 4). The filter inside the Products page goes, because two ways to do one thing would have to be kept in step.
3. **"Start an inquiry" leads to Wholesale** (Tasks 3 and 5). The count in the top bar still opens the list.
4. **No email field in the form while it sends by email** (Task 5). Spec 4.7 lists name, business name, email and message; the visitor's own email app supplies their address, so asking for it would collect something the site has no use for. The field comes with the direct form (way 2). The trap field and the time check of 4.7 also belong to way 2: nothing is submitted to the site now.
5. **Company statements are records with a status** (Task 3). About and Privacy are built only when they have a text the build may show. Seven draft texts are written in Task 3, all on hold. The one sentence Home has shown since the first preview is not among them: it stays wording of the design, one constant that Home and About share, and like every headline it waits for the owner's approval before launch (spec 4.9, point 7).
6. **What stands on an opening wall** (Tasks 3, 5, 6): Wholesale the carton, About the first can of the first hero series, Contact the first can of the second. The product stands beside or below the lettering and never overlaps it.
7. **Brands** is a White page with one wall for each brand (Task 6).
8. **Every new page has the catalog's weight limits** (2.5 MB on a desktop, 1.5 MB on a phone). The spec names limits for the catalog and for Home only.
9. **`/bts-coffee` goes to the catalog for now**, as a temporary redirect (Task 7). The site map note leaves it open.
10. **No `Strict-Transport-Security` header yet, and styles may be inline** in the Content-Security-Policy (Task 7). The room color is a style attribute on every page.
11. **The site's own address is not written anywhere** until the owner has settled it (`SITE_URL`, Task 7). Without it there is no sitemap and no canonical link.
12. **Structured data for products** is written for the High Up series, which have pages. KitKat and ramen products have no page of their own (spec 4.4).

---

### Task 1: Page weight as a host sends it, and sharper pictures on phones

The weight check counts every file at its full size, but a web host sends text files compressed. Counting what a visitor really downloads frees room on phones, which goes to sharper pictures in lists.

**Files:**
- Modify: `site/tools/serve-preview.mjs`, `site/tools/local-server.mjs`, `site/tools/page-weight.mjs`, `site/tools/weight-limits.mjs`, `site/src/lib/picture-files.ts`, `site/src/components/SeriesCard.astro`, `ProductCard.astro`, `CollectionSection.astro`, `site/README.md`, `docs/superpowers/specs/2026-12-31-mitin-site-design.md` (one sentence)
- Test: `site/tests/unit/serve-preview.test.ts`, `weight-limits.test.ts`, `site/tests/e2e/products.spec.ts`, `home.spec.ts`

**Interfaces:**
- Produces: `serve(folder, prefix = '/', { compress = false } = {})` in `tools/local-server.mjs`. With `compress`, the server answers a request that accepts gzip with a gzip body for `.html`, `.css`, `.js`, `.mjs`, `.json`, `.svg`, `.xml` and `.txt`, and sends every other file as it is. `page-weight.mjs` turns it on. The browser tests keep it off.
- Produces: `onPhone(width: number): string` keeps its name and place. New meaning below.

- [ ] **Step 1: Write the failing tests.** In `serve-preview.test.ts`: with `compress`, a `.css` file of 20,000 repeated bytes arrives with `content-encoding: gzip` and fewer than 2,000 bytes on the wire, a `.webp` file arrives with no `content-encoding` and its own length, and a request without `accept-encoding` gets the plain file. Without `compress`, nothing is encoded. In `products.spec.ts` and `home.spec.ts`, on a 390 x 844 phone at 2 and at 3 dots to a pixel, after `scrollThrough`: every list picture on Products comes from a file with at least 1.5 dots for each CSS pixel it is painted at (the painted size, not the box, where a picture is fitted inside its box), and every picture in Home's row of series from one with at least 2. In a 600 x 800 window at 1 dot to a pixel, every list picture on both pages has at least 0.95.
- [ ] **Step 2: Run them and see them fail** (`node --test tests/unit/serve-preview.test.ts`; `npx playwright test -c shots/fast.config.ts products.spec.ts --project desktop -g "dots"`).
- [ ] **Step 3: Compress in the server and count it.** `page-weight.mjs` starts the server with `compress: true`; its opening comment and `README.md` say that weight is counted as a host sends it, with gzip, and that hosts often compress harder. The six limits in `weight-limits.mjs` keep their numbers.
- [ ] **Step 4: Re-tune the phone pictures.** `onPhone(width)` now serves phones only: its fixed-pixel clauses apply where `(max-width:639px) and (min-resolution:1.5dppx)`, and a narrow window that is not a phone falls through to a `vw` size. Then spend the freed room, in this order, adding widths to a `widths` list where needed and keeping the quality settings: first Home's row of series (at least 2 dots to a CSS pixel on a phone), then on Products the list whose pictures have the fewest dots to a pixel, one step at a time, until every list there has at least 1.5.
- [ ] **Step 5: Measure after each step.** `npm run build:preview && npm run check:weight`. Every phone measurement must stay at least 60,000 bytes under its limit. If 1.5 cannot be reached on Products within that, keep the largest sizes that fit, set the test's number to the lowest value measured (cut to one decimal), and state both in the report. Never raise a limit.
- [ ] **Step 6: Amend the spec.** In 4.10, under the speed table, add: "Weight is counted as a web host sends it: text files compressed with gzip, pictures and fonts as they are."
- [ ] **Step 7: Run `npm test`. Commit.**

### Task 2: Tidy what the new pages build on

**Files:**
- Create: `site/src/styles/wall.css`
- Modify: `site/src/styles/home.css`, `stage.css`, `room.css`, `site/src/components/HeroRoom.astro`, `Room.astro`, `CollectionSection.astro`, `CanStage.astro`, `site/src/pages/products/sparkling-water/[series].astro`, `site/src/pages/index.astro`, `site/src/lib/catalog.ts`, `site/tools/check-rooms.mjs`, `site/README.md`, `site/tests/e2e/can-stage.spec.ts`, `matrix.spec.ts`
- Test: `site/tests/unit/catalog.test.ts`, `check-records.test.ts`, `site/tests/fixture/confirmed.test.ts`, `site/tests/e2e/home.spec.ts`

**Interfaces:**
- Produces: `src/styles/wall.css`, the one place for what every wall page shares: the wall lettering (today `home.css`, near line 119), the first-screen rules (`stage.css`, lines 96 to 141) and `.can-box` and `.facts` (`room.css`, lines 50 to 59). Moved, not rewritten. `HeroRoom.astro` and `Room.astro` import it.
- Produces in `src/lib/catalog.ts`:

```ts
/** The heading above all designs of a series. */
export function designsHeading(designs: number | undefined): string;
// undefined -> "All designs"; 1 -> "The design"; 2, 3, 4 -> "All two designs", "All three designs", "All four designs"
```

- [ ] **Step 1: Write the failing tests.**
  - `catalog.test.ts`: the three cases of `designsHeading` above.
  - `check-records.test.ts`: (a) with three series confirmed of which the first and the last share a wall and none has a page in the public build, `check-rooms` reports no "the last and the first" fault for the public build; with pages it still does. (b) Two hero series in a row with the same wall are reported as `"<a> and <b>: neighbours on the same wall, <family>, in the series switcher on Home of the <public|preview> build"`.
  - `confirmed.test.ts`: the trial build itself (`tools/make-fixture.mjs`) stays as it is. The second, small build that the test "with one series to show Home has its hero and no switcher" already makes becomes the **small trial build**, used by later tasks too: besides Bunny Konbini it also puts KitKat Cookies & Cream and Paldo Kokomen on hold, so that one series page, one category and one brand are left. It is built once for the file, not once for a test. Assert on it: Home has its hero and no switcher; Home has no collection section at all (no "The collection" heading, no "High Up" heading without tiles); Home has no Brands section, because that section needs two brands, as before; Products has the one group "High Up" and no tab for KitKat Japan or Ramen.
  - `confirmed.test.ts`, on the public build with the real records (`dist/site`, which the test builds with `npm run build` if the gate lets it, as its test "nothing in it waits for the owner" already runs the gate): with nothing confirmed, Home has no collection section.
- [ ] **Step 2: Run them and see them fail.**
- [ ] **Step 3: Move the shared wall rules into `wall.css`.** No rule changes its values. The browser tests that measure the first screen, the lettering and the facts stay green without edits.
- [ ] **Step 4: The rest.**
  - The brand name "High Up" is read from the record (`series.brand`) wherever a page or a label prints it; it stays typed only in comments.
  - `designsHeading` replaces the heading text on the series page.
  - `check-rooms.mjs`: the last-and-first rule looks only at series that have a page in that build; the hero switcher's series, in their order, are one more list of neighbours.
  - `CollectionSection.astro`: the High Up block (heading, row and link) is left out when the row is empty, and `index.astro` leaves the whole section out when it would hold neither that row nor a wall.
  - The two tests that write the sideways-scroll expression inline use `sideways` from `tests/e2e/pages.ts`.
  - `README.md`: the sentence that lists "the small scripts of the can stage" among files no public page loads is corrected (the public Home loads the can stage), and the list of checked neighbours gains the switcher.
- [ ] **Step 5: Run `npm test`. Commit.**

### Task 3: Texts with a status, the menu, and the opening wall

**Files:**
- Create: `site/src/content/texts/about-01.json` to `about-03.json`, `privacy-01.json` to `privacy-04.json`, `site/src/lib/texts.ts`, `site/src/lib/site-pages.ts`, `site/src/components/OpeningWall.astro`, `site/src/components/PageTexts.astro`, `site/tests/unit/texts.test.ts`, `site/tests/unit/site-pages.test.ts`
- Modify: `site/src/content.config.ts`, `site/src/lib/nav.ts`, `site/src/components/TopBar.astro`, `PhoneMenu.astro`, `Footer.astro`, `InquiryDrawer.astro`, `WholesaleInvite.astro`, `HeroRoom.astro`, `site/src/styles/wall.css`, `shell.css`, `drawer.css`, `site/tools/records.mjs`, `check-content.mjs`, `check-public.mjs`, `make-fixture.mjs`, `site/src/pages/[previewOnly].astro`
- Test: the two new unit tests, `site/tests/unit/check-public.test.ts`, `site/tests/e2e/shell.spec.ts`, `inquiry.spec.ts`, `site/tests/fixture/confirmed.test.ts`

**Interfaces:**
- Produces: a `texts` collection. One record: `{ id: string, page: 'about' | 'privacy', order: int, heading?: string, body: string, status: 'confirmed' | 'hold', source: string }`, strict, as the other records.
- Produces:

```ts
// site/src/lib/texts.ts
export interface Text { id: string; page: 'about' | 'privacy'; order: number; heading?: string; body: string; status: Status; source: string }
/** The texts of one page that this build may show, in order. */
export function pageTexts(all: Text[], page: Text['page'], mode: BuildMode): Text[];

// site/src/lib/site-pages.ts
export type PageId = 'products' | 'sparkling-water' | 'kitkat' | 'ramen' | 'brands' | 'about' | 'wholesale' | 'contact' | 'privacy';
export interface Content { series: Series[]; products: Product[]; brands: Brand[]; texts: Text[] }
/** The brands this build shows: visible, and named by at least one record it shows. In the brand records' order. */
export function shownBrands(content: Content, mode: BuildMode): Brand[];
/** The page files that exist so far. Each later task adds its ids here. */
export const EXISTING: readonly PageId[];
/** The pages this build has, among `existing`. Products, Wholesale and Contact always. A category page when the category has content.
 *  Brands with two or more of `shownBrands`. About and Privacy with at least one text to show. */
export function pagesBuilt(content: Content, mode: BuildMode, existing: readonly PageId[] = EXISTING): Set<PageId>;
export const ADDRESS: Record<PageId, string>;
// products '/products/', sparkling-water '/products/sparkling-water/', kitkat '/products/kitkat/', ramen '/products/ramen/',
// brands '/brands/', about '/about/', wholesale '/wholesale/', contact '/contact/', privacy '/privacy/'

// site/src/lib/nav.ts
/** The top bar and the phone menu: Products, Brands, About, Wholesale, each only when built. */
export function navItems(built: ReadonlySet<PageId>): NavItem[];
/** The footer: the same, then Contact and Privacy. */
export function footItems(built: ReadonlySet<PageId>): NavItem[];
```

- Produces: `OpeningWall.astro` with props `{ title: string; room: string; cut?: Cut; carton?: Picture }`. A wall of that color under the top bar, at least 420 px and at most 62% of the window's height. The title is the page's `h1`, set as wall lettering in `--deep`. The product (a single can cut by `CutCan`, or the carton) fills at least 70% of the wall's height and stands on its shadow. From 960 px the lettering is at the left and the product at the right; below, the lettering is above the product. The product never overlaps the lettering. Without a picture the lettering stands alone. Also in `site-pages.ts`: `export const BARE_WALLS = { about: wallByFamily('green').room, contact: wallByFamily('sky').room }`, the walls of About and Contact when the build has no series to show there.
- Produces: `PageTexts.astro` with props `{ texts: Text[] }`: each text as its optional `h2` and a paragraph on White, measure at most 68 characters, a "to confirm" tag after a `hold` text in the preview.
- After this task `EXISTING` is `['products']`. The unit tests pass the whole list of ids as `existing`, so that they test every rule from now on.
- Wholesale, About and Contact hand their wall to `Base` as its `room` (with the wall's `deep` as `lettering`), so that the top bar stands on the wall and the color moves between pages as on a series page. Everything below the opening wall is on White.

**The seven texts.** All `status: "hold"`. Home's sentence ("MITIN imports snacks and drinks and supplies stores across the United States and Canada.") is not a record: it is the constant `SENTENCE`, exported from `src/lib/nav.ts` beside `EMAIL` and `FAIRE`, and Home takes it from there.

| id | heading | body | source |
|---|---|---|---|
| about-01 | | The company is based in Portland, Oregon. | MITIN's About page at www.mitinusa.com, read on 30 December 2026 |
| about-02 | | Its range comes from Taiwan, Japan, South Korea, Thailand and other countries. | the same |
| about-03 | | MITIN distributes High Up sparkling water in the United States. | MITIN's About page and the label of the High Up can |
| privacy-01 | What this site keeps | This site sets no cookies and has no analytics, advertising or social media scripts. | How this site is built |
| privacy-02 | | Your inquiry list and your choice of catalog view are kept in your own browser, on your device. They are not sent to MITIN or to anyone else. Removing the items empties the list, and clearing this site's data in your browser removes both. | How this site is built |
| privacy-03 | When you write to us | An inquiry or a message is sent by your own email app, through your own email provider, to customerservice@mitinusa.com. This site does not send it and does not see it. | How this site is built |
| privacy-04 | Questions | For any question about this notice, write to customerservice@mitinusa.com. | The owner's answer on inquiries, 31 December 2026 |

A paragraph that names the hosting company, and the company's legal name, are added as records when the owner has settled them (spec section 7, open points 5 and 6). They are not written now.

- [ ] **Step 1: Write the failing tests.**
  - `texts.test.ts`: `pageTexts` returns only `confirmed` texts for `'public'`, all for `'preview'`, sorted by `order`, and only those of the page asked for.
  - `site-pages.test.ts`, each with every id passed as `existing`: with nothing confirmed, `pagesBuilt(content, 'public', all)` is exactly `products`, `wholesale`, `contact`; with one About text confirmed it gains `about`; with two brands confirmed of which one has no confirmed record it has no `brands`, with two that each have one it has; with one ramen product confirmed it gains `ramen` and not `kitkat`; with the default `existing` it never holds an id that is not in `EXISTING`; `navItems` and `footItems` keep the order Products, Brands, About, Wholesale (, Contact, Privacy) and leave out what is not built.
  - `check-public.test.ts`: a public build whose page contains the body of a `hold` text is refused, naming the text's id; the heading of a `hold` text alone is not refused.
  - `shell.spec.ts`: "Start an inquiry" in the top bar and in the phone menu is a link to Wholesale once that page exists (until Task 5 it still opens the list); the footer's links are those of `footItems`; every menu entry leads to a file that exists.
  - `inquiry.spec.ts`: with items on the list, the drawer shows a link "Send this list" to `/wholesale/#send` once Wholesale exists, and never without items.
- [ ] **Step 2: Run them and see them fail.**
- [ ] **Step 3: Add the collection, the seven records and `texts.ts`.** `tools/records.mjs` and `check-content.mjs` read and check texts as they do the other records; `make-fixture.mjs` confirms `texts/about-01.json` only, and the small trial build keeps it confirmed.
- [ ] **Step 4: `site-pages.ts` and the menu.** `TopBar.astro`, `PhoneMenu.astro` and `Footer.astro` take their links from `navItems` and `footItems`.
- [ ] **Step 5: `OpeningWall.astro` and `PageTexts.astro`,** with one sample of each on the style guide page.
- [ ] **Step 6: The links that Task 5 will switch on.** `TopBar.astro`, `PhoneMenu.astro`, `HeroRoom.astro` and `WholesaleInvite.astro` render "Start an inquiry" as a link to `ADDRESS.wholesale` when `wholesale` is built and as today's button otherwise; `InquiryDrawer.astro` gains "Send this list" under the same condition.
- [ ] **Step 7: `check-public.mjs`** also looks for the body of every `hold` text. Not for the headings: they are everyday words, and no page that shows them is built without its text.
- [ ] **Step 8: Run `npm test`. Commit.**

### Task 4: The category pages

**Files:**
- Create: `site/src/components/CatalogPage.astro`, `site/src/pages/products/sparkling-water/index.astro`, `site/src/pages/products/kitkat.astro`, `site/src/pages/products/ramen.astro`
- Modify: `site/src/pages/products/index.astro`, `site/src/components/CatalogTabs.astro`, `CollectionSection.astro`, `site/src/scripts/catalog-ui.ts`, `site/src/styles/catalog.css`, `site/src/lib/catalog.ts`, `site/src/lib/site-pages.ts` (`EXISTING`), `site/tools/check-rooms.mjs`, `site/tools/weight-limits.mjs`, `site/tests/e2e/pages.ts`, `site/README.md`
- Test: `site/tests/unit/catalog.test.ts`, `check-records.test.ts`, `site/tests/e2e/products.spec.ts`, `page-change.spec.ts`, `site/tests/fixture/confirmed.test.ts`

**Interfaces:**
- Produces in `src/lib/catalog.ts`:

```ts
export interface Group { id: string; title: string; items: (Series | Product)[] }
/** One catalog page as groups, in the records' order. 'all': one group per category with content (ids 'high-up', 'kitkat', 'ramen').
 *  'high-up': one group per character family. 'kitkat': one group. 'ramen': one group per brand. */
export function catalogGroups(series: Series[], products: Product[], page: 'all' | 'high-up' | 'kitkat' | 'ramen', mode: BuildMode): Group[];
```

  Also `export function groupId(name: string): string`: the name in lower case, every run of other characters than letters and digits as one hyphen ("Line Friends" gives `line-friends`, "OTOKI" gives `otoki`). A family group's id is `groupId` of the family; its title is the family as the record writes it, and "Other series" for the family `Other`. A brand group's id is `groupId` of the brand as the product records write it, and its title is that brand.
- Produces: `CatalogPage.astro` with props `{ page: 'all' | 'high-up' | 'kitkat' | 'ramen' }`: the whole of today's Products page (heading, introduction, tabs, both views, the count), for that page's groups.

**Words.**

| Page | Title | `h1` | Introduction |
|---|---|---|---|
| `/products/` | The catalog \| MITIN | The catalog | as today |
| `/products/sparkling-water/` | High Up sparkling water \| MITIN | High Up sparkling water | High Up sparkling water. Collect what interests you, then send one inquiry. |
| `/products/kitkat/` | KitKat Japan \| MITIN | KitKat Japan | KitKat Japan. Collect what interests you, then send one inquiry. |
| `/products/ramen/` | Ramen \| MITIN | Ramen | Ramen. Collect what interests you, then send one inquiry. |

- [ ] **Step 1: Write the failing tests.**
  - `catalog.test.ts`: `catalogGroups` for `'high-up'` gives the families in order (Sanrio, Peanuts, SpongeBob, Marvel, Transformers, Line Friends, Other series) with 8, 2, 2, 3, 4, 4 and 1 series in the preview; for `'ramen'` the groups OTOKI, Paldo, Nongshim with 3, 4 and 1; for `'all'` today's three groups; a category or group with nothing to show is left out.
  - `check-records.test.ts`: two neighbours with one wall inside a family group, or inside a brand group, are reported with the place "in the group <title> of <page>".
  - `products.spec.ts`: the tabs are links (All, High Up, KitKat Japan, Ramen) with `aria-current="page"` on the current one; each category page shows exactly its records in both views, its count, and its group headings as `h2`; "Explore" and "Buyer list" work on each and the choice carries from page to page; an old address with a hash, `/products/#kitkat`, still scrolls to that group; with scripts off the tabs still lead to the pages.
  - `confirmed.test.ts`: the trial build has all three category pages. The small trial build has `/products/sparkling-water/` and neither `/products/kitkat/` nor `/products/ramen/`, no tab for either and no link to either anywhere.
- [ ] **Step 2: Run them and see them fail.**
- [ ] **Step 3: `catalogGroups` and `CatalogPage.astro`;** the four pages are one line each. The in-page filter in `catalog-ui.ts` goes; the choice of view stays.
- [ ] **Step 4: Links.** On Home, the collection's High Up link and the two category walls lead to the category pages. `check-rooms.mjs` checks the groups of the category pages as lists of neighbours.
- [ ] **Step 5: Gates.** Add the three pages to `PAGES` in `tests/e2e/pages.ts`, which puts them through the matrix, accessibility, page-change and scripts-off tests. Add to `weight-limits.mjs`, for each of the three, the catalog limits: 2,500,000 on a desktop and 1,500,000 on a phone. Add the three ids to `EXISTING`.
- [ ] **Step 6: Run `npm test`. Commit.**

### Task 5: Sending an inquiry by email, Wholesale and Contact

**Files:**
- Create: `site/src/lib/inquiry-mail.ts`, `site/src/components/SendByEmail.astro`, `site/src/scripts/send-by-email.ts`, `site/src/pages/wholesale.astro`, `site/src/pages/contact.astro`, `site/src/styles/form.css`, `site/tests/unit/inquiry-mail.test.ts`, `site/tests/e2e/send.spec.ts`
- Modify: `site/src/scripts/inquiry-ui.ts`, `site/src/components/InquiryDrawer.astro`, `site/src/lib/site-pages.ts` (`EXISTING`), `site/tools/weight-limits.mjs`, `site/tests/e2e/pages.ts`, `site/src/pages/[previewOnly].astro`, `site/README.md`
- Test: the two new test files, `site/tests/e2e/inquiry.spec.ts`, `shell.spec.ts`

**Interfaces:**
- Produces:

```ts
// site/src/lib/inquiry-mail.ts
export interface Line { name: string; kind: string }
export interface Parts { lines: Line[]; name?: string; business?: string; message?: string }
export const SUBJECT = { inquiry: 'Wholesale inquiry', message: 'Message to MITIN' };
/** The text of the email. Parts that are empty or only spaces are left out, and so is their blank line. */
export function mailBody(parts: Parts): string;
/** The longest address handed to an email app. Longer ones are cut off by some. */
export const LONGEST = 1900;
export const PASTE_HERE = 'Please paste the copied text here.';
/** The mailto address. `whole` is false when the text did not fit; then the body is PASTE_HERE. */
export function mailto(subject: string, body: string): { href: string; whole: boolean };
```

  `mailBody({ lines: [{ name: 'Hangyodon', kind: 'Sparkling water series' }, { name: 'Paldo Kokomen', kind: 'Ramen' }], name: 'Ada Lee', business: 'Corner Market', message: 'Please send your case prices.' })` is exactly:

```text
Inquiry list (2):
- Hangyodon, Sparkling water series
- Paldo Kokomen, Ramen

Name: Ada Lee
Business: Corner Market

Please send your case prices.
```

  `mailto` encodes with `encodeURIComponent`, writes line breaks as `%0D%0A`, and gives `mailto:customerservice@mitinusa.com?subject=…&body=…`.
- Produces: `SendByEmail.astro` with props `{ use: 'inquiry' | 'message' }`: the form below. Its script reads the list through `listed(): ListItem[]`, a new export of `inquiry-ui.ts` (the items on the list, in order), and hears the `mitin:list` event that `inquiry-ui.ts` now sends on `document` after every change. `inquiry-ui.ts` also draws the list on the Wholesale page (a `[data-page-list]` element) with the same lines and "Remove" as in the drawer.
- Consumes: `OpeningWall` (Task 3), `invitation()` from `lib/home-walls.ts`, `heroSeries()` and `oneCan()`.

**The form.** Three fields, none required: "Your name" (`autocomplete="name"`), "Business name" (`autocomplete="organization"`), "Message" (a text area). No email field: the visitor's own app supplies their address. Then the note "This opens your own email app with everything filled in. Nothing is sent from this page.", the Ink link "Open in my email app" and the plain button "Copy the text". The link's address is the `mailto` address, kept up to date by the script as the visitor types and as the list changes. One status line (`role="status"`):

| When | It says |
|---|---|
| The text was copied | Copied. Paste it into an email to customerservice@mitinusa.com. |
| The browser refused to copy | This browser did not allow copying. The text is shown below, so you can copy it yourself. (The text appears in a read-only box, selected.) |
| The text is too long for a link (`whole` is false) and there is a list | Your list is too long for some email apps to take over. The text was copied: paste it into the email that opens. (If copying was refused as well: the line above, and the email app is not opened.) |
| The text is too long for a link and there is no list (Contact, or Wholesale with nothing collected) | Your message is too long for some email apps to take over. The text was copied: paste it into the email that opens. (If copying was refused as well: as above.) |

With scripts off the form is not there, and neither is the section "Your inquiry list", because the list lives in the browser and needs scripts. In the form's place: "To send your inquiry, write to customerservice@mitinusa.com and name the series and products that interest you." on Wholesale, and "Write to customerservice@mitinusa.com." on Contact. What a visitor types is kept nowhere: not in storage, not in the address.

**Wholesale** (`/wholesale/`, title "Wholesale | MITIN", description "Two ways to order from MITIN: on Faire, or by sending an inquiry list by email."):
1. `OpeningWall`, title "Wholesale", with the wall and the carton of `invitation()`.
2. `h2` "Two ways to order". `h3` "On Faire", "MITIN's wholesale page on Faire.", the link "MITIN on Faire". `h3` "By inquiry", "Collect what interests you in the catalog, then send the list by email."
3. `h2` "Your inquiry list": the list as in the drawer, with "Remove". Empty: "Nothing collected yet." and the link "Browse the catalog".
4. `h2` "Send your inquiry", `id="send"`: `SendByEmail use="inquiry"`.
5. `WriteToUs`.

**Contact** (`/contact/`, title "Contact | MITIN", description "Write to MITIN at customerservice@mitinusa.com."):
1. `OpeningWall`, title "Contact", with the wall and the first can of the second hero series (of the first when there is only one; on `BARE_WALLS.contact` with the lettering alone when there is none).
2. `WriteToUs`.
3. `h2` "Send a message": `SendByEmail use="message"`.
4. `h2` "Wholesale ordering": the link "MITIN on Faire", and "To send an inquiry list, go to Wholesale." with a link.

- [ ] **Step 1: Write the failing unit tests** in `inquiry-mail.test.ts`: the exact body above; no list gives no "Inquiry list" block; a part of only spaces is left out; a list of one says "Inquiry list (1):"; `mailto` of a short text is `whole` and, decoded again, gives back subject and body unchanged for a message holding `&`, `?`, `#`, `%`, `<`, a line break and an emoji; a body that makes the address longer than 1,900 characters gives `whole: false`, the `PASTE_HERE` body and an address of at most 1,900.
- [ ] **Step 2: Write the failing browser tests** in `send.spec.ts`. On Wholesale with two items listed: the list shows both; removing one updates the list, the count in the top bar and the next email text; the address of "Open in my email app" decodes to the expected subject and body, and again after a field is typed into; "Copy the text" puts the same text on the clipboard and shows the copied line; with the clipboard refused the read-only box holds the text; with all 42 preview records listed the long-list line shows and the clipboard holds the whole text; after both are removed, and with a list that was empty from the start, the page says "Nothing collected yet." and the email address carries the name and message alone; the page's list and the drawer stay in step; no request leaves the page when either button is pressed; nothing typed is in `localStorage`, `sessionStorage` or the address afterwards. On Contact: the subject is "Message to MITIN" and no list is in the text. With scripts off on both: no form, the sentence with the address, and the address as plain text.
- [ ] **Step 3: Run both and see them fail.**
- [ ] **Step 4: Build `inquiry-mail.ts`, then `SendByEmail.astro` with its script, then the two pages.** Add `wholesale` and `contact` to `EXISTING`, which switches on the links of Task 3.
- [ ] **Step 5: Gates.** Both pages into `PAGES`; the catalog weight limits for both; a sample of the form on the style guide page.
- [ ] **Step 6: Run `npm test`. Commit.**

### Task 6: Brands, About, Privacy and Not found

**Files:**
- Create: `site/src/pages/brands.astro`, `about.astro`, `privacy.astro`, `404.astro`, `site/src/lib/brands.ts`, `site/src/components/BrandWall.astro`, `site/src/styles/pages.css`, `site/tests/unit/brands.test.ts`, `site/tests/e2e/text-pages.spec.ts`
- Modify: `site/src/lib/site-pages.ts` (`EXISTING`), `site/src/components/BrandsSection.astro`, `site/src/pages/index.astro`, `site/src/pages/[previewOnly].astro`, `site/tools/weight-limits.mjs`, `site/tests/e2e/pages.ts`, `site/README.md`
- Test: the two new test files, `site/tests/fixture/confirmed.test.ts`

**Interfaces:**
- Produces:

```ts
// site/src/lib/brands.ts
export interface BrandEntry { brand: Brand; records: (Series | Product)[]; room: string; href: string }
/** One entry for each of `shownBrands` (Task 3), in the order High Up, KitKat Japan, then ramen brands as the catalog lists them.
 *  `room`: the wall of the brand's first record whose wall is not the brand before's; when every record of the brand has that wall, its partner (`partnerOf` in lib/palette.ts), so that two walls in a row always differ.
 *  `href`: its category page, for a ramen brand with "#" and `groupId` of its name (Task 4). */
export function brandEntries(brands: Brand[], series: Series[], products: Product[], mode: BuildMode): BrandEntry[];
```

- Produces: `BrandWall.astro` with props `{ entry: BrandEntry }`: a full-width wall in `room` with a floor band; the brand's name as lettering in `--deep`; the pictures of its first record with a picture, as that record's tile shows them (`tileCans` for a series, the pack picture for a product), filling at least 62% of the wall's height; below on the wall, in Ink, the count ("24 series", "4 products", "1 product") and a link "See <brand name>". In the preview the wall has the "to confirm" tag when the brand is on hold, or when a record it counts or shows is. A brand with no picture to show has its name, count and link alone.

**Brands** (`/brands/`, title "Brands | MITIN", description "Brands in MITIN's range: " and the names, as a list with "and"): a White page, `h1` "Brands", then one `BrandWall` per entry. Built with two or more brands to show (Task 3).

**About** (`/about/`, title "About | MITIN", description: `SENTENCE`): `OpeningWall`, title "About MITIN", with the wall and the first can of the first hero series (on `BARE_WALLS.about` with the lettering alone when there is none); `SENTENCE` as the page's lead paragraph, set larger than the texts and without a tag, as on Home; `PageTexts` with the About texts; when the Brands page is not built and at least one brand may be shown, `BrandsSection`; the tagline `MEETING HAPPINESS!` set large in Ink on White (a paragraph, not a heading); `WriteToUs`. Built with at least one About text to show.

**Privacy** (`/privacy/`, title "Privacy | MITIN", description "What this site keeps, and what it does not."): a White page, `h1` "Privacy", `PageTexts`. Built with at least one privacy text to show.

**Not found** (`404.astro`, title "Page not found | MITIN"): a White page, `h1` "This page is not here", "The address may be old or mistyped.", the links "Home" and "The catalog", and `WriteToUs`. In the preview a link "Not found page" on the style guide leads to it.

- [ ] **Step 1: Write the failing tests.**
  - `brands.test.ts`: in the preview the entries are High Up (24 series), KitKat Japan (10 products), OTOKI (3), Paldo (4), Nongshim (1), with the `href`s `/products/sparkling-water/`, `/products/kitkat/`, `/products/ramen/#otoki`, `#paldo`, `#nongshim`; no two entries in a row share a `room`; a brand with no record to show is left out; in `'public'` with nothing confirmed the list is empty.
  - `text-pages.spec.ts` on the preview: each of the four pages has its `h1` and title; About shows its lead sentence and three texts, each of the three with "to confirm", and the tagline; Privacy shows four; Brands shows five walls, each product at least 62% of its wall's height, and each link leads to a group that exists; on every opening wall the product does not overlap the lettering, at 1440, 1024, 768, 390 and 360 px wide; Not found has its two links and the address.
  - `confirmed.test.ts`. On the trial build: About is built and shows its lead sentence and exactly one text ("The company is based in Portland, Oregon.") with no "to confirm" and no Brands section; Brands is built with three walls (High Up, KitKat Japan, Paldo), Paldo's without a picture; Privacy is not built and nothing links to it. On the small trial build: About is built and its Brands section names High Up alone; Brands and Privacy are not built and nothing links to either. On the public build with the real records: none of About, Privacy and Brands, nothing links to them, and `404.html` exists.
- [ ] **Step 2: Run them and see them fail.**
- [ ] **Step 3: Build `brands.ts` and `BrandWall.astro`, then the four pages.** Add `brands`, `about` and `privacy` to `EXISTING`.
- [ ] **Step 4: Gates.** The three pages into `PAGES` (Not found into the matrix by its file, `404.html`); the catalog weight limits for Brands, About and Privacy.
- [ ] **Step 5: Run `npm test`. Commit.**

### Task 7: What a host and a search engine need, and the next preview

**Files:**
- Create: `site/tools/host-files.mjs`, `site/tools/write-host-files.mjs`, `site/src/lib/search.ts`, `site/tests/unit/host-files.test.ts`, `site/tests/unit/search.test.ts`, `site/tests/e2e/host.spec.ts`
- Modify: `site/astro.config.mjs`, `site/package.json` (the `build` and `build:fixture` scripts), `site/src/layouts/Base.astro`, `site/src/pages/index.astro`, `site/src/pages/products/sparkling-water/[series].astro`, `site/tools/serve-preview.mjs`, `local-server.mjs`, `check-public.mjs`, `site/playwright.config.ts`, `tools/pack_preview_for_viewer.py`, `site/README.md`
- Test: the three new test files, `site/tests/unit/check-public.test.ts`

**Interfaces:**
- Produces:

```js
// site/tools/host-files.mjs
/** The lines of "_redirects" for the pages of this build (their addresses, as "/products/ramen/"). */
export function redirectLines(built);
/** The text of "_headers". `scriptHashes`: the sha256 of every inline script of the build that runs, base64. */
export function headersText(scriptHashes);
/** sitemap.xml for these addresses under `site`, or nothing without a site. */
export function sitemapXml(site, addresses);
/** robots.txt: everything allowed, and the sitemap's address when there is a site. */
export function robotsTxt(site);
```

```ts
// site/src/lib/search.ts
/** JSON-LD for the company: name "MITIN", the email address, sameAs the Faire page; `url` only with a site. */
export function companyData(site?: string): object;
/** JSON-LD for one series: name (brand and name), brand, category "Sparkling water". No offer, no price, no rating. */
export function seriesData(series: Series): object;
```

- `SITE_URL` (an environment variable, for example `https://www.example.com`) becomes Astro's `site`. Nobody has settled the address yet, so it is unset by default, and then there is no sitemap, no canonical link and no `url` in the company data.
- `node tools/write-host-files.mjs <folder>` runs at the end of `npm run build` and of `npm run build:fixture` and writes `_redirects`, `_headers`, `robots.txt` and, with a site, `sitemap.xml` into that build's folder. The portable preview gets none of them: its viewer refuses names that start with `_`.

**Redirects.** Each line only when its target is built; otherwise the target is `/products/`, or `/` when that is the line's own target.

| Old address | Target | Code |
|---|---|---|
| `/ramen` | `/` | 301 |
| `/team-4` | `/products/ramen/` | 301 |
| `/2nd-gallery` | `/products/kitkat/` | 301 |
| `/3rd-gallery` | `/products/sparkling-water/` | 301 |
| `/sparkling-water` | `/products/sparkling-water/` | 301 |
| `/bts-coffee` | `/products/` | 302 |

**Headers.** For every address: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()`, and `Content-Security-Policy: default-src 'self'; script-src 'self' <hashes>; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'`. For `/assets/*`: `Cache-Control: public, max-age=31536000, immutable`. No `Strict-Transport-Security` yet: it can affect other services on the domain, and where the domain is managed is an open point.

- [ ] **Step 1: Write the failing unit tests.** `host-files.test.ts`: with every page built, the six lines above exactly, in that form (`/team-4 /products/ramen/ 301`); without the ramen page, `/team-4 /products/ 301`; `headersText(['abc='])` holds `'sha256-abc='` in `script-src` and no `'unsafe-inline'` there; with forty hashes of 44 characters it throws an error that names the longest line, because a host takes no line longer than 2,000 characters; `sitemapXml(undefined, …)` is nothing; with a site every address is absolute and Not found is not listed; `robotsTxt` with and without a site. `search.test.ts`: `companyData()` has no `url`, `companyData('https://www.example.com')` has; `seriesData` of Hangyodon has its name, brand and category and no key named `offers`, `price`, `aggregateRating` or `review`.
- [ ] **Step 2: Write the failing browser test** `host.spec.ts`, on the public build and on the trial build, each served with its host files (see Step 4): every kind of page loads with no Content-Security-Policy report in the console, with the 3D can turning on a series page of the trial build and the scroll scene run on Home; each old address answers with its code and target; an address that does not exist gets the Not found page with status 404.
- [ ] **Step 3: Run them and see them fail.**
- [ ] **Step 4: Build.** `host-files.mjs` and `write-host-files.mjs` (it reads the built pages to find the inline scripts and the addresses). `serve-preview.mjs` and `local-server.mjs` gain `{ hostFiles: true }`: the server then applies `_headers` and `_redirects` as a host would and answers unknown addresses with `404.html` and status 404. Check first whether the installed Astro can write the script hashes itself (look in `node_modules/astro` for its own Content-Security-Policy support); use it if it can, and say which way was taken in the report. If the hashes of the real build do not fit in a line of 2,000 characters, have the build write those scripts as files instead of inline, so that `'self'` covers them.
- [ ] **Step 5: Search basics in the pages.** `Base.astro` takes an optional `data` prop and writes it as `application/ld+json`; with a site it also writes the canonical link. Home gets `companyData`, each series page `seriesData`. `check-public.mjs` finds a held name inside a JSON-LD block too, also where the JSON writes a character as an escape (a unit test in `check-public.test.ts`). Every page has its own title and description (Tasks 4 to 6 set them; assert in `text-pages.spec.ts` that no two pages of the preview share a title).
- [ ] **Step 6: The private preview holds 512 files.** `tools/pack_preview_for_viewer.py` works out by itself how many pictures it may keep: 509 less the files that are not pictures. Its fourth argument stays as an override.
- [ ] **Step 7: `README.md`:** the pages and when each is built, how texts are confirmed, the host files and `SITE_URL`, and the two open points (HSTS; the site's address).
- [ ] **Step 8: Run `npm test`. Commit.**

## Corrections after the review of the whole stage

These replace what the tasks above say where they differ.

1. **Home's Brands section follows the Brands page.** Home names the brands `shownBrands` gives and has the section exactly when the build has the Brands page. Home has no brand rule of its own. The small trial build keeps its brand records confirmed and still has no Brands section on Home.
2. **Redirects.** `_redirects` names every old address in both forms, without and with a closing slash (twelve lines, the short form first). The local server with `{ hostFiles: true }` redirects only an address the file names; it keeps the query out of the match.
3. **The drawer's foot.** The notice reads "Your browser is not saving the list. It is kept until you close or reload the site." The last line reads "Or write to us directly: customerservice@mitinusa.com." in place of "To send this list now, write to ...".
4. **Brands' description** ends with a full stop.
5. **`EXISTING` and the `existing` parameter are gone**: every page file is there.
6. **A record's brand must be a brand record.** `check-content.mjs` refuses a series or product whose `brand` names none.
7. **`npm run build` ends with the public check**, and the public check also refuses a link inside the build that leads to no file of it.
8. **The viewer's search line** of the packed preview names the pages the preview has.
