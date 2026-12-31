---
type: design
status: built
updated: 2026-12-31
---

# Design system

> **Under revision since 2026-12-31 (D-020).** The owner saw the first private preview built from this system and found it "a bit bland and less colorful". A revised look, round 3 "Full Color", is being shown to the owner as a mock-up: white instead of Paper, ten vivid wall colors in two strengths, larger products, Ink as the one action color. Its brief is `design/concepts/round-3/BRIEF.md` and its colors are in `design/concepts/round-3/full-color/palette.css`. Until the owner approves it, this note still describes the site as it is built.

This is the design system of the website as it is built, in direction B, Daylight Gallery (see [[Round 1 concepts]]). The same values can be seen on the style guide, a page that only the preview has. If this note and the site ever differ, the site is right.

## Colors

| Name | Value | Use |
|---|---|---|
| Paper | #F4F1EA | Page background |
| Chalk | #FBFAF6 | Placards (the small museum labels) and the inquiry list |
| Ink | #14130F | Text |
| Graphite | #5B584F | Quieter text |
| Line | #D8D3C6 | Thin lines |
| MITIN Green | #075543 | Main buttons |
| MITIN Green, lit | #0A6B55 | Main buttons under the pointer |

Behind a product that has no room color, Paper is mixed with a little Ink.

## Rooms

Each High Up series has its own wall color, the "room", and one dark color for its name on the wall, the "lettering".

Contrast says how clearly something stands out from its background. A higher number is clearer. On every wall, Ink text needs at least 7, MITIN Green at least 4.5 and the lettering at least 4.5. The build stops if a room fails, or if two rooms that follow each other in the catalog look alike. The last and the first count as neighbours too, because a series page leads on from one to the other. All 24 pass.

| Series | Room | Lettering | Ink on room | Green on room | Lettering on room |
|---|---|---|---|---|---|
| Kuromi Goth | #D3C5DF | #43264A | 11.34 | 5.36 | 7.94 |
| Pochacco | #EFC2BB | #86182C | 11.59 | 5.48 | 6.00 |
| Pompompurin | #F2CFA2 | #86392A | 12.58 | 5.95 | 5.40 |
| Hangyodon | #B7DADD | #0D5566 | 12.46 | 5.89 | 5.61 |
| Badtz-Maru | #CFCDCC | #1B1A18 | 11.73 | 5.54 | 10.97 |
| Sanrio Friends | #E6CCDD | #5E4488 | 12.43 | 5.87 | 5.28 |
| Sanrio Cups | #C6DDEA | #7A4A35 | 13.21 | 6.24 | 5.22 |
| Hello Kitty 50th Anniversary | #F0C6D2 | #A3182A | 12.13 | 5.73 | 5.03 |
| Snoopy Pastel | #C3D2E3 | #19367B | 12.08 | 5.71 | 7.35 |
| Snoopy Tokyo Times | #BFE0DE | #8A2F62 | 13.21 | 6.24 | 5.60 |
| Bikini Bottom | #F0C6B8 | #13586F | 11.92 | 5.63 | 5.07 |
| SpongeBob Moods | #EDE3A2 | #7A2A33 | 14.25 | 6.74 | 7.30 |
| Deadpool & Wolverine | #E5BFB7 | #8E1A22 | 11.03 | 5.21 | 5.37 |
| Marvel 5GS | #B9D0E4 | #8E2A24 | 11.68 | 5.52 | 5.26 |
| Marvel Low Calories | #CAD7BA | #1B4E86 | 12.33 | 5.83 | 5.61 |
| Transformers | #C8CED6 | #223373 | 11.73 | 5.54 | 7.40 |
| Transformers Autobots | #E9C2A6 | #0C4A58 | 11.26 | 5.32 | 5.96 |
| Transformers Bumblebee | #EFDB90 | #4B2B09 | 13.45 | 6.36 | 9.22 |
| Transformers Ukiyoe | #C5CFC4 | #8E2430 | 11.59 | 5.48 | 5.35 |
| Line Friends | #F4E291 | #7A3F26 | 14.28 | 6.75 | 6.28 |
| Yellow Sally | #F7CF82 | #8A4310 | 12.57 | 5.94 | 4.91 |
| Line Space | #BDC5E0 | #182160 | 10.82 | 5.11 | 8.57 |
| Line City | #E6D9BE | #0A4039 | 13.30 | 6.29 | 8.32 |
| Bunny Konbini | #F0C5D8 | #1F5A8A | 12.11 | 5.72 | 4.73 |

## Letters

- **Headlines:** Bricolage Grotesque.
- **Text and buttons:** Hanken Grotesk.

Both are free to use, also commercially (SIL Open Font License 1.1), and are loaded from the site itself. If they fail to load, the device's own plain font is used.

| Use | Size |
|---|---|
| Large headline | 56 to 128 px, by window size. 42 to 84 px on phones and tablets |
| Section headline | 46 to 92 px |
| Small headline | 34 px |
| Text | 18 px |
| Small text | 15 px |

How small text may be:

- **Text that is read in sentences** is 16 px or larger.
- **Small print** may be 15 px, and no less: the facts on placards, cards and rows, captions, short notes, the notice in the footer, and the labels of controls.
- **Nothing on the public site is smaller than 15 px.**
- Two things are smaller, and only the preview has them: the "to confirm" tag (13 px) and the strip at the bottom of the window (13 px, 12 on windows under 960 px wide).

The name on a series' wall and the headline on Home have their own sizes, worked out from the room they have.

## Space

- Steps: 4, 8, 12, 16, 24, 32, 48, 64, 96 and 144 px.
- The margin at the sides is 20 to 72 px, by window width.
- The top bar is 72 px high, and 60 px on windows under 960 px wide.
- Everything that can be pressed is at least 44 px high.

## Motion

| What | How long |
|---|---|
| A button under the pointer | 0.15 seconds |
| A part of the page rising into view | 0.4 seconds, 0.6 on Home |
| The room changing color | 0.8 seconds |
| The inquiry list or menu coming in | 0.4 seconds |
| The inquiry list or menu going out | 0.28 seconds |
| One page changing to the next | 0.28 seconds |

- Things that arrive start fast and slow down. Things that leave speed up.
- The can turns only so far, because only its front was photographed. With the turn buttons and the scroll on Home it goes at most 20 degrees to each side. Dragged by hand, or turned with the arrow keys, it goes at most 32 degrees, and it turns back when it is let go or left.
- One scene follows the scroll: the exhibit on Home. It can be skipped.
- Someone who has set their device to show less motion gets still pictures. Nothing slides, turns or fades in.

## Components

**On every page**

- **Top bar:** logo, Products, the inquiry list with its count, and "Start an inquiry".
- **Phone menu:** the same links as a full page, on windows under 960 px wide.
- **Inquiry list:** a panel with the chosen series and products. It is kept in the visitor's own browser.
- **Add button:** puts something on the inquiry list and takes it off again.
- **Write to us:** the email address as text, with a link to write and a button to copy.
- **Footer:** logo, links, address, the link to Faire and the line about character names.
- **Preview line:** the strip at the bottom that says the wording and facts are drafts. Preview only.

**For showing a can**

- **Can stage:** a still picture of the can that turns into a 3D can, with its design and turn buttons.
- **Plinth:** the stand the can is on.
- **Placard:** the facts that are known. A missing fact is left out.
- **Design buttons:** one small can for each design.
- **Room:** the first screen of a series page. Name, can, plinth and placard.
- **Series pager:** the way to the previous and the next series, each in its own room color.

**On Home**

- **Hero:** the first screen, with the tagline and six series to switch between.
- **Series switcher:** the buttons with those six names, on the plinth.
- **Exhibit:** the scene that follows the scroll, with the series name and up to three captions.
- **Collection:** High Up as a row to page through, KitKat Japan in frames, ramen on a floor.
- **Showcase:** one series with its cans side by side. The wall takes a tint of the chosen can.
- **Brands:** the names of the brands.
- **Invitation:** "Bring the collection to your shelves", with a carton.

**On Products**

- **Filter and views:** All, High Up, KitKat Japan or Ramen, shown as pictures ("Explore") or as a list ("Buyer list").
- **Series card and product card:** picture, name, known facts and the add button.
- **Buyer row:** the same in one line of a table.

## Rules for content

- Only confirmed facts. In the preview, "to confirm" stands beside everything else.
- A picture that is not cut out of its background is shown as a framed print, never bare on a color.
- Lettering colors are for the names on walls only, never for text or buttons.
