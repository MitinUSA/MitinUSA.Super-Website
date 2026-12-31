# Round 2: the main pages in the Daylight Gallery direction

## Why

The owner chose direction B, Daylight Gallery, from a one-page prototype of the home page. The rest
of the site so far exists only as a written design. The owner judges by looking, not by reading, so
this round shows the other main pages as a clickable mock-up before the written design is approved.

This is a **mock-up for the owner's eyes**, not the website. Code quality may be plain; the look
must be polished, because the look is what is being judged.

## Read first

- The chosen prototype: `design/concepts/round-1/daylight-gallery/` (`index.html`, `style.css`,
  `main.js`, `NOTES.md`). Its visual language was chosen. Keep it exactly: colors, type, the room,
  the plinth, the placard, the wall lettering, the repaint.
- The written design: `docs/superpowers/specs/2026-12-31-mitin-site-design.md`, sections 4.1 to 4.9
  and 4.11. Where this brief and that document differ, the document wins; say so in your notes.
- The 3D viewer: `design/concepts/round-1/shared/can.js` and its `README.md`. Reuse it unchanged.
- Pictures: `design/concepts/round-1/assets/` (`cans/`, `lineups/`, `cartons/`, `kitkat/`, `ramen/`,
  `brand/`, `manifest.json`). Use only these. Six more clean can cut-outs are in
  `design/source-originals/cans-recovered/`; do not use them in this round.

## What to build

Folder: `design/concepts/round-2/daylight-gallery/`. Start by copying the round 1 prototype's three
files into it. Link pictures and the viewer the same way round 1 does (`assets` and `shared`
symlinks to `../../round-1/assets` and `../../round-1/shared`). Never edit anything in `round-1/`.

**One HTML file, several views, switched by the address hash.** The preview viewer only supports a
plain `#name` in the address, so each view has a name made of lower-case letters, digits and
hyphens. Show the view named in `location.hash` on load and on `hashchange`; no hash means home.
Moving between views scrolls to the top, moves the room and top-bar color to the new view's color
(about 300 ms cross-fade; instant with reduced motion) and moves keyboard focus to the view's h1.
Do not use these names: settings, sidebar, customize, upgrade, downloads, or anything starting
`comment-`.

| View | Hash | What it shows (design section) |
|---|---|---|
| Home | `#home` | The round 1 page with the changes listed below (4.4 Home) |
| Products | `#products` | The whole catalog: intro, tabs (All, High Up, KitKat Japan, Ramen), and two views of the same list, "Explore" (picture cards) and "Buyer list" (dense rows). High Up is listed by series, each card showing all its designs. Every card and row has "Add to inquiry list". Quiet: no 3D, no scroll-locked scene (4.4) |
| One series | `#series-hangyodon`, `#series-kuromi-goth`, `#series-snoopy-pastel`, `#series-line-friends`, `#series-pochacco` | The room in that series' color, the can in 3D on its plinth with a thumbnail per design, the placard, then the lineup photo, the carton if a picture exists, "Add this series to the inquiry list", and previous/next series links (4.4). Pochacco has clean cut-outs for only some designs: use it to show the second state in the table in 4.4 (a still picture cut from the lineup photo in place of the 3D can for the other designs) |
| Wholesale | `#wholesale` | How to order (Faire link, or send an inquiry), the inquiry list, and the form (name, business name, email, message). Two buttons: "Send by email" (a `mailto:` link to customerservice@mitinusa.com with subject and the list filled in) and "Copy the inquiry". The page says plainly that the first opens the visitor's email app; nothing ever says "sent". The address is also shown as text (4.7) |
| About | `#about` | Short. Use only these facts, which are the owner's own: MITIN imports snacks and drinks from Taiwan, Japan, South Korea, Thailand and other countries; it is based in Portland, Oregon; it distributes across the United States and Canada. No history, numbers, team, awards or claims |
| Contact | `#contact` | The "Write to us" section: the address as a link and as text, a "Copy address" button, the Faire link, and the same form without the inquiry list (4.7) |

**Changes to the home view**

- The name is **MITIN** everywhere. Remove "MITIN USA" and "MITIN Trading" from visible text.
- The hero headline is the tagline, exactly: `MEETING HAPPINESS!` (capitals, exclamation mark).
  Refit the headline's size and line breaks so it looks intended on desktop and phone.
- Top bar: logo mark and "MITIN", Products, Brands, About, Wholesale, "Inquiry list" with a count,
  and a "Start an inquiry" button; on phones: logo, "List" with a count, "Menu" (4.5). Brands goes
  to the brands part of the home view.
- The catalog sample and the form on the home page shrink to short invitations that lead to
  `#products` and `#wholesale`. Keep the hero, the one scroll-locked exhibit, the collection,
  the showcase, brands, the wholesale invitation and the footer (4.4).
- Footer: navigation, the email address, Faire, the trademark notice for character names, a line
  "Privacy notice: not part of this preview", and the tagline beside the logo.
- Remove the "direction sheet" section at the bottom.

**Everywhere**

- The inquiry list is one shared drawer, kept in `localStorage` (key `mitin.preview.inquiry.v1`,
  with try/catch so the page still works without storage). One line is one series or one product;
  no quantities.
- One 3D viewer at a time (one WebGL context). A still picture shows first; if WebGL is missing or
  the visitor prefers reduced motion, the still stays and the thumbnails still work. Buttons do
  everything dragging does. The can never turns by itself.
- Motion as in 4.3: rise 24 px and fade, about 600 ms on home and 400 ms or less elsewhere, played
  once; the browser's own scrolling.
- Phone layouts as in 4.8, designed on purpose.
- Square corners on rooms, plinths and placards; buttons and links at least 44 px tall; visible
  keyboard focus; every form field has a stable `id` and a label.
- A small fixed tag: "Preview. Wording and product facts are drafts." It must not cover content.
- With JavaScript off, the home view's text, pictures and links are still readable.

## Truth rules (these matter more than polish)

- Use only products, names, flavors, sizes and pictures that are already in the round 1 prototype
  or in `assets/manifest.json`. Add no product, no fact, no claim, no price, no stock, no badge, no
  statistic, no testimonial, no "exclusive" or "official".
- Where a fact is unknown, leave it out. A small "to confirm" tag is allowed only where round 1
  already had one.
- Keep unusual spellings exactly as they are in the source.
- Every sentence you write that is not in round 1 is a draft: list them all in `NOTES.md`.
- No stock photos, no generated pictures, no remote images, no analytics, no outside scripts.
  Fonts: the same Google Fonts link as round 1 is allowed.

## Checks before you hand back

Serve `design/concepts/round-2/` over http and use the installed Playwright (never run
`playwright install`; for WebGL launch Chromium with
`--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`).

- Every view at 1440x900, at 1366x620 (a short laptop window) and at 390x844: no console errors,
  no sideways scrolling, nothing overlapping or cut off, the can clear of the top bar.
- Series switch on home; design thumbnails; add to list from three different places; the drawer;
  the count surviving a reload; every nav link; previous/next series; the Explore/Buyer list
  toggle and the tabs; "Copy the inquiry".
- Reduced motion emulated; WebGL disabled (launch without the flags and with `--disable-gpu`);
  JavaScript disabled for the home view.
- Look at your own screenshots critically, as an art director would, and fix what looks careless:
  spacing, alignment, awkward line breaks, crowded phone layouts.
- Save final screenshots of every view at the three sizes in `daylight-gallery/screenshots/`.

## Rules

- Work only inside `design/concepts/round-2/`. Everything else is read-only.
- No git commands that change anything. No installs of any kind. No network except the Google
  Fonts link the page itself uses. No accounts, nothing that costs money.
- Stop every server you start, by process id. Stop nothing you did not start.
- Use absolute paths in shell commands.

## Hand back

`NOTES.md` in the folder: what each view contains, every draft sentence, every place you departed
from the written design and why, known issues. Then a summary under 400 words as your final
message: what works, what you could not check, what you would fix next.
