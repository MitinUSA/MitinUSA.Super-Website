# Direction C, Pop Supply: notes

## Fonts
- Anybody (variable, width 50 to 150) and Figtree. Both are SIL Open Font License, loaded from Google Fonts.
- Fallbacks: Impact / Arial Narrow and Helvetica Neue / Arial. Headline sizes are refitted if the fallback is used.

## Assets
- Cans: the four hero series (all four designs each, in the hero and scroll scene), Line City 1 to 4, and one can each from the 12 series in the range row. Catalog: kuromi-goth-2, hangyodon-4, snoopy-tokyo-times-4, pochacco-2.
- KitKat 02, 03, 04, 10. Ramen 03, 04, 05, 06. Carton: Pochacco. Logo: mark and full.
- 3D: `shared/can.js` with `assets/cans/cans.json`, one viewer, `pop` lighting, idle drift off.

## Copy that is not from the copy deck (drafts for approval)
- Headlines: "Shelf-ready happiness" (direction file), "The range", "Fill the list", "Let's stock your shelves", "330 ml", "4 designs".
- "Snacks and drinks imported for stores across the United States and Canada." (condensed from the About text)
- "The flavor of the High Up [series] can." "One can of High Up. Product of Taiwan." "[Series] comes in four can designs."
- "12 High Up series shown here, each with its own can designs."
- "High Up Line City. Strawberry Daifuku, four can designs." City names Tokyo, London, Hawaii, New York are read from the cans.
- "Collect products, then send one inquiry. This is a sample of 12."
- "Tell us about your store and what you would like to carry." "Write to us at" "Order wholesale on Faire at"
- "Nothing on the list yet. You can still write to us." "Nothing here yet. Add products from the range or the catalog." "No prices and no checkout. Your list goes along with one inquiry."
- "Prototype form. It does not send anything." Field errors, the message after pressing Send inquiry, and "The exact form of the tagline is to be confirmed with MITIN."
- Button and link labels, and all text in the direction sheet.

## Final colors
Milk #FFF8EA, Black #101014, Soda Blue #2447F9, Yuzu #FFD534, Strawberry #FF5A4E, Melon #19C28A. No field was adjusted.
Milk on Soda Blue 5.94, Black on Yuzu 13.40, on Strawberry 6.17, on Melon 8.25, on Milk 17.96.

## Known issues
- Frame rate was not measured on a real GPU. Tested in headless Chromium with software rendering only.
- KitKat Melon and Cookies & Cream cut-outs are 405 and 326 px wide and look soft on high-density screens. Duo Matcha and Caramel Pudding are advertising squares.
- On tablet and very small phone widths, "ML" in the scroll scene reaches the font's widest setting and stops short of the right margin.
- Without JavaScript the phone has no menu button; the inquiry button takes its place.
- On screens under 600 px tall the scroll scene is shown as still blocks.
- "About" and "Brands" jump to the footer because the concept has no separate pages.
