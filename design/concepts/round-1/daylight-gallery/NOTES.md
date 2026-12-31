# Direction B, Daylight Gallery: notes

Concept prototype, round 1. Static files, no build step. Serve `design/concepts/round-1/` and open `daylight-gallery/index.html`.

## Fonts
- Bricolage Grotesque (display) and Hanken Grotesk (text), both SIL Open Font License 1.1, loaded from Google Fonts with `display=swap`. System sans-serif fallbacks.

## Assets used
- 3D can: `shared/can.js` with `assets/cans/cans.json`; series Snoopy Pastel, Line Friends, Hangyodon, Kuromi Goth (designs 1 to 4 each).
- Line-ups: pochacco, bikini-bottom, line-space, yellow-sally, snoopy-tokyo-times, transformers-autobots. One photo each, cut into four quarters with CSS so the cans can ease apart.
- Single cans: line-city-1 to 4, pochacco-1, bikini-bottom-2, line-space-2, snoopy-tokyo-times-4, transformers-autobots-4, yellow-sally-2.
- KitKat 01, 02, 03, 12. Ramen 01, 04, 05, 06, 08. Carton kuromi-goth. Logo mark and full logo.

## Copy that is not from the copy deck
Drafts for the owner:
- "Meeting happiness, by the case." and "The collection" (direction brief), "The catalog", "Bring the collection to your shelves."
- "A sample of twelve. Collect what interests you, then send one inquiry."
- "Flavor as printed on the can" (only "Flavor" for Line Friends, whose can front names no flavor), "Four designs in the [series] series. Choose one below the can."

Interface text: Browse the range; Add to inquiry list / On your list / Add / Added; "Nothing collected yet. Add products from the catalog" (drawer adds: "and they will wait here until you send one inquiry."); Continue to the inquiry; Check my inquiry; field labels, "Enter your name / business name / email address.", "Enter an email address like name@shop.com."; "This is a prototype. The form does not send anything. To reach MITIN now, write to the email address on this page."; "The inquiry is complete, with N products on the list. Nothing was sent: this is a prototype."; Previous, Next, Remove, View list, Close, Menu.

Footer small print: "Character and franchise names belong to their owners and appear here only as product names. Concept prototype, not the final website."

The direction sheet is documentation for the owner; all its sentences are ours.

Three KitKat and ramen names in the range captions are shortened to fit (for example "Duo Matcha").

## Decisions that differ from the direction brief
- Room colors use a stronger mix than 18 to 24 percent (roughly 40 to 60). At the lower value the Snoopy and Hangyodon rooms were almost the same color.
- Each room also has one dark lettering color taken from its cans, used only for the large series name on the wall.
- Added: a plinth that carries the design thumbnails and series switcher, and a flat patch of window light on the wall.
- The can turns from -20 to +20 degrees (limit given by the project director), not 22.
- The can does not drift when idle, so no pause control is needed.
- Bikini Bottom, Line City and others: case size left as "[case size to confirm]".

## Known issues
- Screenshots use software rendering. Frame rate on a real graphics chip is not measured.
- Can photos are about 690 px tall, so the can is slightly soft on high-density desktop screens.
- KitKat images are Japanese advertising squares, shown framed; Kit Kat 02 is scaled up 3 percent to hide a black border in the source.
- On phones the small "Concept prototype" tag can cover a line of text at the bottom edge while scrolling.
- Without JavaScript the series buttons, filters and inquiry list do nothing; all content is readable.
