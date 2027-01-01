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

### The wall a text page opens on

| Page | Wall | Without what it needs | Decided in (`site/src/`) |
|---|---|---|---|
| Wholesale | The partner wall of the first series with a carton picture | Yellow, and no carton | `lib/home-walls.ts` |
| About | The wall of the first series that can stand on Home's first screen | Green | `pages/about.astro`, `lib/site-pages.ts` |
| Contact | The wall of the second such series, or of the first if there is only one | Sky | `pages/contact.astro`, `lib/site-pages.ts` |

Brands, Privacy, the catalog pages and the Not found page have no opening wall: they begin on White.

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

- **Top bar:** logo on a small white square, "MITIN", Products, Brands, About and Wholesale (each only when the site has that page), the inquiry list with its count, and "Start an inquiry". It takes the color of the wall under it, and is White on white pages.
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
- **Brands:** the names of the brands, on White, only when the site has a Brands page. See "Brands" below.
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

**The opening wall (Wholesale, About, Contact)**

- The title ("Wholesale", "About MITIN", "Contact") as wall lettering, up to 220 px, and one product: a carton on Wholesale, a can on the other two. Without a picture the title stands alone.
- From 960 px wide the product stands beside the title, and below it on narrower windows.
- The height is 40% of the width, at most 62% of the window's height and never under 420 px. On narrow windows it follows the product instead. A title alone has a wall of 420 px.

**Brands**

- The Brands page exists when there are at least two brands to show. It has one wall for each, from edge to edge: High Up, KitKat Japan, then the ramen brands.
- A brand takes the wall of its first record whose wall differs from the one before. If there is none, it takes the partner of the one before. So neighbours never share a wall.
- With a picture: the name as wall lettering, the product of its first record that has one, and a floor band (21% of the height) with the count and the link "See" and the brand's name. In the public site only a cleared picture counts.
- Without a picture: the name, the count and the link alone, on a lower wall with no floor band (250 to 380 px).
- Home, and About while there is no Brands page, list the names only: large, on White, with no walls and no links.

**The inquiry form (Wholesale and Contact)**

- Fields: "Your name", "Business name" and "Message". There is no field for an email address.
- Fields are square, with an Ink border, and at least 54 px high.
- A note says: "This opens your own email app with everything filled in. Nothing is sent from this page."
- Buttons: "Open in my email app" (Ink) and "Copy the text" (outline). On Wholesale the text includes the inquiry list.
- The status line under the buttons is empty until there is something to say: the text was copied, copying was refused (the text then appears in a box to copy by hand), or the text is too long for a link (it is copied, to be pasted into the email).
- With scripts off, the form and the list on Wholesale are hidden, and a sentence with the email address stands in the form's place.

**The catalog pages and their two views**

- All the catalog pages are on White. The color comes from the tiles and the small swatches.
- Tabs: "All" and one for each category with something to show. The views are "Explore" and "Buyer list". The chosen tab and view are bold with an Ink line under them.
- From 960 px wide the tabs stay under the top bar while the list scrolls.

| Tiles in a row | From 960 px | 640 to 959 px | Under 640 px |
|---|---|---|---|
| High Up series | 3 | 2 | 1 |
| KitKat Japan and ramen | 4 | 3 | 2 |

- A High Up tile's wall is wider than high (1.42 to 1), the others are square. The floor band is 21% of the height. A tile without a picture has the brand and the name on the wall.
- Buyer list columns: Series or Product, Flavor, Size, Origin (only in some lists), Case size, and the add button. The swatch is 72 px square. Under 960 px each row becomes a small block.
- The view is remembered while the browser tab is open. With scripts off both views show, and the two view buttons are hidden.

**The "to confirm" tag**

- A small outlined word, only in the preview. It means that the record, the text or a picture shown there is still on hold.
- It appears on tiles, buyer rows, facts on walls, brand walls and brand names, Home's collection and invitation, page texts and the inquiry list. The public site never shows it.

**Not found**

- On White: "This page is not here", "The address may be old or mistyped.", links to "Home" and "The catalog", then "Write to us".

The style guide shows the inquiry form, the opening wall (with a can, with a carton and alone) and a link to the Not found page. It has no sample of the brand wall or the catalog views.

## Rules for content

- Only confirmed facts. In the preview, "to confirm" stands beside everything else.
- Cans, bags and packs are cut-out photos, shown large. The KitKat pictures are advertising squares and are shown as they are until clean pictures of the packs exist.
- No stock photography and no generated product pictures.
- The tagline is written exactly "MEETING HAPPINESS!".
