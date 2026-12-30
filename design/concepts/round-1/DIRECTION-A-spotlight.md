# Direction A — Spotlight

**One line:** a product-launch film in a browser. A bare, near-black studio stage where each can is lit like a jewel and all the color on the page comes from the products themselves.

**Not to be confused with the old preview site:** that site used a night-market theme (stalls, shutters, bulb signs, a prize wall, "Tonight's picks"). None of that appears here: no stalls, no signs, no bulbs, no night-time wording. This is a studio stage, like a product photograph that moves.

**Why it could be right for MITIN:** the packaging is loud and multi-colored. On black, nothing competes with it. It is the most cinematic of the three and the closest to the "Apple Pro page" feeling.

**The risk to be honest about:** MITIN's logo uses a deep green that almost disappears on black, so the mark must sit on a light "label" chip; long buyer lists are harder to read on dark; it is the least "friendly snack" of the three.

## Color

| Token | Hex | Use |
|---|---|---|
| Ink | `#0B0A0D` | page background |
| Coal | `#15131A` | raised surfaces, cards, list rows |
| Ash | `#2B2832` | hairlines, dividers |
| Bone | `#F3EFE7` | primary text and the giant headline |
| Fog | `#A9A4B0` | secondary text |
| Persimmon | `#F08A4B` | the only interface accent: primary button, focus ring, active state. Derived from the orange in MITIN's logo, lifted for dark. |
| Series light | from `manifest.json` `dominant_colors` | used ONLY as light: a large soft glow behind the can and a faint floor reflection. Never for text or controls. |

Measure and print the contrast of Bone, Fog and Persimmon on Ink and Coal in the direction sheet. No gradients except the light glows. No pure black, no pure white.

## Type

- Display: **Archivo** (variable, Google Fonts) at width 125 (expanded), weight 600–800, sentence case, tracking about −0.02em, leading 0.9–0.95. Used very large and sparingly.
- Text: **Archivo** at width 100, weight 400 and 500, 17–18 px body.
- Data: **Geist Mono** (Google Fonts) for product specs, case data and small labels, uppercase with +0.04em tracking at 12–13 px. Specs read like a film slate: `HIGH UP · KUROMI GOTH · GRAPE WAGASHI · 330 ML · CASE OF 24`.

## Hero

Full viewport, Ink. The headline **"Meeting happiness"** is set enormous in Bone (clamp to roughly 11–12vw) and sits BEHIND the can: the can occludes part of the letters, so type and product share one space. The can stands right of center at rest (yaw about −14°), on a barely visible floor with the series glow pooling under it. Bottom left: the mono spec line and the series switcher as four small round swatches in each series' light color (with the series name as accessible text and a visible label for the current one). Bottom right: "Start an inquiry" (Persimmon pill) and a quiet text link "Browse the range". Switching series cross-fades the artwork (`controller.setCan`), eases the glow to the new color over about 900 ms and swaps the spec line with a masked slide.

Hero series (all four have a complete, undamaged set of four cans in `assets/cans/`): **SpongeBob Moods** (default: yellow against black), **Hangyodon** (aqua), **Kuromi Goth** (a black and lilac set: the black cans need the rim light to separate, which is exactly the point of the dark rig; it is also the only one of the four where "Case of 24" is verified), **Transformers Autobots** (orange and steel). Use only these four in the hero and scroll scene.

Lighting rig: `dark`.

## Pinned scroll scene

As the hero scrolls away the can travels left and slightly down, grows, and turns from −14° to about +24°, while three short captions arrive on the right, one at a time, each a mono label plus one sentence: flavor as printed; 330 ml can, product of Taiwan; four designs in the series (show the four small cans). The glow dims between captions and returns. Under reduced motion this is a static two-column block.

## Range and series showcase

"The range" is a horizontal snap rail of tall dark cards (Coal), one per series, each with its own faint glow, the four cans from the lineup image, the series name in display type and a mono line. Hover or focus: the cans rise 8 px and the glow strengthens (160 ms in, 400 ms out). Previous and Next buttons and arrow keys move the rail. KitKat Japan and Ramen are two wide feature tiles below, photographs on Coal with a soft vignette, no glow.

## Catalog sample

Default view: Buyer list. Rows on Coal with a small thumbnail, name in Bone, mono columns (family, flavor, size, case), and an "Add" button that becomes "Added". A toggle switches to Explore cards. The inquiry tray is a thin bar that slides up from the bottom edge with the count.

## Navigation

A slim top bar that condenses into a floating pill with a blurred Ink backdrop after the hero. The MITIN mark sits on a small Bone rounded-square chip, like a product label, so its original colors stay correct. Phone: a floating bar anchored at the BOTTOM of the screen (thumb zone) with Menu, the mark and the inquiry counter; the menu opens as a full-height sheet rising from the bottom with very large display links.

## Motion character

Slow, weighty, cinematic. Entrances 700–900 ms with the hero curve, 60 ms stagger; glow changes 900 ms; hover 160 ms. Light, not layout, does most of the moving.
