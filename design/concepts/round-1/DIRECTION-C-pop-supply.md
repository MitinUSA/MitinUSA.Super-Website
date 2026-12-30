# Direction C — Pop Supply

**One line:** the snack aisle turned up to full volume. Full-bleed color fields taken from the packaging, giant condensed type and sticker-style labels, held together by a strict grid.

**Why it could be right for MITIN:** it is the most memorable and the most "snack": it matches the energy of character cans and Japanese KitKat flavors, it photographs well for social sharing, and no competitor distributor site looks like it. Consumers will love it.

**The risk to be honest about:** saturated color can fight busy packaging, so each product sits on a single flat field chosen for it; it reads less "corporate" to a cautious buyer; it needs discipline (one field color per screen, one type family doing the shouting) or it becomes noise.

## Color

| Token | Hex | Use |
|---|---|---|
| Milk | `#FFF8EA` | light sections, text on blue |
| Black | `#101014` | text, the primary button |
| Soda Blue | `#2447F9` | field (hero default) |
| Yuzu | `#FFD534` | field |
| Strawberry | `#FF5A4E` | field |
| Melon | `#19C28A` | field |

Rules: one field color per screen-height. Text on Yuzu, Strawberry and Melon is Black; text on Soda Blue is Milk. Measure and print every pair's contrast in the direction sheet and adjust a field's lightness if a pair fails 4.5:1. Flat color only: no gradients, no shadows except the can's contact shadow, no outlines on cards.

Each series is assigned the field that flatters it (use `dominant_colors` in the manifest and pick the field that contrasts with the can, never one that matches it).

## Type

- Display: **Anybody** (variable, Google Fonts) at condensed width (about 60–75), weight 800–900, UPPERCASE, leading 0.82–0.86, used at poster scale so two lines fill the screen width.
- Stickers and small labels: **Anybody** at expanded width (about 125–150), weight 700, uppercase, 12–13 px, on pill shapes.
- Text: **Figtree** 400, 500 and 600, 17–18 px.

## Hero

Full-bleed Soda Blue. The headline **"SHELF-READY HAPPINESS"** in Milk fills the width on two lines. The can stands in front of the headline at center, slightly rolled (about 6°), overlapping the letters. Three sticker pills sit around it at small angles: `330 ML`, `PRODUCT OF TAIWAN`, and the series flavor (and `CASE OF 24` only for a series where the copy deck allows it). A Black "Start an inquiry" pill and a text link sit under the headline. The series switcher is a row of round color buttons; choosing one repaints the whole field with a circular wipe that grows from the button (clip-path circle, about 700 ms, hero curve), cross-fades the can artwork and updates the stickers.

At the bottom edge: a slow marquee of the brand names (High Up · Carry Carry · KitKat Japan · Heart · Vita Jalkton · Lay's Thai) with a visible pause button; it does not run under reduced motion.

Hero series (all four have a complete, undamaged set of four cans in `assets/cans/`), each with the field that contrasts with it: **SpongeBob Moods** on Soda Blue (default), **Line Space** (navy cans) on Yuzu, **Hangyodon** (aqua cans) on Strawberry, **Kuromi Goth** (black and lilac cans) on Melon; Kuromi Goth is the only one of the four where the `CASE OF 24` sticker is allowed. Use only these four in the hero and scroll scene.

Lighting rig: `pop`.

## Pinned scroll scene

The can stays in view while the field color changes in hard, full-screen wipes at each caption (blue to yellow to strawberry), and the can turns about 20° each way. Each caption is one giant condensed word or short phrase with a small factual line beneath (flavor as printed; 330 ml can, product of Taiwan; four designs). Under reduced motion: three stacked color blocks with a still can.

## Range and series showcase

Sections stack like cards: each new color block slides up over the previous one with a large rounded top edge, which gives depth without shadows. "The range" is a parade: cans standing on a common baseline across a horizontal snap row, each on its own color tile; hover or focus lifts the can 10 px with no bounce. KitKat Japan and Ramen are two large cut-out tiles on Yuzu and Strawberry.

## Catalog sample

Filter chips as large sticker pills. Cards are flat color tiles with the product cut-out, name in condensed display, one line of text and a Black "Add to inquiry list" pill. The inquiry list is a Milk drawer.

## Navigation

A floating Milk pill at the top with the full-color logo, Black links and a Black "Start an inquiry" pill. Phone: the menu opens as a full-screen Yuzu sheet with giant condensed links, one per line.

## Motion character

Snappy and confident. 300–500 ms with the hero curve; color changes are wipes, not fades; stickers arrive with a small rotation settle (no overshoot). Fast in, soft out. Nothing loops except the marquee, which can be paused.
