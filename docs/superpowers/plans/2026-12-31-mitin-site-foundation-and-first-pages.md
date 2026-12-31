# MITIN Site: Foundation and First Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A working Astro project in `site/` with the content model, design tokens, shared shell, inquiry list, 3D can stage and the first three page types (Home, High Up series page, Products), handed to the owner as a private preview.

**Architecture:** A static Astro site. Content is JSON records validated at build time. Logic lives in plain TypeScript modules that are pure and unit-tested with Node's own test runner; small page scripts are started and stopped on every page change through one lifecycle helper. The room color is two registered CSS properties on the root element, so it animates across client-side page changes. One project builds two outputs: the public site and a portable preview (`PORTABLE=1`).

**Tech Stack:** Astro 7.5.5, three 0.187.0, GSAP 3.15.1 (Home exhibit only), `@fontsource-variable/bricolage-grotesque` 6.0.3, `@fontsource-variable/hanken-grotesk` 6.0.2, `node --test`, `@playwright/test` 1.63.0, `@axe-core/playwright` 4.14.1, `@astrojs/check` 0.9.12.

**Spec:** `docs/superpowers/specs/2026-12-31-mitin-site-design.md`. Read sections 2, 4 and 6 before any task.

**This is plan 1 of 4.** Plan 2: remaining pages, sending an inquiry, search data, privacy, redirects. Plan 3: motion pass, full testing, two refinement passes, final review. Plan 4: project skills and the setup, maintenance and deployment instructions. The Blender models are a separate track.

**Working reference:** the tool test in `spikes/tool-test/astro/` (not in git) already proves the config, the preview middleware, the client router and the viewer import. Copy from it where a task says so; do not copy its page markup.

## Global Constraints

- **Money and accounts:** $0.00. No paid tool, service or trial. No account is created and nothing is deployed in this plan.
- **Installs:** only inside `site/`, only the packages named in Tech Stack plus what they require, each pinned to an exact version. No global installs. Never run `playwright install`; Chromium is at `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers`.
- **Node:** 22.23.4 or later.
- **Name and tagline:** the site says `MITIN`. The tagline is exactly `MEETING HAPPINESS!`.
- **Colors:** Paper `#F4F1EA`, Chalk `#FBFAF6`, Ink `#14130F`, Graphite `#5B584F`, Line `#D8D3C6`, MITIN Green `#075543`. Rooms and lettering: Snoopy Pastel `#C3D2E3`/`#19367B`, Line Friends `#F4E291`/`#7A3F26`, Hangyodon `#B7DADD`/`#0D5566`, Kuromi Goth `#D3C5DF`/`#43264A`.
- **Room checks:** Ink on room at least 7:1; MITIN Green on room at least 4.5:1; lettering on room at least 4.5:1; neighbouring rooms in a list not alike.
- **Type:** Bricolage Grotesque 600 for headlines and series names; Hanken Grotesk 400 to 600 for text. Body never below 16 px, placard text never below 15 px. Fonts come from the npm packages; no request leaves the site's own address at run time.
- **Shape and space:** square corners on rooms, plinths and placards; buttons and links at least 44 px tall; spacing scale 4, 8, 12, 16, 24, 32, 48, 64, 96, 144 px.
- **Look:** the chosen prototype `design/concepts/round-1/daylight-gallery/` is the visual reference. Take sizes, proportions and layouts from its `style.css`, including its phone layouts (spec 4.8); do not restyle.
- **Motion:** reveal = rise 24 px and fade, about 600 ms on Home and 400 ms or less elsewhere, played once; repaint about 800 ms; hover and press 120 to 180 ms; drawer and menu in 400 ms, out 280 ms; page change 300 ms or less. The browser's own scrolling everywhere. One scroll-locked scene on the whole site, on Home, with a visible Skip link. The can never turns by itself (`idle: false`). Reduced motion is a designed version: no pin, reveals appear at once, repaint is instant.
- **3D:** a still picture first; viewer code and three.js load on demand, only when a stage is on or near the screen; one WebGL context per page; scripted turns within 20°, drag limit as `can.js` sets it (32°); if WebGL is missing or reduced motion is on, the still stays and thumbnails still work; buttons do everything dragging does.
- **Truth:** only products, names, flavors, sizes and pictures found in `design/concepts/round-1/assets/manifest.json` or the prototype. No invented fact, price, stock level, review, badge, statistic or claim. Unusual spellings stay as they are. An unknown fact is left out.
- **Public and preview builds:** the public build shows only `confirmed` records and `cleared` pictures, and never a placeholder or a "to confirm" tag. The preview build also shows `hold` records and pictures, each record with a visible "to confirm" tag.
- **Pictures stay out of git.** They are copied into `site/src/pictures/`, which is git-ignored. Never commit a product picture, a screenshot or a built folder.
- **Picture addresses:** `pictureFile` and `pictureUrl` (`src/lib/picture-files.ts`) are called only in Astro frontmatter. A browser script never imports that module (doing so pulls every picture, held ones included, into the public build); scripts get addresses through `data-` attributes or a JSON island written by the page.
- **Preview output:** no file or folder name starting with `_` or `.`; every address relative; every link names a real file; no symlinks; pictures as WebP, PNG or JPEG only (no AVIF).
- **Privacy:** no analytics, no outside scripts, no cookies. The inquiry list lives in the visitor's `localStorage` only.
- **Accessibility:** WCAG 2.2 AA; everything works by keyboard with a visible focus ring; every page reads and navigates with scripts off.
- **Weight:** Products total at most 2.5 MB desktop and 1.5 MB phone. Home before scrolling at most 2.0 MB desktop and 1.2 MB phone; Home total at most 8 MB desktop and 4 MB phone. Layout shift below 0.1.
- **Viewports for end-to-end tests:** 1440x900, 1366x620, 1024x768, 768x1024, 390x844, 360x740.
- **Git:** work on branch `claude/sweet-bell-yaddwa`. Stage files by path, never `git add -A`. Never push. End every commit message with the two attribution lines given in your task brief, and put no model name in any file.
- **Shell:** use absolute paths; the working directory does not persist between commands. Stop every server you start, by process id.

## Review Focus

1. **Nothing is confirmed.** Today every record is `hold`, so the public build has no product at all. It must still build and render every page with the empty sections left out, never an empty grid or a crash. Tests: Task 2 step 1, Task 8 step 1, Task 9 step 1.
2. **Storage refused or full** (private browsing). Adding to the list must not throw; the count stays correct for the open page and a plain notice appears. Tests: Task 5 steps 1 and 5.
3. **A saved list with ids that no longer exist,** or saved by an older shape. Unknown ids are dropped silently and the rest kept. Test: Task 5 step 1.
4. **Long names on a narrow phone** ("Deadpool & Wolverine", "Hello Kitty 50th Anniversary", "Transformers Bumblebee") must not cause sideways scrolling or clipped wall lettering at 360 px. Test: Task 7 step 1.
5. **Impatient clicking** while the 3D viewer is still starting: many design or series changes, or leaving the page mid-start. Exactly one canvas, no error, and the last choice wins. Test: Task 6 step 1.

---

## File Structure

```
site/
  package.json  astro.config.mjs  tsconfig.json  playwright.config.ts  .gitignore  README.md
  tools/        serve-preview.mjs  check-preview.mjs  sync-pictures.mjs  import-content.mjs
                check-content.mjs  check-rooms.mjs  page-weight.mjs  screens.mjs
  src/
    content.config.ts
    content/    series/*.json  products/*.json  brands/*.json
    data/       cans.json                      (measurements of the can pictures for the 3D viewer; committed)
    pictures/   cans/ lineups/ cartons/ kitkat/ ramen/ brand/   (git-ignored)
    lib/        catalog.ts  contrast.ts  inquiry.ts  nav.ts     (pure, no DOM)
    scripts/    lifecycle.ts  menu.ts  inquiry-ui.ts  can.js  three-parts.js  can-stage.ts
                catalog-ui.ts  hero.ts  exhibit-scene.ts  reveal.ts
    styles/     tokens.css  base.css  shell.css  drawer.css  stage.css  room.css  catalog.css  home.css
    layouts/    Base.astro
    components/ TopBar PhoneMenu Footer WriteToUs PreviewTag InquiryDrawer AddButton CanStage
                DesignThumbs Room Plinth Placard SeriesPager SeriesCard ProductCard BuyerRow
                CatalogTabs HeroRoom SeriesSwitcher ExhibitScene CollectionSection Showcase
                BrandsSection WholesaleInvite            (.astro each)
    middleware.ts
    pages/      index.astro  [previewOnly].astro  products/index.astro
                products/sparkling-water/[series].astro
  tests/
    unit/       catalog.test.ts  contrast.test.ts  inquiry.test.ts
    e2e/        smoke shell inquiry can-stage series products home a11y matrix  (.spec.ts each)
```

Modules in `src/lib/` use only erasable TypeScript syntax and import each other with the `.ts` extension, so `node --test` runs them directly.

---

### Task 1: Project, preview mode and test harness

**Files:**
- Create: `site/package.json`, `site/astro.config.mjs`, `site/tsconfig.json`, `site/.gitignore`, `site/playwright.config.ts`, `site/src/middleware.ts`, `site/src/layouts/Base.astro`, `site/src/pages/index.astro`, `site/src/styles/tokens.css`, `site/src/styles/base.css`, `site/tools/serve-preview.mjs`, `site/tools/check-preview.mjs`
- Test: `site/tests/e2e/smoke.spec.ts`

**Interfaces:**
- Produces: npm scripts `dev`, `build` (to `dist/site`), `build:preview` (`PORTABLE=1`, to `dist/preview`), `check` (`astro check`), `check:preview`, `test:unit` (`node --test "tests/unit/**/*.test.ts"`), `test:e2e` (`playwright test`).
- Produces: `import.meta.env.PORTABLE` (boolean) for every later task.
- Produces: `node tools/serve-preview.mjs <dir> <port> <prefix>`: serves files of `<dir>` under `<prefix>`, answers 404 for any folder address, prints `listening` when ready.
- Produces: Playwright `baseURL` `http://localhost:8860/preview/abc123/`, one project per viewport in Global Constraints, Chromium args `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`, and a `webServer` that runs `npm run build`, then `npm run build:preview`, then the preview server on port 8860 (so tests may also read files in `dist/site`). Tests open pages by file address, for example `page.goto('index.html')`.
- Produces: `Base.astro` with props `{ title: string; description: string }` (Task 4 extends it).

- [ ] **Step 1: Write the failing smoke test**

```ts
test('home opens from an unknown folder with nothing leaving the site', async ({ page }) => {
  const errors: string[] = [], outside: string[] = [];
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('request', r => !r.url().startsWith('http://localhost:8860/') && !r.url().startsWith('data:') && outside.push(r.url()));
  await page.goto('index.html');
  await expect(page.locator('h1')).toHaveText('MEETING HAPPINESS!');
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family).join())).toMatch(/Bricolage.*Hanken|Hanken.*Bricolage/s);
  expect(errors).toEqual([]); expect(outside).toEqual([]);
});
```

- [ ] **Step 2: Run it and see it fail.** Run: `npm --prefix /home/user/MitinUSA.Super-Website/site run test:e2e -- smoke`. Expected: FAIL (no project yet).
- [ ] **Step 3: Create the project.** Copy `astro.config.mjs` and `src/middleware.ts` from `spikes/tool-test/astro/` unchanged. (Later tasks add to the middleware's attribute list whenever a new attribute carries an address.) `Base.astro`: fonts imported from the two packages (`opsz.css` and `wght.css`), `tokens.css`, `base.css`, `<ClientRouter />`, a "Skip to content" link, `<main id="main">`. `index.astro`: only the h1 and one sentence of body text for now, so both fonts load. `tokens.css`: the six colors, the spacing scale, and `@property --room` and `@property --deep` (`syntax: '<color>'; inherits: true;` initial values Paper and Ink). `.gitignore`: `node_modules/`, `dist/`, `.astro/`, `src/pictures/`, `src/data/cans.json`, `shots/`, `test-results/`, `playwright-report/`.
- [ ] **Step 4: Write `tools/check-preview.mjs`.** It walks `dist/preview` and exits 1, naming the file, if: a path part starts with `_` or `.`; a symlink exists; a `.avif` file exists; an `href`, `src` or `srcset` in an HTML file starts with `/`, or is `http(s):` other than `https://mitin.faire.com`; a local address ends in `/`; a local address does not resolve to a file. It prints `preview ok: N files` otherwise.
- [ ] **Step 5: Run all three.** `npm run test:e2e -- smoke` PASS on every viewport project; `npm run check:preview` prints `preview ok`; `npm run build` succeeds.
- [ ] **Step 6: Commit** `site/` (the paths above and `package-lock.json`): "Set up the site project with a portable preview build".

### Task 2: Content records, picture sync and catalog rules

**Files:**
- Modify: `site/.gitignore`, `site/package.json`
- Create: `site/src/data/cans.json`, `site/src/content.config.ts`, `site/src/lib/catalog.ts`, `site/src/lib/picture-files.ts`, `site/tools/import-content.mjs`, `site/tools/sync-pictures.mjs`, `site/tools/check-content.mjs`, `site/src/content/series/*.json`, `site/src/content/products/*.json`, `site/src/content/brands/*.json`
- Test: `site/tests/unit/catalog.test.ts`

**Interfaces:**
- Produces, in `src/lib/catalog.ts`:

```ts
export type Status = 'confirmed' | 'hold';
export type PictureStatus = 'cleared' | 'hold';
export type PictureKind = 'cutout' | 'lineup' | 'carton' | 'framed' | 'pack';
export type BuildMode = 'public' | 'preview';
export type SeriesState = 'full' | 'partial' | 'lineup' | 'none';
export interface Fact { value: string; source: string }
export interface Picture { file: string; kind: PictureKind; status: PictureStatus; width: number; height: number; alt: string; design?: number }
export interface Series { id: string; category: 'high-up'; brand: string; family: string; name: string; designs?: number; order: number; status: Status;
  flavor?: Fact; size?: Fact; caseSize?: Fact; origin?: Fact; room?: string; lettering?: string; pictures: Picture[] }
export interface Product { id: string; category: 'kitkat' | 'ramen'; brand: string; name: string; order: number; status: Status;
  flavor?: Fact; size?: Fact; caseSize?: Fact; origin?: Fact; pictures: Picture[] }
export function visible<T extends { status: Status }>(items: T[], mode: BuildMode): T[];
export function usable(pictures: Picture[], mode: BuildMode): Picture[];
export function seriesState(s: Series, mode: BuildMode): SeriesState;
export function designView(s: Series, design: number, mode: BuildMode): { kind: 'cutout' | 'lineup-crop'; picture: Picture } | null;
export function designNumbers(s: Series, mode: BuildMode): number[];   // the designs that have a view, ascending
export function heroSeries(all: Series[], mode: BuildMode): Series[];   // state 'full' and room set, by order, at most 6
export function showcaseSeries(all: Series[], mode: BuildMode): Series | null;  // first with at least 3 usable cut-outs
export function categoriesWithContent(series: Series[], products: Product[], mode: BuildMode): Array<'high-up' | 'kitkat' | 'ramen'>;
export function mode(): BuildMode;  // 'preview' when import.meta.env.PORTABLE, else 'public'
```

- `seriesState`: `full` = a usable cut-out for every design 1..designs; `partial` = some; `lineup` = none but a usable lineup; `none` = neither (spec 4.4 table).
- `designs` is the number of cans the series' lineup photo shows. It is left out when that is unknown (a series with no lineup photo). Such a series is `partial` when it has a usable cut-out, and `designNumbers` lists the designs of its usable cut-outs. Nothing may display a design count for it.
- Picture `file` is relative to `site/src/pictures/`, for example `cans/hangyodon-1.webp`.
- Produces, in `site/src/lib/picture-files.ts` (the one module in `lib/` that is not pure; it uses `import.meta.glob` over `/src/pictures/**`): `pictureFile(file: string): ImageMetadata` for Astro's `<Picture>` and `<Image>`, and `pictureUrl(file: string): string` for scripts. Both throw, naming the file, when it is missing.
- Tasks 2 and 3 add their checks to the `build` and `build:preview` scripts in `site/package.json`.

- [ ] **Step 1: Write the failing unit tests** (`node:test`, `node:assert/strict`), with small hand-made records:

```ts
test('series state follows the pictures', () => {
  assert.equal(seriesState(series({ designs: 4, cutouts: [1, 2, 3, 4] }), 'preview'), 'full');
  assert.equal(seriesState(series({ designs: 4, cutouts: [1, 3], lineup: true }), 'preview'), 'partial');
  assert.equal(seriesState(series({ designs: 4, cutouts: [], lineup: true }), 'preview'), 'lineup');
  assert.equal(seriesState(series({ designs: 4, cutouts: [] }), 'preview'), 'none');
});
test('the public build hides held records and held pictures', () => {
  const s = series({ designs: 4, cutouts: [1, 2, 3, 4] });        // everything on hold
  assert.deepEqual(visible([s], 'public'), []);
  assert.equal(seriesState({ ...s, status: 'confirmed' }, 'public'), 'none');
  assert.deepEqual(categoriesWithContent([s], [], 'public'), []);
  assert.deepEqual(heroSeries([s], 'public'), []);
});
test('a design without a cut-out falls back to the lineup', () => {
  const s = series({ designs: 4, cutouts: [1], lineup: true });
  assert.equal(designView(s, 1, 'preview')?.kind, 'cutout');
  assert.equal(designView(s, 2, 'preview')?.kind, 'lineup-crop');
});
test('an unknown number of designs is never treated as complete', () => {
  const s = series({ cutouts: [2] });                              // no designs, no lineup
  assert.equal(seriesState(s, 'preview'), 'partial');
  assert.deepEqual(designNumbers(s, 'preview'), [2]);
  assert.deepEqual(designNumbers(series({ designs: 4, cutouts: [1], lineup: true }), 'preview'), [1, 2, 3, 4]);
  assert.deepEqual(heroSeries([{ ...s, room: '#C3D2E3', lettering: '#19367B' }], 'preview'), []);
});
test('the hero takes at most six full series with a room', () => {
  const eight = Array.from({ length: 8 }, (_, i) => series({ id: `s${i}`, order: i, designs: 4, cutouts: [1, 2, 3, 4], room: '#C3D2E3', lettering: '#19367B' }));
  assert.deepEqual(heroSeries(eight, 'preview').map(s => s.id), ['s0', 's1', 's2', 's3', 's4', 's5']);
  assert.deepEqual(heroSeries([series({ designs: 4, cutouts: [1, 2, 3, 4] })], 'preview'), []);   // no room, so not a hero
});
```

- [ ] **Step 2: Run** `npm run test:unit`. Expected: FAIL, `catalog.ts` not found.
- [ ] **Step 3: Implement `catalog.ts`.**
- [ ] **Step 4: Write `tools/sync-pictures.mjs`.** Copies (never links) `design/concepts/round-1/assets/{cans,lineups,cartons,kitkat,ramen,brand}` and the six files in `design/source-originals/cans-recovered/` (into `cans/`) to `site/src/pictures/`. Node only, no other tool, so it also runs on Windows. Prints the count per folder. Expected: 66 cans, 23 lineups, 5 cartons, 10 kitkat, 8 ramen. Then create `site/src/data/cans.json` once with the existing script, from the repository root: `python3 design/concepts/round-1/tools/build-cans.py site/src/pictures/cans site/src/data/cans.json` (expected: `66 cans, 0 rejected`). This file holds measurements only, no picture, and is committed: remove its line from `site/.gitignore`.
- [ ] **Step 5: Write `tools/import-content.mjs` and run it once.** It reads `design/concepts/round-1/assets/manifest.json` and writes one record per High Up series (every series that has a `can` or `lineup` item), per `kitkat` item and per `ramen` item. Every record `status: "hold"`, every picture `status: "hold"`. `name` from the manifest `title`; `brand`: "High Up" for every series, "KitKat Japan" for `kitkat` items, and the first word of the title for `ramen` items (OTOKI, Paldo, Nongshim); `flavor` from `flavor` with `source` from `flavor_source`, left out when the manifest has none; `alt` text "High Up sparkling water can, <name>, design <n>" for cans and the manifest title for the rest. No `size`, `caseSize` or `origin` unless the manifest states it. `designs`: the number in the series' lineup note ("Lineup of N cans": 3 for Sanrio Friends, Sanrio Cups, Transformers and Transformers Bumblebee, 4 for the others); left out for Badtz-Maru, which has no lineup photo. Expect 24 series (21 with cut-outs, and Marvel 5GS, Marvel Low Calories and Hello Kitty 50th with a lineup only), 10 KitKat records and 8 ramen records. Carton pictures attach to their series. `family`: Sanrio (Kuromi Goth, Pochacco, Pompompurin, Hangyodon, Badtz-Maru, Sanrio Friends, Sanrio Cups, Hello Kitty 50th), Peanuts (both Snoopy series), SpongeBob (Bikini Bottom, SpongeBob Moods), Marvel (Deadpool & Wolverine, Marvel 5GS, Marvel Low Calories), Transformers (four), Line Friends (Line Friends, Yellow Sally, Line Space, Line City), Other (Bunny Konbini). `room` and `lettering` only for the four series in Global Constraints. `order`: the order above. Brands: one record per distinct `brand` found. After this step the JSON files are edited by hand; the script is not run again.
- [ ] **Step 6: Write `content.config.ts` and `tools/check-content.mjs`.** Schemas mirror the types; colors match `^#[0-9A-F]{6}$`; `room` and `lettering` come together or not at all; `designs`, when present, 1 to 4. `check-content.mjs` exits 1 if a picture file is missing from `src/pictures/`, a picture's width and height differ from the file's, a cut-out picture has no entry in `src/data/cans.json`, or an entry there has no picture. `build` and `build:preview` run `check-content` first.
- [ ] **Step 7: Run** `npm run test:unit` PASS; `node tools/check-content.mjs` prints `content ok`; `npm run build` and `npm run build:preview` succeed.
- [ ] **Step 8: Commit** the paths above (content JSON and `cans.json` included, pictures not): "Add content records and catalog rules".

### Task 3: Design tokens, a room for every series, style guide page

**Files:**
- Create: `site/src/lib/contrast.ts`, `site/tools/check-rooms.mjs`, `site/src/pages/[previewOnly].astro`
- Modify: `site/src/styles/tokens.css`, `site/src/content/series/*.json`, `site/package.json`
- Test: `site/tests/unit/contrast.test.ts`

**Interfaces:**
- Produces: `contrastRatio(a: string, b: string): number` (WCAG 2 relative luminance, hex in); `checkRoom(room: string, lettering: string): { ink: number; green: number; lettering: number; pass: boolean }` with thresholds 7, 4.5, 4.5; `alike(a: string, b: string): boolean` (distance in OKLab below 0.035).
- Produces tokens: `--paper --chalk --ink --graphite --line --green --room --deep`; `--s-1`..`--s-10` for the spacing scale; type sizes named `--fs-wall --fs-h1 --fs-h2 --fs-h3 --fs-body --fs-small`, taken from the prototype's `style.css`; `--ease-enter: cubic-bezier(0.22,1,0.36,1)`, `--ease-move: cubic-bezier(0.65,0,0.35,1)`, `--ease-exit: cubic-bezier(0.32,0,0.67,0)`; `--t-hover: 150ms; --t-reveal: 400ms; --t-reveal-home: 600ms; --t-repaint: 800ms; --t-in: 400ms; --t-out: 280ms; --t-page: 280ms`.
- Produces: the page `styleguide/index.html`, in the preview build only (`getStaticPaths` returns it only when `import.meta.env.PORTABLE`).

- [ ] **Step 1: Write the failing tests**

```ts
test('contrast', () => {
  assert.equal(Math.round(contrastRatio('#000000', '#FFFFFF')), 21);
  for (const [room, lettering] of [['#C3D2E3', '#19367B'], ['#F4E291', '#7A3F26'], ['#B7DADD', '#0D5566'], ['#D3C5DF', '#43264A']])
    assert.equal(checkRoom(room, lettering).pass, true);
  assert.equal(checkRoom('#5B584F', '#14130F').pass, false);
  assert.equal(alike('#C3D2E3', '#C2D2E4'), true); assert.equal(alike('#C3D2E3', '#F4E291'), false);
});
```

- [ ] **Step 2: Run** `npm run test:unit`. Expected: FAIL.
- [ ] **Step 3: Implement `contrast.ts` and `tools/check-rooms.mjs`** (reads every series record; exits 1 naming any series that has no room, whose room fails `checkRoom`, or any two neighbours by `order` that are `alike`; `build` runs it from Step 4 on).
- [ ] **Step 4: Choose a room and a lettering color for every other series.** Start from the `dominant_colors` of that series' can pictures in the manifest: the room is a light wall tint of the can's main color, the lettering one dark, saturated color from the can. Write both into the series record. Run `node tools/check-rooms.mjs` until it prints `rooms ok`.
- [ ] **Step 5: Build the style guide page** showing every token, the type scale, buttons and focus ring, and every room as a swatch with its series name set in the lettering color at wall size. Screenshot it at 1440x900 and judge each room by eye against its can: adjust any room that looks muddy, too strong beside its neighbours, or unlike its can, and rerun step 4's check.
- [ ] **Step 6: Run** `npm run test:unit` PASS, `npm run build:preview` then `npm run check:preview` ok, and `npm run build` contains no `styleguide` folder.
- [ ] **Step 7: Commit:** "Add design tokens and a checked room color for every series".

### Task 4: Shell and the room that carries between pages

**Files:**
- Create: `site/src/lib/nav.ts`, `site/src/scripts/lifecycle.ts`, `site/src/scripts/menu.ts`, `site/src/styles/shell.css`, `site/src/components/{TopBar,PhoneMenu,Footer,WriteToUs,PreviewTag}.astro`
- Modify: `site/src/layouts/Base.astro`
- Test: `site/tests/e2e/shell.spec.ts`

**Interfaces:**
- Produces: `Base.astro` props `{ title: string; description: string; room?: { room: string; lettering: string } }`. It sets `style="--room:…;--deep:…"` on `<html>` (Paper and Ink when no room), and `transition:animate` fade of `--t-page`. `:root { transition: --room var(--t-repaint), --deep var(--t-repaint) }`, removed under reduced motion.
- Produces: `onPage(start: () => void | (() => void)): void` in `lifecycle.ts`: calls `start` now and after each `astro:page-load`; calls what it returned on `astro:before-swap`. Every later script uses it.
- Produces: `navItems(mode: BuildMode): { label: string; href: string }[]` in `nav.ts`. It returns no items in this task; Task 8 adds Products (`/products/`), shown only when `categoriesWithContent` is not empty, and Plan 2 adds the rest. No link ever points to a page that does not exist.
- Produces: the top bar, in the room color: the logo mark (`brand/logo-mark.png`, alt empty) with "MITIN" in the headline font as the home link; the nav items; an "Inquiry list" button with a count (`[data-open-list]`, `[data-inquiry-count]`, used by Task 5); a "Start an inquiry" button (also `[data-open-list]` until Plan 2). On phones: the logo, "List" with the count, and "Menu".
- Footer: the nav items, `customerservice@mitinusa.com` as a `mailto:` link and as text, `https://mitin.faire.com`, the tagline beside the logo, and exactly: "Character and franchise names belong to their owners and appear here only as product names." `WriteToUs.astro`: the address as link and text, and a "Copy address" button. `PreviewTag.astro` renders only in preview: "Preview. Wording and product facts are drafts."

- [ ] **Step 1: Write the failing tests:** every top-bar and footer link is reachable by Tab and shows an outline; on the phone project the Menu button opens a full-screen sheet, Escape closes it and focus returns to the button; going from a page with one room to a page with another, 40 screenshots taken across the change contain no frame whose top-left pixel is white, and the final `--room` equals the target; with `reducedMotion: 'reduce'` the new `--room` is set on the first frame; with JavaScript disabled the links still navigate. (Use two throwaway rooms on `index.html` and `styleguide/index.html` until Task 7 exists.)
- [ ] **Step 2: Run** `npm run test:e2e -- shell`. Expected: FAIL.
- [ ] **Step 3: Implement** the layout, components, `lifecycle.ts`, `menu.ts` and `shell.css` from the prototype's top bar, phone menu and footer styles.
- [ ] **Step 4: Run** `npm run test:e2e -- shell smoke` PASS on every project; `npm run check:preview` ok.
- [ ] **Step 5: Commit:** "Add the site shell and carry the room color between pages".

### Task 5: Inquiry list

**Files:**
- Create: `site/src/lib/inquiry.ts`, `site/src/scripts/inquiry-ui.ts`, `site/src/styles/drawer.css`, `site/src/components/{InquiryDrawer,AddButton}.astro`
- Modify: `site/src/layouts/Base.astro` (mount the drawer once)
- Test: `site/tests/unit/inquiry.test.ts`, `site/tests/e2e/inquiry.spec.ts`

**Interfaces:**
- Produces:

```ts
export const STORAGE_KEY = 'mitin.inquiry.v1';
export interface Store { getItem(key: string): string | null; setItem(key: string, value: string): void }
export function load(store: Store | null, known: ReadonlySet<string>): string[];  // [] on any failure; drops unknown ids and repeats
export function add(items: readonly string[], id: string): string[];
export function remove(items: readonly string[], id: string): string[];
export function save(store: Store | null, items: readonly string[]): boolean;     // false when storage refuses; saved shape {"v":1,"items":[...]}
```

- Produces: `<AddButton id label />` renders `<button data-add="<id>" aria-pressed="false">`; its text is "Add to inquiry list" and "On your list" when pressed. One line is one series id or one product id. No quantities.
- The drawer is a `<dialog>` listing each item's name and small picture with a Remove button, an empty state ("Nothing collected yet."), and, until Plan 2, the line "To send this list now, write to customerservice@mitinusa.com." The names and pictures come from a JSON island the layout renders from the catalog (`known` ids).
- When `save` returns false the drawer shows: "Your browser is not saving the list. It is kept until you leave this page."

- [ ] **Step 1: Write the failing unit tests:** `load` returns `[]` for `null` store, for a store that throws, for `"not json"`, for `{"v":2,"items":["a"]}`; drops `"gone"` from `{"v":1,"items":["a","gone","a"]}` given `known = {a}` and returns `["a"]`; `add` does not repeat an id; `save` returns `false` when `setItem` throws and `true` otherwise, writing `{"v":1,"items":["a"]}`.
- [ ] **Step 2: Run** `npm run test:unit`. Expected: FAIL.
- [ ] **Step 3: Implement `inquiry.ts`.** Run again: PASS.
- [ ] **Step 4: Implement the drawer, the button and `inquiry-ui.ts`:** one delegated click listener on `document`, a `storage` listener, a re-render on `astro:page-load`; opening moves focus into the dialog and closing returns it; motion per Global Constraints.
- [ ] **Step 5: Write and run the end-to-end tests:** add on one page, the count reads 1 on another page and after reload; Remove brings it to 0; with `Storage.prototype.setItem` replaced by a throwing function before load, clicking Add raises no page error, the count reads 1 and the notice is visible; with `localStorage` holding `{"v":1,"items":["hangyodon","no-such-id"]}` the drawer lists one item. PASS on desktop and phone projects.
- [ ] **Step 6: Commit:** "Add the inquiry list".

### Task 6: Can stage

**Files:**
- Create: `site/src/scripts/can.js`, `site/src/scripts/three-parts.js` (both copied from `spikes/tool-test/astro/src/scripts/`), `site/src/scripts/can-stage.ts`, `site/src/styles/stage.css`, `site/src/components/{CanStage,DesignThumbs}.astro`
- Modify: `site/src/pages/[previewOnly].astro` (add one stage for a `full` series and one for a `partial` series)
- Test: `site/tests/e2e/can-stage.spec.ts` (exercised on the style guide page until Task 7)

**Interfaces:**
- Consumes: `designView`, `designNumbers`, `seriesState` (Task 2); `onPage` (Task 4); `mountCan(container, options)` from `can.js` with its controller `{ supported, ready, setCan, setPose, dispose, view }`.
- Produces: `<CanStage series={Series} label={string} />`. Markup: `<div data-stage data-series="<id>">` holding the still `<img>` first, then `<DesignThumbs>`: one `<button data-design="<n>" aria-pressed>` per entry of `designNumbers`, and two buttons `data-turn="-1"` ("Turn left") and `data-turn="1"` ("Turn right"). The stage element carries `data-can="<current can id>"` and `data-yaw="<degrees>"`, updated on every change, for tests and assistive text.
- Produces: `startStages(): () => void` in `can-stage.ts`, registered with `onPage`. It mounts the viewer (`lighting: 'light'`, `idle: false`, `restYaw: -14`) when the stage is within 200 px of the screen, 850 ms after a page change, only if WebGL 2 exists and reduced motion is off. A newer start or the cleanup cancels an older one still loading. Turn buttons step 10° and clamp to ±20°. A design whose `designView` is `lineup-crop` hides the canvas and shows that still (the lineup cut into equal columns, as the prototype does).

- [ ] **Step 1: Write the failing tests:** the canvas appears and a 40x40 pixel sample at its centre is not uniform; clicking design 3 sets `data-can` to `<series>-3` and `aria-pressed`; "Turn right" twice gives `data-yaw` of 6 (from -14) and never more than 20 after ten clicks; with `HTMLCanvasElement.prototype.getContext` stubbed to return `null` no canvas appears, the still stays and clicking design 3 changes the still's `src`; with reduced motion no canvas appears; five design clicks within 300 ms leave exactly one `canvas`, no page error, and `data-can` of the last; leaving and returning three times leaves exactly one `canvas`; a page without a stage (Home, at this point) requests no file whose name contains `three` or `can.`.
- [ ] **Step 2: Run** `npm run test:e2e -- can-stage`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the spec: PASS on desktop, short-laptop and phone projects.
- [ ] **Step 5: Commit:** "Add the 3D can stage with its still-picture fallback".

### Task 7: High Up series pages

**Files:**
- Create: `site/src/pages/products/sparkling-water/[series].astro`, `site/src/components/{Room,Plinth,Placard,SeriesPager}.astro`, `site/src/styles/room.css`
- Test: `site/tests/e2e/series.spec.ts`

**Interfaces:**
- Consumes: catalog (Task 2), tokens and rooms (Task 3), `Base` (Task 4), `AddButton` (Task 5), `CanStage` (Task 6).
- Produces: one page per series that is `visible` in the build mode and whose state is not `none`. Layout per spec 4.4 and the prototype's hero room: wall lettering (the series name, `--deep`, `--fs-wall`), the stage on its plinth with thumbnails, the placard joined to the can by a thin line, then the lineup photo, the carton if a usable picture exists, "Add this series to the inquiry list", and previous and next series by `order`, wrapping. State `lineup` shows the lineup photo on the plinth, with no stage and no thumbnails.
- Produces: `<Placard facts={{ label: string; value: string }[]} toConfirm={boolean} />`: only facts that exist; the "to confirm" tag only in preview for `hold` records.

- [ ] **Step 1: Write the failing tests:** `hangyodon` (full): four thumbnails, the placard shows "High Up" and "Hangyodon", the root `--room` is `#B7DADD`. `pochacco` (partial): four thumbnails, and choosing a design without a cut-out shows a still and no canvas. A lineup-only series (`marvel-5gs`): a lineup picture, no `[data-stage]`. For `deadpool-wolverine`, `hello-kitty-50th` and `transformers-bumblebee` at 360x740: `document.documentElement.scrollWidth <= clientWidth` and the lettering's box lies inside the room's box. At 1366x620 the stage's box does not overlap the top bar's. "Add this series" makes the count 1. Next from the last series is the first.
- [ ] **Step 2: Run** `npm run test:e2e -- series`. Expected: FAIL.
- [ ] **Step 3: Implement,** fitting the wall lettering by a container-width rule so long names shrink instead of overflowing.
- [ ] **Step 4: Run** `npm run test:e2e -- series shell` PASS on every project; `npm run check:preview` ok; `npm run build` produces no series page (all on hold).
- [ ] **Step 5: Commit:** "Add the High Up series pages".

### Task 8: Products page

**Files:**
- Create: `site/src/pages/products/index.astro`, `site/src/components/{SeriesCard,ProductCard,BuyerRow,CatalogTabs}.astro`, `site/src/scripts/catalog-ui.ts`, `site/src/styles/catalog.css`, `site/tools/page-weight.mjs`
- Modify: `site/src/lib/nav.ts` (add Products)
- Test: `site/tests/e2e/products.spec.ts`

**Interfaces:**
- Produces: the page per spec 4.4. A short introduction; tabs All, High Up, KitKat Japan, Ramen, showing only `categoriesWithContent`; two views of the same list, "Explore" (cards) and "Buyer list" (rows: name, flavor, size, case size, Add). A series card shows every design (cut-outs, or the lineup when there are none) and links to its series page when one exists. A record without a usable picture is a placard card: brand, name and facts in type. KitKat pictures hang in thin frames.
- Pictures go through Astro's `<Picture>`: widths 1x and 2x of the shown size; formats `['avif', 'webp']` in the public build and `['webp']` in the preview build.
- `catalog-ui.ts`: tabs and the view toggle set `hidden`; the tab is mirrored in a plain hash (`#high-up`, `#kitkat`, `#ramen`); the view is remembered in `sessionStorage` inside try/catch. With scripts off, both views show, stacked.
- Produces: `node tools/page-weight.mjs <file address> [--phone]` prints requests and bytes by type for a cold load of the built preview, and exits 1 over the limit given with `--max <bytes>`. With `--first-screen` it counts only what loads before any scrolling.
- No 3D, no GSAP, no pinned scene on this page.

- [ ] **Step 1: Write the failing tests:** in preview, at least 20 series cards and every card has an Add button; choosing "KitKat Japan" hides every High Up card and sets the hash; "Buyer list" shows rows and hides cards; no requested file name contains `three`, `gsap` or `can.`; axe finds no violation; in the public build (`dist/site/products/index.html` read as text) there is the introduction and the "Write to us" section, no tab list, no card, and no "to confirm".
- [ ] **Step 2: Run** `npm run test:e2e -- products`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the spec PASS on every project; `node tools/page-weight.mjs products/index.html --max 2500000` and `--phone --max 1500000` both pass.
- [ ] **Step 5: Commit:** "Add the Products page".

### Task 9: Home page

**Files:**
- Create: `site/src/components/{HeroRoom,SeriesSwitcher,ExhibitScene,CollectionSection,Showcase,BrandsSection,WholesaleInvite}.astro`, `site/src/scripts/{hero,exhibit-scene,reveal}.ts`, `site/src/styles/home.css`
- Modify: `site/src/pages/index.astro`
- Test: `site/tests/e2e/home.spec.ts`

**Interfaces:**
- Consumes: everything above.
- Produces, top to bottom (spec 4.4): **Hero room** with `<h1>MEETING HAPPINESS!</h1>`, the draft sentence "MITIN imports snacks and drinks and supplies stores across the United States and Canada.", the actions "Start an inquiry" (opens the drawer until Plan 2) and "Browse the range" (to Products), the stage on its plinth, and a switcher over `heroSeries` (no switcher for one series; no stage for none). Choosing a series sets `--room` and `--deep` on the root, swaps the can, thumbnails, placard and wall lettering together. **The exhibit:** the one scroll-locked scene, 2.0 to 2.5 screen heights long, the can centred with three captions in turn, placed so that no caption ever covers the wall lettering, (flavor; size and origin; number of designs), each caption only if its facts exist (the last only when `designs` is known); a "Skip the exhibit" link before it that moves focus to the next section. **The collection:** one exhibit per category in `categoriesWithContent`. **Showcase:** `showcaseSeries`, its cans side by side, choosing one recolors the room; left out when null. **Brands:** confirmed brands; left out with fewer than two. **Wholesale invitation:** a carton picture if usable, the inquiry action, the Faire link. Then the footer.
- `exhibit-scene.ts` imports GSAP and ScrollTrigger on demand, on Home only, and not under reduced motion; its cleanup kills the trigger. Under reduced motion the scene is three stacked stills with the same captions.
- `reveal.ts`: adds a class to elements as they enter the screen; hidden state applies only under `html.js`, so everything is visible with scripts off.

- [ ] **Step 1: Write the failing tests:** the h1 text is exactly `MEETING HAPPINESS!`; choosing the second series changes the root `--room` to that series' room within 1.2 s and the wall lettering to its name; the Skip link, reached by keyboard, moves focus past the scene; with reduced motion there is no `.pin-spacer` and all three captions are visible; no sideways scrolling on any project; with JavaScript disabled the h1, the sentence and at least one product picture are visible; axe finds no violation; the public build's `index.html` has the h1 and the wholesale invitation and no switcher, collection, showcase or "to confirm".
- [ ] **Step 2: Run** `npm run test:e2e -- home`. Expected: FAIL.
- [ ] **Step 3: Implement,** composing from the prototype's sections.
- [ ] **Step 4: Run** the spec PASS on every project; `node tools/page-weight.mjs index.html --max 8000000` and `--phone --max 4000000` pass, and the same command with `--first-screen` passes at `--max 2000000` and `--phone --max 1200000`.
- [ ] **Step 5: Commit:** "Add the Home page".

### Task 10: Gates, screenshots and the preview hand-over

**Files:**
- Create: `site/tests/e2e/a11y.spec.ts`, `site/tests/e2e/matrix.spec.ts`, `site/tools/screens.mjs`, `site/tools/check-public.mjs`, `site/README.md`, `MitinUSA Super-Website/06 - Design System/Design system.md`, `MitinUSA Super-Website/15 - Quality Assurance/Preview 1 results.md`

**Interfaces:**
- Consumes: the built preview and public outputs.
- Produces: `node tools/screens.mjs` writes one full-page screenshot per page type and viewport into `site/shots/` (git-ignored).

- [ ] **Step 1: Write `matrix.spec.ts` and `a11y.spec.ts`:** for Home, Products, one series of each state and the style guide, on every project: no console error, no request off the site's own address, no sideways scrolling, every button and link at least 44 px tall, cumulative layout shift during load below 0.1 (a `layout-shift` PerformanceObserver), and axe with tags `wcag2a, wcag2aa, wcag21aa, wcag22aa` finds no violation.
- [ ] **Step 2: Run** `npm test` (unit, check, end-to-end). Fix what fails. Expected: all PASS.
- [ ] **Step 3: Confirm the two outputs.** Add `site/tools/check-public.mjs` (npm script `check:public`, run by `npm test`): it exits 1, naming the file, if `dist/site` holds a picture that belongs to a record or picture on `hold` (today that means any product picture at all), or an HTML file containing `to confirm`. `npm run check:preview` prints `preview ok`. In `dist/site`, a search for `to confirm`, `"hold"`, `[case` and `styleguide` finds nothing in any HTML file.
- [ ] **Step 4: Take the screenshots** and look at every one as an art director would. Fix careless spacing, alignment, line breaks and crowded phone layouts, then repeat steps 2 to 4 once.
- [ ] **Step 5: Write `site/README.md`:** what the project is; on Windows, install Node 22.24 or later, then `npm ci`, `npm run dev`; what each script does; where the content records are and how a product becomes public (set `status` to `confirmed` and each cleared picture to `cleared`); how pictures get in (`node tools/sync-pictures.mjs`); how the preview is built.
- [ ] **Step 6: Write the two vault notes** in plain language: the design system as built (tokens, every room with its checks, components, motion values), and the results of this preview (what was tested, the numbers from `page-weight`, what was not tested: Safari, Firefox, real phones, screen readers, and loading time on a real phone, which Plan 3 measures).
- [ ] **Step 7: Commit:** "Add quality gates and document the first preview". Report the path `site/dist/preview/` and the results to the director, who checks it in the private page viewer and shows the owner.
