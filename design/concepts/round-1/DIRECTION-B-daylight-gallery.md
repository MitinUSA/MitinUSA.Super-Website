# Direction B — Daylight Gallery

**One line:** a gallery for snacks. Warm white walls, generous space and museum-label typography; the products are the exhibits, and each series quietly re-colors the room it hangs in.

**Why it could be right for MITIN:** it is the calmest and most trustworthy of the three, which suits wholesale buyers; busy, multi-colored packaging looks best with air around it; MITIN's own logo colors (deep green, orange) work on it unchanged; long catalog lists stay easy to read. It is the closest to Apple's light product pages in restraint.

**The risk to be honest about:** done lazily, a light minimal page is the most ordinary of the three. It only earns "expensive" through precision: spacing, type, the quality of the 3D light and the room-color transitions. It has the least instant spectacle.

## Color

| Token | Hex | Use |
|---|---|---|
| Paper | `#F4F1EA` | page background (the gallery wall) |
| Chalk | `#FBFAF6` | raised surfaces, the placard |
| Ink | `#14130F` | text |
| Graphite | `#5B584F` | secondary text |
| Line | `#D8D3C6` | hairlines |
| MITIN Green | `#075543` | the only interface accent: primary button, links, focus ring. Sampled from the logo. |
| Room color | per series | a muted tint: the series' dominant color mixed about 18–24% into Paper. It fills the whole section behind the current exhibit and cross-fades (about 800 ms) when the series changes. Text on it must still pass 4.5:1, so compute it and check. |

No gradients. No pure white, no pure black. The orange of the logo appears only inside the logo.

## Type

- Display: **Bricolage Grotesque** (variable, Google Fonts), optical size high, weight 600, sentence case, tracking about −0.035em, leading 0.95. A sturdy, slightly idiosyncratic grotesque; deliberately not a thin serif.
- Text: **Hanken Grotesk** 400 and 500, 17–18 px.
- Placards: museum-label format in Hanken Grotesk: first line medium weight, following lines regular in Graphite, tabular numbers. Example:
  > **High Up — Pochacco**
  > Ramune sparkling water, Original
  > 330 ml can · Case of 24 · Product of Taiwan

## Hero

Paper, lots of air. Left: the headline **"Meeting happiness, by the case."** in Ink (large but not shouting, about 6–7vw), one factual sentence beneath it (from the copy deck: where MITIN imports from and who it supplies), then "Start an inquiry" (MITIN Green) and a text link "Browse the range". Right: one can on a soft grounded shadow, like an object on a plinth, with its placard set beside it at caption size and a thin leader line. Under the can, a small rail of the series' four designs as thumbnails; choosing one swaps the artwork. A series switcher (3 or 4 series, text buttons like wall labels) changes the artwork and the room color together.

Hero series (all four have a complete, undamaged set of four cans in `assets/cans/`, and their colors differ enough that the room visibly changes): **Snoopy Pastel** (default), **Hangyodon** (aqua), **Kuromi Goth** (lilac; the only one of the four where "Case of 24" is verified, so the placard example above must only show "Case of 24" for it), **Line Friends** (warm yellow and pink). Use only these four in the hero and scroll scene. Replace the Pochacco placard example with a real one from these series.

Lighting rig: `light`.

## Pinned scroll scene

"The exhibit": the can stays centered in the viewport while it turns slowly from about −22° to +22° across the scroll and three placards pass on alternating sides (flavor as printed; 330 ml can, product of Taiwan; the designs in the series). A thin progress line at the edge shows position. Under reduced motion the placards simply stack beside a still can.

## Range and series showcase

"The collection": a spacious wall grid. Each series is a tile in its own room color with the lineup photograph and a placard-style caption below. Hover or focus: the four cans ease apart by a few pixels and the caption's leader line extends (160 ms in, 400 ms out). Images arrive with a clip-path wipe, not a fade. KitKat Japan and Ramen are shown as two framed "rooms" with a different, neutral room color.

## Catalog sample

Filter chips (All, High Up, KitKat Japan, Ramen) styled as plain text tabs with an underline that slides between them. Grid and list toggle. Cards are quiet: image on a room-color field, name, one caption line, and "Add to inquiry list". The inquiry list opens as a side drawer on Chalk.

## Navigation

A classic top bar on Paper: full logo left, links centered, the green "Start an inquiry" button and the list counter right; a hairline appears once the page scrolls. Phone: a full-screen sheet with a large display-type link list that staggers in, the contact line at the bottom.

## Motion character

Quiet and exact. Reveals 400–600 ms with the entrance curve, 50 ms stagger; room color 800 ms; hover 160 ms. Movement is small and precise; the pleasure is in the timing and the stillness between moves.
