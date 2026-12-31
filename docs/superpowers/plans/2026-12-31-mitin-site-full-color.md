# MITIN site: the Full Color look Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the look of the pages that exist (Home, Products, the High Up series pages, the shell and the style guide) in the approved "Full Color" look, Bright strength, without changing what the pages do.

**Architecture:** The room stays the one global visual state, now four custom properties (`--room`, `--deep`, `--soft`, `--floor`). One table of ten wall families in `site/src/lib/palette.ts` is the only source of wall colors; records keep naming their wall and lettering colors, and the build refuses a record whose colors are not in the table. Components keep their data and scripts; markup and CSS change to the new composition (no plinth, no placard box, product large, facts as text on the wall).

**Tech Stack:** Astro 7.5.5 static, plain CSS, TypeScript, three 0.187.0 (unchanged), GSAP 3.15.1 for the one scroll scene (unchanged), `node --test`, `@playwright/test`, axe. No new dependency.

**Spec:** `docs/superpowers/specs/2026-12-31-mitin-site-design.md` (sections 4.1 to 4.5 and 4.8 were revised on 31 December 2026). Visual reference: the mock-up in `design/concepts/round-3/full-color/` (`index.html`, `style.css`, `main.js`, `NOTES.md`), Bright strength only; its brief is `design/concepts/round-3/BRIEF.md`. Where the mock-up and the spec differ, the spec wins. Where the spec is silent, the mock-up decides the look. The mock-up's wording and product facts are not a source: every word on the site comes from the records and the existing pages.

## Global Constraints

- Work in `site/`. Run everything from `site/`. `npm test` is green at the end of every task.
- No new dependency. Astro 7.5.5, three 0.187.0, GSAP 3.15.1 stay as they are.
- Colors are exactly those of spec 4.2: White `#FFFFFF`, Ink `#14130F`, Graphite `#5B584F`, Line `#E4E1D8`, MITIN Green `#075543`, and the ten walls in the table of Task 1. Paper `#F4F1EA` and Chalk `#FBFAF6` no longer appear anywhere.
- Text on a wall is Ink. Lettering on a wall is that wall's `--deep`. Graphite and Line only on White.
- Every main button is Ink with white text, square corners, on every surface. The focus ring is Ink, at least 2 px, visible on every wall and on White.
- Body text at least 16 px, small print at least 15 px. Buttons and links at least 44 px tall.
- The tagline is exactly `MEETING HAPPINESS!`. Inquiries: `customerservice@mitinusa.com`. Faire: `https://mitin.faire.com`.
- Truth rules of spec 4.9 are untouched: no fact, word or claim is added; `hold` records appear only in the preview build with their "to confirm" tag; the public build shows only `confirmed` records and `cleared` pictures.
- Weight limits of spec 4.10 hold (`npm run check:weight`): Products 2.5 MB desktop and 1.5 MB phone; Home first screen 2.0 MB desktop and 1.2 MB phone; Home whole 8 MB desktop and 4 MB phone.
- Everything keeps working with scripts off, with reduced motion, with WebGL off, and by keyboard. No sideways scrolling from 320 px.
- Nothing fades or slides in while the page scrolls. The one scroll scene is the exhibit.
- Behaviour is unchanged unless a task says so: navigation, page changes with the room carried over, the inquiry list, the 3D can with its still picture, design and turn buttons, the series switch, "Skip this scene", the catalog tabs and views.
- Commit by path only (never `git add -A` or `git add .`). Pictures, `dist/`, `shots/` and test output are git-ignored and stay so. No personal email address and no name of an AI model or tool in any file.

## Review Focus

1. A long series name as wall lettering ("Hello Kitty 50th Anniversary", "Transformers Bumblebee"): it must fit the wall, take two lines where it has to, and the can may cover at most the lowest fifth of the letters. Pinned in Task 3.
2. A short window (1200x610, 1024x700): on the first screen the facts, the thumbnails and the actions do not overlap each other or the can, and no part of the hidden exhibit lettering shows. Pinned in Task 2.
3. One hero series, or none (the fixture build): no switcher with one; with none the words stand alone on White. Pinned in Task 2.
4. A series whose only picture is a lineup photo, and one with cut-outs of some designs: the first screen and the tile still show the product large. Pinned in Tasks 3 and 4.
5. A record whose wall is not one of the ten, or whose lettering does not belong to its wall: the build stops and names the record. Pinned in Task 1.

---

### Task 1: The walls, the tokens and the shell

**Files:**
- Create: `site/src/lib/palette.ts`, `site/tests/unit/palette.test.ts`
- Modify: `site/src/lib/contrast.ts`, `site/tools/check-rooms.mjs`, `site/tools/import-content.mjs`, `site/tools/make-fixture.mjs`, `site/src/content.config.ts`, `site/src/lib/catalog.ts` (the `Product` type), the 24 files in `site/src/content/series/`, the 18 files in `site/src/content/products/`, `site/src/styles/tokens.css`, `base.css`, `shell.css`, `drawer.css`, `site/src/layouts/Base.astro`, `site/src/components/TopBar.astro`, `Footer.astro`, `PhoneMenu.astro`, `site/src/pages/[previewOnly].astro`
- Test: `site/tests/unit/palette.test.ts`, `contrast.test.ts`, `check-records.test.ts`, `site/tests/e2e/shell.spec.ts`

**Interfaces:**
- Produces:

```ts
// site/src/lib/palette.ts
export interface Wall { family: string; room: string; deep: string; soft: string; floor: string }
/** The ten walls, in the order of the design document. */
export const WALLS: readonly Wall[];
/** The wall with this wall color, in any letter case. */
export function wallOf(room: string | undefined): Wall | undefined;
/** "--room:…;--deep:…;--soft:…;--floor:…" for a wall color; without one, the White page. */
export function wallStyle(room?: string): string;
/** The wall a picture of this wall's product stands out against: for cartons. */
export function partnerOf(room: string): Wall;
```

- `wallStyle()` without a room gives `--room:#FFFFFF;--deep:#14130F;--soft:#FFFFFF;--floor:#EFEDE6`.
- `partnerOf` (checked by eye against the five carton pictures there are): coral→aqua, tangerine→periwinkle, yellow→violet, lime→pink, green→pink, aqua→coral, sky→tangerine, periwinkle→yellow, violet→yellow, pink→green.
- `checkRoom(room, lettering)` in `contrast.ts` now returns `{ ink: number; lettering: number; known: boolean; pass: boolean }`: `known` is true when `room` is a wall of the table and `lettering` is that wall's `deep`; `pass` needs `known`, Ink on the room at least 7 and lettering on the room at least 4.5. The MITIN Green rule is gone.
- Products may carry `room` and `lettering` like series (both or neither): move the two optional fields into the shared part of the schema and the `Product` type.
- The root element carries all four properties: `Base.astro` writes `wallStyle(room?.room)`. All four are registered with `@property` in `tokens.css` and change together over `--t-repaint`.

The table:

| family | room | deep | soft | floor |
|---|---|---|---|---|
| coral | `#FFA094` | `#88241F` | `#FED6D0` | `#E5897D` |
| tangerine | `#FFB877` | `#784401` | `#FEE9D6` | `#E6A05F` |
| yellow | `#FFE25C` | `#675702` | `#FFF8D6` | `#E6C93E` |
| lime | `#CDEE58` | `#506000` | `#EFFFC8` | `#B5D53A` |
| green | `#86E9A6` | `#036A37` | `#DAFFE3` | `#6DD08F` |
| aqua | `#6FE3EC` | `#02646B` | `#D2FCFF` | `#54CAD3` |
| sky | `#8FD0FF` | `#015885` | `#DAEFFF` | `#77B8E6` |
| periwinkle | `#AAB9FF` | `#3B448E` | `#D8E0FE` | `#93A1E6` |
| violet | `#D2ACFF` | `#5F3289` | `#EBDCFE` | `#BA94E6` |
| pink | `#FF9CC8` | `#841C55` | `#FED7E6` | `#E585B0` |

Which record gets which wall (write `room` and `lettering` into each record):

| Series, in order | Wall | | Product | Wall |
|---|---|---|---|---|
| kuromi-goth | violet | | kitkat-01 | yellow |
| pochacco | yellow | | kitkat-02 | sky |
| pompompurin | green | | kitkat-03 | pink |
| hangyodon | tangerine | | kitkat-04 | violet |
| badtz-maru | pink | | kitkat-07 | tangerine |
| sanrio-friends | sky | | kitkat-09 | aqua |
| sanrio-cups | violet | | kitkat-10 | coral |
| hello-kitty-50th | aqua | | kitkat-11 | yellow |
| snoopy-pastel | yellow | | kitkat-12 | green |
| snoopy-tokyo-times | green | | kitkat-13 | periwinkle |
| bikini-bottom | periwinkle | | ramen-01 | sky |
| spongebob-moods | pink | | ramen-02 | lime |
| deadpool-wolverine | sky | | ramen-03 | tangerine |
| marvel-5gs | yellow | | ramen-04 | green |
| marvel-low-calories | coral | | ramen-05 | pink |
| transformers | periwinkle | | ramen-06 | violet |
| transformers-autobots | aqua | | ramen-07 | yellow |
| transformers-bumblebee | violet | | ramen-08 | aqua |
| transformers-ukiyoe | tangerine | | | |
| line-friends | green | | | |
| yellow-sally | pink | | | |
| line-space | lime | | | |
| line-city | tangerine | | | |
| bunny-konbini | aqua | | | |

- [ ] **Step 1: Write the failing unit tests.** In `palette.test.ts`: `WALLS` equals the table above, value for value, in this order; for every wall, `contrastRatio('#14130F', room) >= 7`, `contrastRatio('#14130F', floor) >= 7`, `contrastRatio(deep, room) >= 4.5`; `wallOf('#d2acff')?.family === 'violet'`; `wallOf('#D3C5DF') === undefined`; `wallStyle()` is the White string above; `wallStyle('#FFE25C')` is `--room:#FFE25C;--deep:#675702;--soft:#FFF8D6;--floor:#E6C93E`; `partnerOf` for all ten as listed, and never the wall itself. In `contrast.test.ts`: `checkRoom('#D2ACFF', '#5F3289').pass`; `checkRoom('#D3C5DF', '#43264A')` has `known: false, pass: false`; `checkRoom('#D2ACFF', '#675702')` has `known: false`. In `check-records.test.ts`: the room check refuses a series whose room is not a wall, refuses two neighbouring series with the same wall (the last and the first are neighbours), refuses two neighbouring products of one category with the same wall, and names the record in each message.
- [ ] **Step 2: Run `npm run test:unit` and see them fail.**
- [ ] **Step 3: Write `palette.ts`, change `checkRoom`, `check-rooms.mjs` (series and products; neighbours must differ in family, not merely "not alike"), the schema and the `Product` type.** Where `import-content.mjs` and `make-fixture.mjs` name room colors, they name walls of the table (the fixture's made-up records included). Remove `lightTint` and `alike` only if nothing uses them any more after this task; Task 4 removes the showcase's use.
- [ ] **Step 4: Write `room` and `lettering` into all 42 records as the table says. Run `node tools/check-rooms.mjs`: `rooms ok`.**
- [ ] **Step 5: Run `npm run test:unit`: pass.**
- [ ] **Step 6: Write the failing shell tests** in `shell.spec.ts` (replace assertions about the old colors): on Home the top bar's background is the room color and on Products it is `rgb(255, 255, 255)`; the logo symbol sits on a white square (its box's background is `rgb(255, 255, 255)` on Home, on Products and on a series page); "Start an inquiry" in the bar has background `rgb(20, 19, 15)`, white text and `border-radius: 0px`; the footer's background is `rgb(7, 85, 67)`, its text and links are white, and it shows the tagline `MEETING HAPPINESS!` at a font size of at least 56 px at 1440 wide; the page's `<html>` has all four custom properties set on Home and on a series page; tabbing to the first three stops of the bar on Home shows an outline of at least 2 px in `rgb(20, 19, 15)`; after a page change from a series page to Products, `--room` is `#FFFFFF`; at 390 wide the open phone menu's background is the room color on Home and its links are in `--deep`; the open inquiry drawer's background is `rgb(255, 255, 255)` on Home. A sweep on Home, Products and one series page: no element has `rgb(244, 241, 234)` or `rgb(251, 250, 246)` as background or text color.
- [ ] **Step 7: Rework the tokens and the shell.** `tokens.css`: `--white`, `--ink`, `--graphite`, `--line: #E4E1D8`, `--green`; remove `--paper`, `--chalk`, `--paper-tone`, `--green-lit`; register `--soft` and `--floor`; `--t-reveal` and `--t-reveal-home` go. `base.css`: Ink buttons, square, Ink focus ring. `shell.css`, `drawer.css`, `TopBar.astro`, `Footer.astro`, `PhoneMenu.astro` as the mock-up shows them: bar in `--room`, logo on a white square, phone menu in the current room color with lettering-sized links in `--deep`, drawer on White, footer on MITIN Green with the tagline large. Other stylesheets may still name removed tokens until their task; give those a temporary value in the file that uses them rather than keeping the token, and say so in the report.
- [ ] **Step 8: The style guide** (`[previewOnly].astro`): show the five named colors, the ten walls with their four roles and measured contrasts from `palette.ts`, the buttons and the type as they now are.
- [ ] **Step 9: Run `npm test`.** Tests of other pages that only fail because they assert the old colors (Paper, Chalk, green buttons) are corrected here to the new values; tests about plinth, placard and layout belong to Tasks 2 to 4 and must still pass or be listed in the report with the reason.
- [ ] **Step 10: Commit** by path: "Full Color: one table of ten walls, Ink for actions, the shell on White and green".

### Task 2: Home's first screen and the exhibit

**Files:**
- Create: `site/src/components/Facts.astro`
- Modify: `site/src/components/HeroRoom.astro`, `SeriesSwitcher.astro`, `DesignThumbs.astro`, `CanStage.astro`, `ExhibitScene.astro`, `site/src/styles/home.css`, `stage.css`, `site/src/scripts/hero.ts`, `exhibit-scene.ts`, `site/src/lib/catalog.ts` (only if a facts helper is needed)
- Test: `site/tests/e2e/home.spec.ts`, `can-stage.spec.ts`, `page-change.spec.ts`, `a11y.spec.ts`

**Interfaces:**
- Consumes: `wallOf`, `wallStyle` from Task 1.
- Produces: `Facts.astro` with props `{ facts: { label: string; value: string }[]; toConfirm?: boolean }`: a plain `<dl>` on the wall, no box, no background, with a slot under it. Task 3 uses it. The hero's data for `hero.ts` becomes `{ id, room, deep, soft, floor }[]`, and `hero.ts` sets the four properties on the root.

The composition (spec 4.4 "First screen", 4.8, and the mock-up's Home):

- One wall in `--room`. No `.daylight` panes, no plinth, no placard. Behind the can a wide soft light from `--soft`, under it a soft shadow; both belong to the stage, so a series page gets them too.
- Wide screens (960 px and up): the tagline in one line across the top, weight 800, in `--deep`. The can in the middle. Under it the design thumbnails with the turn buttons. Lower left: the switcher, the chosen series' name, the brand, its facts as `Facts`, "See this series". Lower right: the sentence and the two actions.
- The facts shown here are flavor, size, origin, case size and number of designs, each only if the record has it. Brand and series are not rows: the series' name is the heading above them and the brand a line under it.
- The switcher: one round dot per series in that series' wall color, each a button of at least 44 px with the series' name as its accessible name and `aria-pressed`; the chosen one has an Ink ring. With one series there is no switcher.
- Below 960 px (spec 4.8): tagline in two lines, the can under it, thumbnails, the dots with the chosen name, the flavor with "See this series", the two actions. The other facts and the sentence appear in the exhibit, as now.
- The exhibit keeps its scene and its reduced-motion and no-script versions. The series' name takes the tagline's place as wall lettering; the captions are plain text on the wall, without a box. Before the scene starts the hidden lettering is not rendered at all (`visibility: hidden` or equal), at every window size.

- [ ] **Step 1: Write the failing tests** in `home.spec.ts` (replace those about plinth and placard). At 1440x900 and 1280x720: the can's picture box is at least 56% of the window's height; at 1200x610 and 1024x700 at least 48%; at 390x844 at least 42%; at 360x640 at least 36%. The tagline is one line at 960 wide and up and two lines below, at font weight 800 and in the room's `--deep` color. The can's box overlaps at most the lowest 20% of the tagline's box at 1440x900 and 1280x720, and not at all at 390x844 and 360x640. At each of 1440x900, 1280x720, 1200x610, 1024x700, 390x844, 360x640: no two of {facts block, thumbnails row, actions block, switcher} overlap, none of them overlaps the can's picture box by more than 4 px, and all lie inside the first screen at 1440x900, 1280x720 and 390x844. The first screen has no element with class `daylight`, `plinth` or `placard`. The facts block and the exhibit captions have a transparent background. The switcher has one button per hero series, each at least 44x44, named by its series, and the pressed one's dot is that series' wall color. Choosing another series sets all four properties on `<html>` to that series' wall, changes the name, facts and link, and after 900 ms the first screen's background is the new wall. Before any scroll the exhibit lettering is not visible at 1200x610, 1024x700, 1440x900 and 390x844 (`toBeHidden()`), and mid-scene it is visible and shows the series' name. In the fixture build with one confirmed series there is no switcher; with none the first screen is White with the tagline and the actions (extend `tests/fixture/confirmed.test.ts` if it cannot be done in the browser tests).
- [ ] **Step 2: Run `npx playwright test tests/e2e/home.spec.ts` and see the new tests fail.**
- [ ] **Step 3: Build it:** `Facts.astro`, `HeroRoom.astro`, `SeriesSwitcher.astro`, `home.css`, `stage.css`, `hero.ts`. Read the mock-up's `.scene`, `.hero`, `.tagline`, `.dots`, `.facts` rules for sizes and positions; do not copy its wording.
- [ ] **Step 4: The exhibit:** `ExhibitScene.astro`, `exhibit-scene.ts`, its part of `home.css`.
- [ ] **Step 5: Run the Home, can stage, page change and accessibility specs; correct tests that describe the old composition; all pass.**
- [ ] **Step 6: Look at it.** `npm run build:preview`, serve `dist/preview`, and take screenshots of the first screen for each hero series and of the exhibit mid-scene at 1440x900, 1200x610 and 390x844. Open them. Fix what is wrong before going on.
- [ ] **Step 7: Run `npm test`. Commit** by path: "Full Color: Home's first screen and the exhibit".

### Task 3: The series pages

**Files:**
- Modify: `site/src/components/Room.astro`, `SeriesPager.astro`, `site/src/pages/products/sparkling-water/[series].astro`, `site/src/styles/room.css`
- Test: `site/tests/e2e/series.spec.ts`, `page-change.spec.ts`, `matrix.spec.ts`

**Interfaces:**
- Consumes: `Facts.astro` and the stage's light and shadow from Task 2; `wallStyle`, `partnerOf` from Task 1.

The composition (spec 4.4 "A High Up series page"):

- The first screen is Home's, with the series' name as the wall lettering in place of the tagline: one line where it fits, two where it does not (`lib/lettering.ts` already measures this).
- The can large and central with its thumbnails. Lower left: the flavor as a heading, if the record has one, and the brand. Lower right: the other facts as `Facts`, and "Add to inquiry list" (the existing `AddButton`, as an Ink button).
- A series with only a lineup photo shows that photo large and central on the wall, at least 70% of the wall's width up to 1100 px, with no thumbnails and no turn buttons. A series with cut-outs of some designs keeps its still pictures for the others.
- Below the first screen: every design side by side on the same wall with a `--floor` band; the carton, if a picture exists, on a wall of `partnerOf(room)`; "Add this series to the inquiry list" on White; previous and next series as two walls, each in its own wall color with its name in its own `--deep` and a `--floor` band.
- No `Plinth`, no `Placard`, no `.daylight` on these pages.

- [ ] **Step 1: Write the failing tests** in `series.spec.ts`. For the first series of each state (full, partial, lineup; `seriesOf` in `tests/e2e/pages.ts`): the page's `--room` is the record's wall; the `h1` is the series' name in `--deep` at weight 800. Full and partial: the can's picture box is at least 56% of the window's height at 1440x900 and 1280x720 and at least 42% at 390x844, and covers at most the lowest 20% of the `h1`'s box at 1440x900 and nothing of it at 390x844. Lineup: the photo is at least 70% of the window's width at 1024 and 390 wide (up to 1100 px), and there are no thumbnails and no turn buttons. For `hello-kitty-50th` and `transformers-bumblebee` at 1440x900, 1024x700 and 390x844: the `h1` lies inside the window's width with no sideways scrolling, takes at most two lines at 1440 and at most three at 390, and the can covers at most the lowest 20% of it. The facts and the add button have no box behind them (transparent background, apart from the button itself, which is Ink). The carton's wall has the color of `partnerOf` of the series' wall. The two pager links have their own series' wall as background and differ from each other. No element with class `plinth`, `placard` or `daylight`.
- [ ] **Step 2: Run `npx playwright test tests/e2e/series.spec.ts` and see them fail.**
- [ ] **Step 3: Build it:** `Room.astro`, `room.css`, the page file, `SeriesPager.astro`.
- [ ] **Step 4: Run the series, page change and matrix specs; correct tests that describe the old composition; all pass.**
- [ ] **Step 5: Look at it:** screenshots of one series of each state, and of the two long names, at 1440x900, 1024x700 and 390x844. Open them and fix what is wrong.
- [ ] **Step 6: Run `npm test`. Commit** by path: "Full Color: the series pages".

### Task 4: The lists: Home's sections and Products

**Files:**
- Create: `site/src/data/lineups.json`, `site/tests/unit/lineups.test.ts`
- Modify: `site/src/components/CollectionSection.astro`, `SeriesCard.astro`, `ProductCard.astro`, `BuyerRow.astro`, `Showcase.astro`, `BrandsSection.astro`, `WholesaleInvite.astro`, `site/src/pages/index.astro`, `site/src/pages/products/index.astro`, `site/src/styles/catalog.css`, `home.css`, `site/src/lib/cans.ts`, `contrast.ts`, `site/src/scripts/showcase.ts`
- Delete: `site/src/scripts/reveal.ts`, `site/src/components/Placard.astro`, `Plinth.astro` (once nothing uses them)
- Test: `site/tests/e2e/home.spec.ts`, `products.spec.ts`, `site/tests/unit/cans.test.ts`, `contrast.test.ts`, `lineups.test.ts`

**Interfaces:**
- Consumes: `wallOf`, `wallStyle`, `partnerOf`, `WALLS` from Task 1; `Facts.astro` from Task 2.
- Produces, in `site/src/lib/cans.ts`, in place of `wallTint`:

```ts
/** One wall color for each design the showcase shows, in order: clearly different from each other. */
export function showcaseWalls(series: Series, mode: BuildMode): string[];
```

  Rule: for each design in order, among the walls not yet used by an earlier design, the one whose wall color is farthest (OKLab distance) from that can's measured `edge_color`; a design without measurements takes the series' own wall if unused, else the first unused wall.
- `site/src/data/lineups.json`: for each lineup photo, where each can stands in it: `{ "file": "lineups/<id>.webp", "width": n, "height": n, "top": n, "bottom": n, "cans": [[x0, x1], ...] }`, taken from the `LINEUPS` table in the mock-up's `main.js` (same photos). A lineup without an entry is cut into equal columns.

What changes:

- **Tiles** (`SeriesCard`, `ProductCard`, on Products and in Home's collection): the field is the record's wall with a `--floor` band across its lower part. The products fill at least 62% of the field's height and may overlap each other. Cans come from the cut-outs where every design has one; otherwise each can is cut from the lineup photo with `lineups.json` and shown the same way. KitKat pictures are shown as they are; ramen packs stand on the floor band. A record without a usable picture is a tile with its wall and the brand and name in type. The name and the facts stay under the field on White. Picture `widths` and `sizes` follow the new shown sizes, at one and two times, inside the weight limits.
- **Buyer list rows:** the small swatch is the record's wall.
- **Showcase:** a full-width wall. The name as lettering in the wall's `--deep`, the facts as `Facts`, the cans large. Choosing a can sets the section's four properties to that design's wall from `showcaseWalls` (the section only, not the page).
- **Wholesale invitation:** a full-width wall in `partnerOf` of the wall of the series whose carton it shows, the carton at least 38% of the section's width at 1440 wide, the actions in Ink.
- **Brands, Products' heading and controls:** on White, quiet, as the mock-up shows.
- **No scroll reveals:** every `data-rise` and `reveal.ts` go; content is simply there. The exhibit's own `data-leaves` stays.

- [ ] **Step 1: Write the failing tests.** `lineups.test.ts`: every entry's `file`, `width` and `height` match a lineup picture of a series record; each has as many `cans` as the series has designs; ranges are inside the width and in rising order. `cans.test.ts`: for every series that can be a showcase, `showcaseWalls` gives one wall color per design, all of them walls of the table and all different. `products.spec.ts` and `home.spec.ts`, at 1440x900 and 390x844: for the first six series tiles, the first two KitKat tiles and the first two ramen tiles on Products, and every tile of Home's collection: the field's background is the record's wall; the tallest product picture box in the field is at least 62% of the field's height; the field has a band in the wall's `--floor` color; the name under it is Ink on White. A tile of a series in each state (full, partial, lineup) meets the 62%. No element on Home or Products has the attribute `data-rise`, and at 1440x900 everything below the first screen has opacity 1 and no transform before any scroll. Showcase: its lettering is its wall's `--deep`; pressing each can button changes the section's `--room` to that design's wall and leaves `<html>`'s `--room` alone; all designs' walls differ. Wholesale invitation: its background is `partnerOf` of the carton series' wall; the carton is at least 38% of the section's width at 1440. Buyer list: the first row's swatch is its record's wall.
- [ ] **Step 2: Run the unit tests and the two specs; see them fail.**
- [ ] **Step 3: Build the tiles and the buyer rows:** `lineups.json`, `SeriesCard.astro`, `ProductCard.astro`, `BuyerRow.astro`, `catalog.css`, `CollectionSection.astro`.
- [ ] **Step 4: Build the showcase, the wholesale invitation and Brands:** `cans.ts`, `Showcase.astro`, `showcase.ts`, `WholesaleInvite.astro`, `BrandsSection.astro`, `home.css`.
- [ ] **Step 5: Remove the scroll reveals and what is no longer used** (`reveal.ts`, `Placard.astro`, `Plinth.astro`, `lightTint`, `wallTint`, leftover temporary values from Task 1).
- [ ] **Step 6: Run `npm test`, `npm run check:weight` included.** If a limit is exceeded, lower picture sizes for the lists first; never raise a limit.
- [ ] **Step 7: Look at it:** full-page screenshots of Home and Products at 1440x900 and 390x844, and the buyer list. Open them and fix what is wrong.
- [ ] **Step 8: Commit** by path: "Full Color: tiles, showcase and wholesale invitation; nothing fades in on scroll".
