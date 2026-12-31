# Round 3 brief: Full Color

A rework of the look, asked for by the owner after the first private preview of the real site.
This round is a clickable mock-up to react to. Nothing in `site/` changes until the owner approves.

## Why

The owner's words on preview 1:

> It looks a bit bland and less colorful. I liked how the Daylight style had a bright and colorful
> style to it. I also liked how the Spotlight style focused on the product. Are you able to use the
> colorful style of the Daylight and use the focus of the products like the Spotlight?

What the screenshots of preview 1 show:

- The walls are dusty pastels. They were made pale so that dark text would pass contrast on them.
- Most of every page sits on beige (Paper `#F4F1EA`). The showcase wall is grey. The footer is beige.
- Products are small. In a tile, four cans fill about a third of the height and the rest is empty wall.
- In several series the wall has the same hue as the cans, so the cans do not stand out.
- On the first screen the can stands on a box and a white placard box sits beside it. Both compete with the can.

## The idea in one sentence

Every screen is one vivid wall with one large product in front of it, and the wall's color is chosen
so that this product stands out against it.

## Sources used

- The owner's two favourites from round 1: Daylight Gallery (color, daylight, rooms) and Spotlight
  (one large product in the middle, everything else small).
- Frontend Design (the published skill text): open with the most characteristic thing in the
  subject's world; spend boldness in one place and keep the rest quiet; one orchestrated motion
  moment; remove one element before finishing. Its list of tired patterns: cream background near
  `#F4F1EA`, fade-and-slide-up on every section, tracked all-caps labels above headings, meta lines
  joined with middle dots, arrows appended to links, monospace for small labels, rows of identical
  rounded cards, tinted near-black.
- Impeccable (the published text of its color, bolder and layout guidance): on pages that persuade,
  color may own large regions; build roles, not a bag of swatches; let the strongest color own a
  deliberate region; never spend the action color on decoration; secondary text on a colored surface
  is derived from that hue, never gray; if every element gets louder the section gets flatter.
- The reference library in the vault (folder 05): drink sites where each flavor recolors the page
  and the can carries the picture (Dialed, YAAS, Ciao, DONE Drinks' colorful footer), and the Apple
  teardown (one accent for action; the first screen is recomposed for the phone, not shrunk).

## Colors

Named colors:

| Name | Hex | Role |
|---|---|---|
| White | `#FFFFFF` | The ground of every page section that is not a wall. Replaces Paper. |
| Ink | `#14130F` | Text, and the one action color: every primary button is Ink with white text. |
| Graphite | `#5B584F` | Secondary text on White only. Never on a wall. |
| Line | `#E4E1D8` | Hairlines on White only. |
| MITIN Green | `#075543` | The footer's ground and the logo. Not a button color any more. |
| MITIN Orange | `#E8804F` | Only inside the logo. |

Wall colors: ten families, each in two strengths. They are generated and contrast-checked; the
values live in `full-color/palette.css` (and `palette.json`) and are not to be edited by hand.

| Family | Bright | Bold |
|---|---|---|
| coral | `#FFA094` | `#FF5A4D` |
| tangerine | `#FFB877` | `#FF8A1F` |
| yellow | `#FFE25C` | `#FFD60A` |
| lime | `#CDEE58` | `#B4E01F` |
| green | `#86E9A6` | `#23CE74` |
| aqua | `#6FE3EC` | `#12C4D3` |
| sky | `#8FD0FF` | `#2D9CFF` |
| periwinkle | `#AAB9FF` | `#5060F8` |
| violet | `#D2ACFF` | `#914AF4` |
| pink | `#FF9CC8` | `#FF4D9E` |

Each family carries five roles, set as custom properties wherever a wall is painted:

- `--room` the wall.
- `--on` text and controls on the wall: Ink or White, whichever reads better (at least 7:1 in
  Bright, at least 4.5:1 in Bold).
- `--deep` the big lettering on the wall (at least 4.5:1 in Bright; at least 3:1 in Bold, where it
  is used for large type only).
- `--soft` the light behind a product.
- `--floor` the darker band or shadow tone under a product.

Which product gets which family is in `palette.css` as `[data-room=<id>]` rules: all 24 High Up
series, the ten KitKat products and the eight ramen products. A family was chosen for each so that
the product stands out against it, and neighbours in a list are never alike. A wall that belongs to
no product uses a family class (`.c-violet` and so on).

The owner chooses between the two strengths. The mock-up shows both: `html[data-strength=bold]`
switches every wall at once.

## Type

Unchanged faces, used harder.

- Bricolage Grotesque, weight 800, letter-spacing about -0.045em, line height about 0.9: the tagline
  and the wall lettering. Weight 600 to 700: headings.
- Hanken Grotesk 400, 500, 600: everything else.
- Running text never under 16 px, small print never under 15 px.
- No all-caps labels above headings, no monospace, no meta lines joined with dots. The tagline is in
  capitals because that is how MITIN writes it: `MEETING HAPPINESS!`
- The fonts are local files in `full-color/fonts/`. No font or script is loaded from another host.

## The first screen

Desktop and laptop:

```
+--------------------------------------------------------------------------------+
| [M] MITIN          Products  Brands  About  Wholesale    Inquiry list 0  [Start]|
|                                                                                |
|                    M E E T I N G   H A P P I N E S S !      (one line, --deep) |
|                              +-----------+                                     |
|                              |           |                                     |
|   o o o o                    |           |                                     |
|   Kuromi Goth                |    CAN    |        MITIN imports snacks and     |
|   Flavor  Grape Wagashi      |           |        drinks and supplies stores...|
|   Size    330 ml             |           |        [Start an inquiry]  Browse   |
|   See this series            +-----------+                                     |
|                                []  []  []  []   (the designs of this series)   |
+--------------------------------------------------------------------------------+
```

Phone:

```
+----------------------+
| [M] MITIN  List  Menu|
| MEETING              |
| HAPPINESS!           |
|       +------+       |
|       | CAN  |       |
|       +------+       |
|      [] [] [] []     |
| o o o o              |
| Kuromi Goth          |
| [Start an inquiry]   |
+----------------------+
```

- The whole first screen is the wall, in `--room`. Behind the can a wide soft light in `--soft`;
  under it a soft shadow on the wall. No box under the can and no white box beside it.
- The can is the largest thing on the screen: at least 56% of the screen's height on desktop, at
  least 42% on a phone.
- The tagline is one line across the top on wide screens and two lines on a phone. Every letter
  stays readable: the can may cover at most the lowest fifth of the letters, and on a phone nothing.
- The facts of the series sit on the wall as plain text at the lower left; the sentence and the two
  actions at the lower right. On a phone they follow under the can.
- The series switcher is a row of round color dots, each in its series' wall color, with the
  series' name as its accessible name and a visible name next to the row for the chosen one.
- The designs of the series are small cans under the big one.
- The logo mark sits on a small white square so it reads on any wall.
- Choosing another series is the one motion moment: the wall changes color, the can is replaced,
  the lettering follows. Nothing else on the site animates in on scroll except the existing exhibit
  scene.

## The rest of Home

- Exhibit scene (the scroll scene after the first screen): stays, on the full wall color. The
  series' name as wall lettering in `--deep`; captions as plain text on the wall, no white boxes.
- The collection: White ground, Ink heading. Every tile is a full wall in its own color with a
  `--floor` band; the products fill at least 62% of the tile's height and may overlap each other;
  the name and one fact sit under the tile in Ink on White.
- Showcase: a full-width vivid wall; lettering in `--deep`; large cans; changing the city changes
  the wall color between four clearly different families.
- Wholesale invitation: a full-width wall in a strong family, the carton large.
- Brands: White ground, quiet.
- Footer: MITIN Green ground, white text, the logo on its white square, the tagline set large.

## Other pages

- A series page: the same composition as the first screen, with the series' name in place of the
  tagline. "All designs" row on the same wall color with a `--floor` band. The neighbours at the
  bottom are two walls in their own colors.
- Products: White ground and quiet controls; the color comes from the tiles alone.
- Wholesale, About, Contact: each opens on its wall. Forms and long text sit on White.
- Inquiry list drawer and phone menu: White ground, Ink text; the phone menu may take the current
  wall color.

## What does not change

- Every behaviour of the round 2 mock-up: navigation, the inquiry list, the 3D can with its still
  picture fallback, the series switcher, the design switcher, the exhibit scene with "Skip this
  scene", reduced motion, keyboard use, focus that can be seen on every wall.
- The facts and the wording. Nothing is added about a product. No prices, no cart.
- Square corners. Targets at least 44 px. No sideways scrolling from 320 px up.
- Inquiries go to customerservice@mitinusa.com. Faire is linked, never imitated.

## What the owner is asked after seeing it

1. Bright or Bold.
2. Whether the first screen, with the product this large and the tagline above it, is right.
