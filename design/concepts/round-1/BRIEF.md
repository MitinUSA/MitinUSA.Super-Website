# MITIN creative directions, round 1 — shared brief

Author: project director. Date: 2026-12-30. Status: concept round, nothing here is approved.

## Why these prototypes exist

The owner must choose (or revise) a creative direction before any real implementation starts. Three directions are prototyped as short, live, scrollable pages so the choice is made on feel: color, type, hero, product presentation, real 3D, motion, navigation, desktop and phone. They are throwaway concept code. They are not the website.

The bar: someone opens the page and thinks "this looks expensive, intentional and art-directed". Apple's product pages are the benchmark for craft (restraint, pacing, lighting, type scale, one consistent easing language), never a look to copy. Generic AI-site habits are a failure even if everything works.

## Who it is for

MITIN Trading (site: MITIN USA) imports snacks and drinks and supplies stores. Primary audience: retailers, distributors and wholesale buyers. Secondary: consumers browsing the range. There is no cart, checkout, price or stock on the site. The action we want is a wholesale inquiry.

## Page skeleton (same order in every direction, so they can be compared)

1. **Navigation** — desktop bar and a deliberately designed phone menu. Items: Products, Brands, About, Wholesale. One primary action: "Start an inquiry". An "Inquiry list" counter (buyers collect products, then send one inquiry; this replaces a cart).
2. **Hero** — the real-time 3D can (see `shared/README.md`), the headline, a one-line factual sub-headline, the primary action and a series switcher (3 or 4 series) that changes the can artwork and the direction's color response together.
3. **Scroll scene** — one pinned scene (sticky, about 200–250vh) in which scroll position drives the can's pose through `controller.setPose(...)` while two or three short factual captions pass. Exactly one pinned scene per page.
4. **The range** — category discovery: High Up sparkling water, KitKat Japan, Ramen. Then one series showcase with its four can designs.
5. **Catalog sample** — 8 to 12 real products with filter chips, an Explore (cards) and a Buyer list (rows) view, and "Add to inquiry list" that updates the counter and a small tray.
6. **Wholesale** — the inquiry call to action with a short mock form (name, business, email, message, the collected list). It must say plainly that this prototype does not send anything. Show the email address as text.
7. **Footer** — brand names, contact, Faire link, small print.
8. **Direction sheet** — a clearly separated closing section that documents the direction: palette swatches with hex values and measured contrast ratios; type specimen; motion language with small live demos of the easing curves; how 3D is used and where it is not; navigation and phone behavior; honest risks and trade-offs of this direction.

A small fixed tag reads "Concept prototype · round 1" throughout.

## Copy deck — the only facts you may state

Use these exactly. Anything else that looks like a fact is forbidden: no prices, stock, statistics, awards, certifications, client logos, testimonials, health or nutrition claims, delivery promises, minimum orders or dates. Where a fact would be useful but is unknown, either leave it out or show a visible placeholder in the form `[to confirm with MITIN]`.

**Company**
- Trade name on the logo: MITIN TRADING. Site name: MITIN USA.
- Tagline (exact form still to be confirmed by the owner): Meeting happiness
- Location: Portland, Oregon.
- From the company's own About text: MITIN imports from Taiwan, Japan, South Korea, Thailand and other countries, and supplies stores across the United States and Canada.
- Brands the company lists (keep the spellings): High Up, Carry Carry, KitKat Japan, Heart, Vita Jalkton, Lay's Thai.
- Contact: customerservice@mitinusa.com. Wholesale ordering: mitin.faire.com (MITIN on Faire).
- Do NOT say "only", "exclusive" or "official" distributor of anything.

**High Up** (the hero product family)
- High Up! is a Japanese-ramune-style sparkling water in 330 ml cans. The MITIN US labels read "Product of Taiwan".
- Series and flavor as printed on the cans (use only the series present in `assets/manifest.json`):
  Kuromi Goth — Grape Wagashi · Pochacco — Original · Pompompurin — Original · Hangyodon — Lemon Warabi Mochi · Badtz-Maru — Original · Sanrio Friends — Grape · Snoopy Tokyo Times — Honey Lemon · Snoopy Pastel — Grape Wagashi · Bikini Bottom — Strawberry Daifuku · SpongeBob Moods — Original · Deadpool & Wolverine — Lemon Warabi Mochi · Transformers — Original · Transformers Bumblebee — Grape · Transformers Ukiyoe — Lemon Warabi Mochi · Transformers Autobots — Original · Line Friends — Original · Yellow Sally — Lemon Warabi Mochi · Line Space — Grape Wagashi · Line City — Strawberry Daifuku · Bunny Konbini — Strawberry Daifuku (the can itself prints "BUNNI KONBINY") · Sanrio Cups — no flavor named on the can.
- Each series has 4 designs, except Sanrio Friends, Sanrio Cups, Transformers and Transformers Bumblebee, which have 3.
- "Case of 24 × 330 ml" is printed on the cartons of only these five series: Bunny Konbini, Kuromi Goth, Pochacco, Sanrio Cups, Transformers. Use a case figure only for those; for others write nothing or `[case size to confirm]`.
- Character and franchise names belong to their owners; show them only as the product names above.

**KitKat Japan and ramen**
- Use only the product names in `assets/manifest.json` (`title`), as written. No flavor notes beyond what the manifest gives. Two KitKat items and some images were excluded on purpose; do not look for them elsewhere.

**Draft headlines** (creative lines, not claims; each direction has its own in the direction brief). All headlines are drafts for the owner's approval.

## Honest 3D

There is one front photo per can and no back artwork, so the can viewer limits rotation (about ±32° yaw). Say so in the direction sheet: full 360° rotation needs the manufacturer's flat label files or all-round photos. Never fake a full spin, never mirror artwork. 3D is used for cans only; KitKat bags and ramen packs appear as photographs.

## Motion language (starting values; express them in your direction's character)

- Easing: entrances `cubic-bezier(0.22, 1, 0.36, 1)`; hero moments `cubic-bezier(0.16, 1, 0.3, 1)`; camera-like moves `cubic-bezier(0.65, 0, 0.35, 1)`; exits `cubic-bezier(0.32, 0, 0.67, 0)`. No linear tweens, no bounce, no elastic.
- Durations: hover and press 140–180 ms; reveals 400–600 ms; hero 700–900 ms; large moves 900–1200 ms. Stagger 40–70 ms, total stagger under 300 ms.
- Scroll: native scrolling only (no scroll hijacking, no smooth-scroll library). Scroll-driven values are read in one `requestAnimationFrame` loop and smoothed lightly (lerp about 0.12).
- Reveal text by line with a masked slide, images with a clip-path wipe or a short scale-settle. Not everything moves: body copy, tables and forms stay still.
- `prefers-reduced-motion: reduce`: no parallax, no pinned choreography (the scene becomes static stacked content), no marquee, cross-fades of 150 ms at most.
- Everything readable is visible without JavaScript and without scrolling into view: animate from a visible resting state. Never leave content at `opacity: 0` waiting for an observer.

## Quality rules

- Accessibility: WCAG 2.2 AA. Text contrast at least 4.5:1 (3:1 for 24 px and larger); visible focus rings; everything usable by keyboard; real `<button>`, `<a>`, `<label>`; hit targets at least 44 × 44 px; a pause control for any motion that runs longer than 5 seconds; meaningful alt text for product images.
- Responsive: design 390 px wide as its own composition, not a squeezed desktop. Also check 768 and 1440. No horizontal page scroll.
- Typography: a real scale, `text-wrap: balance` on headings, tabular numbers for data, running text about 60–70 characters wide.
- Not allowed: purple-to-blue gradients, glass cards, emoji as icons, bento grids, a centered hero with two buttons over three feature cards, icon-library clutter, drop shadows on everything, lorem ipsum, stock photos, invented logos.
- Icons: a handful of simple inline SVG strokes at most.

## Technical constraints (the pages are published into a sandboxed viewer)

- Plain HTML, CSS and JavaScript modules. No framework, no build step, no bundler, no npm install.
- Files live in your direction folder: `index.html`, `style.css`, `main.js`. Reference shared things only through these literal relative paths: `shared/...` (the can module, `shared/cans.json`, three.js vendor files) and `assets/...` (images, `assets/manifest.json`). Both are symlinks to the common folders. Write every asset path as a plain literal string so a script can collect the files you use.
- Scripts: only your own files and `shared/` files. No CDN scripts. Fonts: Google Fonts through a `<link>` to fonts.googleapis.com is allowed (use `display=swap` and a real fallback stack); only open-licensed families.
- Images: WebP or PNG only (no AVIF). No remote images. No `<iframe>`, `<object>`, `<embed>`.
- The viewer ignores `alert`, `confirm`, `prompt`, downloads and `window.open`; `mailto:` may not work, so always show the address as text too. A form has nowhere to submit: handle `submit` with `preventDefault()` and show an inline message.
- Only plain `#name` hashes; no query strings.
- `<title>`: a short real name. Directly after it: `<meta name="claude:search" content="...">` with two to four plain sentences describing the page.
- One visual world: set `color-scheme`, the page background and every color explicitly; do not follow the viewer's light or dark theme.

## Files you deliver

- `index.html`, `style.css`, `main.js` in your direction folder.
- `NOTES.md`: fonts used and their licenses; which assets you used; every sentence of copy that is not from the copy deck (there should be almost none beyond headlines); known issues.
- `screenshots/`: desktop 1440 × 900 (hero, scroll scene mid-way, range, catalog, wholesale, direction sheet) and phone 390 × 844 (hero, menu open, catalog, direction sheet).

## How to check your work

Serve the round folder (`python3 -m http.server <free port>` from `design/concepts/round-1/`, in the background; stop it when done) and use the pre-installed Playwright with Chromium (do not run `playwright install`). WebGL in headless Chromium needs software GL: launch with `args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']`. Take screenshots at device scale factor 1, look at them, and iterate at least twice on what you see: spacing, alignment, type rhythm, contrast, overlap, the phone composition. Also check with `reducedMotion: 'reduce'` and with JavaScript disabled that all content is readable, and that there are no console errors.
