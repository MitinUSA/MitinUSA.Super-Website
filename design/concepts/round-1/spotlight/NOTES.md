# Direction A, Spotlight: notes

Concept prototype, round 1. Serve `design/concepts/round-1/` over http and open `/spotlight/index.html`.

## Fonts
- Archivo (variable: width and weight) and Geist Mono, both from Google Fonts, both SIL Open Font License 1.1.

## Assets
- `assets/brand/logo-mark.png`, `logo-full.png`
- `assets/cans/cans.json`; `spongebob-moods-1..4`, `hangyodon-1..4`, `kuromi-goth-1..4`, `transformers-autobots-1..4` (hero, scroll scene); `line-city-1..4` (showcase); `pochacco-1`, `snoopy-pastel-3`, `bunny-konbini-2`, `deadpool-wolverine-4`, `yellow-sally-1` (catalog)
- `assets/lineups/`: snoopy-tokyo-times, bikini-bottom, kuromi-goth, bunny-konbini, line-space, deadpool-wolverine, hangyodon, pochacco, yellow-sally, snoopy-pastel, transformers-ukiyoe, line-friends
- `assets/kitkat/`: kitkat-03, 04, 10. `assets/ramen/`: ramen-01, 04, 05, 08
- `shared/can.js` with its two vendor files, loaded by the module itself

## Copy that is not from the copy deck
All of it is a draft for the owner.
- Headlines: "Build your inquiry list", "Tell us what you'd like to stock.", "The range"
- "Collect the products you want to ask about, then send one inquiry. This sample shows twelve."
- "Send one inquiry for everything on your list, or write to us directly."
- "A dash means the figure is still open: [to confirm with MITIN]."
- Form: "This is a prototype. The form does not send anything.", "Nothing added yet. Choose products or just write a message.", "The form works, but nothing was sent. This is a prototype. To reach MITIN now, write to customerservice@mitinusa.com.", three field error lines
- Footer: "Character and franchise names belong to their owners and appear here only as product names. Concept prototype, not the live site."
- Hero line, reworded from the company text: "Snacks and drinks imported from Taiwan, Japan, South Korea, Thailand and other countries, for stores across the United States and Canada."
- Labels: "Flavor, as printed", "The can", "Four designs", city names under the Line City cans, button and link labels
- The whole direction sheet

## Departures from the art direction
- The can turns from -14 to +20 degrees, not +24 (project director's limit).
- A trace of the series light falls on the giant headline near the can. The brief says series light is never used on text; this is one line of code to remove (`.headline span`).
- Each light falls off to a deeper tone of its hue (`fall` in `main.js`). Plain yellow fading to black looked olive.
- No idle drift. The can responds to the pointer instead, so nothing moves on its own for more than 5 seconds.
- Range cards show the lineup photo as two rows of two, so the cans are large enough in a tall card.

## Known issues
- The can hides the "n" and part of the "e" of "happiness" on desktop.
- KitKat Melon and Cookies & Cream photos are only 405 and 326 px wide and look soft on high-density screens.
- Rail cards are series, catalog rows are products; both add the same list entry.
- The inquiry list is not kept after a reload.
- Checked only in Chromium with software WebGL. Frame rate on real hardware, Safari and Firefox are unchecked.
