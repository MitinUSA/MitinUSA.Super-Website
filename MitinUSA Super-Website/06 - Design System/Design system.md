---
type: design
status: built
updated: 2027-01-01
---

# Design system

This is the design system of the website as it is built, in the look the owner approved on 31 December 2026: "Full Color", in the Bright strength (decisions D-020 and D-021 in the decision log). It replaces the pale "Daylight Gallery" system of the first preview, which the owner found "a bit bland and less colorful".

The same values can be seen on the style guide, a page that only the preview has. If this note and the site ever differ, the site is right. The full reasoning is in the design document, `docs/superpowers/specs/2026-12-31-mitin-site-design.md`, sections 4.1 to 4.3.

## The idea

Every screen is one vivid wall with one large product in front of it. The wall's color is chosen so that the product stands out against it.

- **The wall** is a flat, vivid color, with a wide soft light behind the product and a soft shadow under it.
- **The product** is the largest thing on the screen. There is no stand under it and no box around it.
- **The facts** are plain text on the wall. A fact that is not known is left out.
- **The wall lettering** is the tagline on Home and the series name elsewhere, set very large across the top of the wall.
- **The repaint:** choosing another series changes the wall, the lettering, the can and the facts together. This is the one motion moment of the site.

Everything that is not a wall is quiet: white ground, near-black text, black buttons.

## Colors

| Name | Value | Use |
|---|---|---|
| White | #FFFFFF | The ground of every section that is not a wall, and of panels |
| Ink | #14130F | Text, and every main button (white text on Ink), on every surface |
| Graphite | #5B584F | Quieter text, on White only |
| Line | #E4E1D8 | Thin lines, on White only |
| MITIN Green | #075543 | The footer's ground and the logo. It is not a button color |

A main button under the pointer is a slightly lighter black (#3A3831).

## Walls

There are ten wall colors. A wall is always one of them. Each has four values:

| Wall | Wall color | Lettering | Light behind the product | Floor |
|---|---|---|---|---|
| Coral | #FFA094 | #88241F | #FED6D0 | #E5897D |
| Tangerine | #FFB877 | #784401 | #FEE9D6 | #E6A05F |
| Yellow | #FFE25C | #675702 | #FFF8D6 | #E6C93E |
| Lime | #CDEE58 | #506000 | #EFFFC8 | #B5D53A |
| Green | #86E9A6 | #036A37 | #DAFFE3 | #6DD08F |
| Aqua | #6FE3EC | #02646B | #D2FCFF | #54CAD3 |
| Sky | #8FD0FF | #015885 | #DAEFFF | #77B8E6 |
| Periwinkle | #AAB9FF | #3B448E | #D8E0FE | #93A1E6 |
| Violet | #D2ACFF | #5F3289 | #EBDCFE | #BA94E6 |
| Pink | #FF9CC8 | #841C55 | #FED7E6 | #E585B0 |

Contrast says how clearly something stands out from its background. A higher number is clearer; 4.5 is the usual minimum for text and 7 is the stricter one.

| Pair | Lowest contrast among the ten walls |
|---|---|
| Ink text on a wall | 9.48 |
| Ink text on a floor | 7.26 |
| Lettering on its wall | 4.56 |
| Lettering on its light | 6.21 |
| White text on MITIN Green (footer) | 8.79 |

Rules:

- Text on a wall is Ink. There is no gray text on a wall.
- The lettering color is for the large name on the wall only, never for running text or buttons.
- Every High Up series and every KitKat and ramen product has one wall: the one its pictures stand out against, not the product's own color.
- Neighbours never have the same wall. The build stops if this is broken, or if a record has no wall. It is checked in every place where walls stand side by side, in the preview and in the public site:
  - the series tiles in the catalog, where the last and the first count as neighbours too;
  - the products of each category;
  - the two walls at the foot of a series page, which lead to the previous and the next series;
  - the row of series on Home.
- A carton is shown on its series' partner wall, a color chosen to contrast with the series' own.
- These are the "Bright" values. The stronger "Bold" values of the mock-up are kept in `design/concepts/round-3/full-color/palette.json` and are not used.

### The wall of each series

| Series | Wall |
|---|---|
| Kuromi Goth | Violet |
| Pochacco | Yellow |
| Pompompurin | Green |
| Hangyodon | Tangerine |
| Badtz-Maru | Pink |
| Sanrio Friends | Sky |
| Sanrio Cups | Violet |
| Hello Kitty 50th Anniversary | Aqua |
| Snoopy Pastel | Yellow |
| Snoopy Tokyo Times | Green |
| Bikini Bottom | Periwinkle |
| SpongeBob Moods | Pink |
| Deadpool & Wolverine | Sky |
| Marvel 5GS | Yellow |
| Marvel Low Calories | Coral |
| Transformers | Periwinkle |
| Transformers Autobots | Aqua |
| Transformers Bumblebee | Violet |
| Transformers Ukiyoe | Tangerine |
| Line Friends | Green |
| Yellow Sally | Pink |
| Line Space | Lime |
| Line City | Tangerine |
| Bunny Konbini | Aqua |

KitKat Japan and ramen products each have a wall too; they are in the product records. On Home, the KitKat Japan wall is Yellow and the Ramen wall is Violet.

## Letters

- **Headlines and wall lettering:** Bricolage Grotesque. Wall lettering is extra bold (weight 800), set tight, with lines close together.
- **Text and buttons:** Hanken Grotesk.

Both are free to use, also commercially (SIL Open Font License 1.1), and are loaded from the site itself. If they fail to load, the device's own plain font is used.

| Use | Size |
|---|---|
| Wall lettering | As large as the wall allows, worked out for each name |
| Large headline | 56 to 128 px, by window size |
| Section headline | 46 to 92 px |
| Small headline | 34 px |
| Text | 18 px |
| Small text | 15 px |

How small text may be:

- **Text that is read in sentences** is 16 px or larger.
- **Small print** may be 15 px, and no less: facts, captions, short notes, the notice in the footer, and the labels of controls.
- **Nothing on the public site is smaller than 15 px.**
- One thing is smaller, and only the preview has it: the strip at the bottom of the window on phones (12 px). The "to confirm" tag is 15 px.

Rules for wall lettering:

- A product may cover the lowest fifth of the letters and no more.
- A product never hides the tail of a letter. A name with g, j, p, q or y in the line above the product stands clear of it, so that "Hangyodon" cannot read as "Hanguodon". Such a name is set somewhat smaller where that is needed.
- No labels in capitals above headings, and no facts joined into one line with dots.

## Shape and space

- Square corners everywhere, buttons included.
- Steps: 4, 8, 12, 16, 24, 32, 48, 64, 96 and 144 px.
- The margin at the sides is 20 to 72 px, by window width.
- The top bar is 72 px high, and lower on windows under 960 px wide.
- Everything that can be pressed is at least 44 px high.
- The focus ring (the outline around the control the keyboard is on) is Ink and 3 px wide. On the green footer and the preview strip it is White.

## Motion

| What | How long |
|---|---|
| A button under the pointer | 0.15 seconds |
| The wall changing color (the repaint) | 0.8 seconds |
| The inquiry list or menu coming in | 0.4 seconds |
| The inquiry list or menu going out | 0.28 seconds |
| One page changing to the next | 0.28 seconds |

- Nothing fades or slides in while the page scrolls. Text and pictures are simply there.
- One scene follows the scroll: the exhibit on Home. It can be skipped.
- The can turns only when the visitor drags it, uses the turn buttons or chooses a design. Only its front was photographed, so it turns a limited way and turns back when let go.
- Scrolling is the browser's own. Nothing snaps or takes the scroll over.
- Someone who has set their device to show less motion gets still pictures, and the repaint is an instant change.

## Components

**On every page**

- **Top bar:** logo on a small white square, "MITIN", Products, the inquiry list with its count, and "Start an inquiry". It takes the color of the wall under it, and is White on white pages.
- **Phone menu:** the same links as a full page in the wall's color, on windows under 960 px wide.
- **Inquiry list:** a white panel with the chosen series and products. It is kept in the visitor's own browser.
- **Add button:** puts something on the inquiry list and takes it off again.
- **Write to us:** the email address as text, with a link to write and a button to copy.
- **Footer:** MITIN Green, with the tagline set large, the logo, links, the address, the link to Faire and the line about character names.
- **Preview line:** the strip at the bottom that says the wording and facts are drafts. Preview only.

**For showing a product**

- **Can stage:** a still picture of the can that turns into a 3D can, with its design and turn buttons.
- **Facts:** the known facts as plain text on the wall.
- **Design buttons:** one small can for each design.
- **Tile:** a wall with a floor band and the product standing on it, at least 62% of the tile's height. Used for every series and product in a list.
- **Cut-out can:** one can shown out of a photo of a whole series, at its measured place in the photo.

**On Home**

- **First screen:** the tagline as wall lettering, one large can, and six series to switch between with round color buttons.
- **Exhibit:** the scene that follows the scroll, with the series name as wall lettering and up to three captions.
- **Collection:** High Up as a row of tiles to page through, then one wall for KitKat Japan and one for Ramen.
- **Showcase:** one series with its cans side by side on a full-width wall. Each design has its own wall color.
- **Brands:** the names of the brands, on White.
- **Invitation:** "Bring the collection to your shelves", with a carton on a wall.

**On a series page**

- **Room:** the first screen. Series name as wall lettering, the can, its flavor, the facts and the add button.
- **All designs:** every design side by side on the same wall.
- **Carton:** the case, on the partner wall.
- **Series pager:** the way to the previous and the next series, each in its own wall color.

**On Products**

- **Filter and views:** All, High Up, KitKat Japan or Ramen, shown as tiles ("Explore") or as a list ("Buyer list").
- **Series tile and product tile:** the tile, with name, known facts and the add button under it.
- **Buyer row:** the same in one line of a table, with a small swatch of the wall.

## Rules for content

- Only confirmed facts. In the preview, "to confirm" stands beside everything else.
- Cans, bags and packs are cut-out photos, shown large. The KitKat pictures are advertising squares and are shown as they are until clean pictures of the packs exist.
- No stock photography and no generated product pictures.
- The tagline is written exactly "MEETING HAPPINESS!".
