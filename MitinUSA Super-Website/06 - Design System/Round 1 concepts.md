---
type: design
status: decided
updated: 2026-12-31
---

# Round 1 concepts

> **Decided 2026-12-31:** the owner chose **B, Daylight Gallery** (D-010 in the decision log). The director had recommended A. A and C are kept below as records and are not developed further. The design of the whole site in direction B is written up in `docs/superpowers/specs/2026-12-31-mitin-site-design.md` in the repository, and waits for the owner's approval.

Three design concepts were built as one-page prototypes and reviewed. They are **concepts, not the website**. The direction is chosen; the headlines, wording and details below are still drafts.

**How to see them:** each concept is a private page that only the owner can open. Nothing is shared with anyone and nothing is deployed to the web. The links are kept in one place: [[Round 1 concept links]].

Sources: the `NOTES.md` file in each concept folder under `design/concepts/round-1/` in the repository.

## The three at a glance

| | A. Spotlight | B. Daylight Gallery | C. Pop Supply |
|---|---|---|---|
| What it is | A dark stage with one lit can | Calm painted rooms. The can stands on a plinth (a display stand) | Bright color fields with sticker labels |
| Signature moment | A very large headline sits behind the can | The room color changes with the series | Big condensed lettering (tall, narrow letters) |
| Headline font | Archivo | Bricolage Grotesque | Anybody |
| Second font | Geist Mono | Hanken Grotesk | Figtree |
| Draft main headline | Contains the word "happiness"; the can stands in front of it | "Meeting happiness, by the case." | "Shelf-ready happiness" |

## What all three share

- **A can shown in 3D.** It is built from one front photo, so it turns only part of the way. The unseen back is never shown.
- **A sample catalog of twelve products** and an inquiry list. Visitors collect products, then send one inquiry.
- **A mock form that sends nothing.** Each prototype says so on the page.
- **A "direction sheet"** that documents the concept for the owner.
- **Every headline is a draft** for the owner's approval (Q-B5).
- **All fonts are free to use.** Each one is under the SIL Open Font License and is loaded from Google Fonts.
- **Made without the two design plugins the owner asked for** (Frontend Design and Impeccable). They are still not enabled on the account, so this round was art-directed without them. See D-005 in [[Decision log]].

## A. Spotlight

**What it is.** A dark stage. One can is lit. Each series brings its own light color.

**Signature moment.** A very large headline sits behind the can.

**Fonts.** Archivo, used at different widths and weights, and Geist Mono. Both SIL Open Font License 1.1.

**Colors.** The stage is dark. The color comes from the light of the current series, which fades to a deeper tone of the same color. (Plain yellow fading to black looked olive, so this was changed.)

Values, read from the built page's style file:

| Name | Value | Use |
|---|---|---|
| Ink | #0B0A0D | Page background |
| Coal | #15131A | Panels |
| Ash | #2B2832 | Lines and borders |
| Bone | #F3EFE7 | Main text |
| Fog | #A9A4B0 | Secondary text |
| Persimmon | #F08A4B | Buttons and links |

Series light, each fading to its deeper tone: SpongeBob Moods #F6D814 to #C47A10; Hangyodon #7BC2CE to #23708F; Kuromi Goth #A67CC8 to #6A3FA3; Transformers Autobots #C57159 to #A8361F.

**Series in the hero (the opening screen) and the scroll scene.** SpongeBob Moods, Hangyodon, Kuromi Goth, Transformers Autobots. Line City has its own showcase.

**Where it differs from its art direction**

- The can turns from 14 degrees one way to 20 degrees the other, not 24. This is the project director's limit.
- A trace of the series light falls on the giant headline near the can. The direction says the series light is never used on text. It is one line of code to remove.
- The can does not drift on its own. It responds to the pointer instead, so nothing moves by itself for more than 5 seconds.
- Range cards show the lineup photo as two rows of two, so the cans are large enough in a tall card.

**Weakest parts**

- The can hides the "n" and part of the "e" of "happiness" on desktop.
- The KitKat Melon and Cookies & Cream pictures are only 405 and 326 px wide. They look soft on sharp screens.
- In the range, a card is a whole series; in the catalog, a row is one product. Both add the same entry to the inquiry list.
- The inquiry list is not kept after the page is reloaded.

**Draft wording that needs approval**

- Headlines: "Build your inquiry list", "Tell us what you'd like to stock.", "The range".
- Hero line, reworded from the company's own text: "Snacks and drinks imported from Taiwan, Japan, South Korea, Thailand and other countries, for stores across the United States and Canada."
- "Collect the products you want to ask about, then send one inquiry. This sample shows twelve."
- "Send one inquiry for everything on your list, or write to us directly."
- "A dash means the figure is still open: [to confirm with MITIN]."
- Form messages: "This is a prototype. The form does not send anything.", "Nothing added yet. Choose products or just write a message.", "The form works, but nothing was sent. This is a prototype. To reach MITIN now, write to customerservice@mitinusa.com.", and three field error lines.
- Footer: "Character and franchise names belong to their owners and appear here only as product names. Concept prototype, not the live site."
- Labels: "Flavor, as printed", "The can", "Four designs", city names under the Line City cans, and button and link labels.
- The whole direction sheet.

## B. Daylight Gallery

**What it is.** Calm painted rooms. The can stands on a plinth (a display stand).

**Signature moment.** The room color changes with the series.

**Fonts.** Bricolage Grotesque for headlines and Hanken Grotesk for text. Both SIL Open Font License 1.1. If they fail to load, the device's own plain font is used.

**Colors.** Each series has its own room color. The color mix is stronger than the direction first asked for: roughly 40 to 60 percent, not 18 to 24. At the lower value the Snoopy and Hangyodon rooms were almost the same color. Each room also has one dark lettering color taken from its cans. It is used only for the large series name on the wall.

Values, read from the built page's style file:

| Name | Value | Use |
|---|---|---|
| Paper | #F4F1EA | Page background |
| Chalk | #FBFAF6 | Placards and forms |
| Ink | #14130F | Text |
| Graphite | #5B584F | Secondary text |
| Line | #D8D3C6 | Hairlines |
| MITIN Green | #075543 | Buttons and links |

| Room | Room color | Lettering color |
|---|---|---|
| Snoopy Pastel | #C3D2E3 | #19367B |
| Line Friends | #F4E291 | #7A3F26 |
| Hangyodon | #B7DADD | #0D5566 |
| Kuromi Goth | #D3C5DF | #43264A |

**Series shown in 3D.** Snoopy Pastel, Line Friends, Hangyodon, Kuromi Goth, with designs 1 to 4 each.

**Where it differs from its art direction**

- Added: the plinth carries the design thumbnails and the series switcher. A flat patch of window light falls on the wall.
- The can turns 20 degrees each way, not 22. This is the project director's limit.
- The can does not drift when idle, so no pause control is needed.
- For Bikini Bottom, Line City and others, the case size is left as "[case size to confirm]".

**Weakest parts**

- The can photos are about 690 px tall, so the can is slightly soft on sharp desktop screens.
- The KitKat pictures are shown as framed squares. Notes on the picture sources are in [[Asset Overview]].
- On phones, the small "Concept prototype" tag can cover a line of text at the bottom edge while scrolling.
- With JavaScript switched off (the code that makes a page interactive), the series buttons, filters and inquiry list do nothing. All content is still readable.

**Draft wording that needs approval**

- Headlines: "Meeting happiness, by the case.", "The collection", "The catalog", "Bring the collection to your shelves."
- "A sample of twelve. Collect what interests you, then send one inquiry."
- "Flavor as printed on the can" (only "Flavor" for Line Friends, whose can front names no flavor) and "Four designs in the [series] series. Choose one below the can."
- Form messages: "This is a prototype. The form does not send anything. To reach MITIN now, write to the email address on this page." and "The inquiry is complete, with N products on the list. Nothing was sent: this is a prototype."
- Other interface text: "Browse the range", "Add to inquiry list", "On your list", "Nothing collected yet. Add products from the catalog", "Continue to the inquiry", "Check my inquiry", field labels and field error messages.
- Footer: "Character and franchise names belong to their owners and appear here only as product names. Concept prototype, not the final website."
- Three KitKat and ramen names in the range captions are shortened to fit, for example "Duo Matcha".
- The whole direction sheet.

## C. Pop Supply

**What it is.** Bright color fields, sticker labels and big condensed lettering.

**Signature moment.** The big condensed lettering. It is set in one font whose letter width can be changed from narrow to wide.

**Fonts.** Anybody (width adjustable from 50 to 150) and Figtree. Both SIL Open Font License. If they fail to load, Impact or Arial Narrow and Helvetica Neue or Arial are used, and the headline sizes are refitted.

**Colors.** Six, used as flat fields. No field needed adjusting.

| Name | Value |
|---|---|
| Milk | #FFF8EA |
| Black | #101014 |
| Soda Blue | #2447F9 |
| Yuzu | #FFD534 |
| Strawberry | #FF5A4E |
| Melon | #19C28A |

Measured contrast (how clearly text stands out from its background; a higher number is clearer): Milk on Soda Blue 5.94. Black on Yuzu 13.40, on Strawberry 6.17, on Melon 8.25, on Milk 17.96.

**Cans used.** Four hero series with all four designs each (in the hero and the scroll scene), Line City designs 1 to 4, and one can each from the 12 series in the range row. The four hero series, read from the built page: SpongeBob Moods on Soda Blue, Line Space on Yuzu, Hangyodon on Strawberry and Kuromi Goth on Melon.

**Weakest parts**

- The KitKat Melon and Cookies & Cream cut-outs are only 405 and 326 px wide. They look soft on sharp screens.
- On tablet and very small phone widths, the letters "ML" in the scroll scene reach the font's widest setting and stop short of the right margin.
- With JavaScript switched off, the phone has no menu button. The inquiry button takes its place.
- On screens under 600 px tall, the scroll scene is shown as still blocks.
- "About" and "Brands" jump to the footer, because the concept has no separate pages.

**Draft wording that needs approval**

- Headlines: "Shelf-ready happiness", "The range", "Fill the list", "Let's stock your shelves", "330 ml", "4 designs".
- "Snacks and drinks imported for stores across the United States and Canada." (shortened from the company's About text)
- "The flavor of the High Up [series] can." "One can of High Up. Product of Taiwan." "[Series] comes in four can designs."
- "12 High Up series shown here, each with its own can designs."
- "High Up Line City. Strawberry Daifuku, four can designs." The city names Tokyo, London, Hawaii and New York are read from the cans.
- "Collect products, then send one inquiry. This is a sample of 12."
- "Tell us about your store and what you would like to carry." "Write to us at" "Order wholesale on Faire at"
- "Nothing on the list yet. You can still write to us." "Nothing here yet. Add products from the range or the catalog." "No prices and no checkout. Your list goes along with one inquiry."
- "Prototype form. It does not send anything.", the field errors, the message after pressing Send inquiry, and "The exact form of the tagline is to be confirmed with MITIN."
- Button and link labels, and all text in the direction sheet.

## What was checked

- **Desktop and phone sizes.** Each concept was checked at both. None scrolls sideways and none shows a page error.
- **Private pages.** Each concept opens correctly as a private page that only the owner can open. In that viewer, B's series switch was also tried and works.
- **Two small layout problems were found in short laptop windows and fixed afterwards.** In B the can went under the top bar. In C the series name touched the headline. Recorded as D-009 in [[Decision log]].
- **Forms.** The mock forms send nothing and say so.

## What was not checked

- **Smoothness on a real computer.** The checks drew the 3D in software, without a graphics chip. The frame rate (how smoothly it moves) on real hardware was not measured for any concept.
- **Other browsers.** A and C were checked in one browser engine only (Chromium, the engine behind Chrome). For A, Safari and Firefox are noted as unchecked.
- **Real phones.** The notes record no check on a real phone.

## Picture quality

- Concept B's notes give the can photos as about 690 px tall. The concept image set now holds double-size pictures for three series: Line Friends, Transformers Autobots and Transformers Ukiyoe (D-007 in [[Decision log]]). The other series are unchanged.
- The can still shows its front only. A full turn needs material from the owner or the manufacturer: [[Reference material request]].

## What happens next

1. The owner looks at the three private pages and answers Q-B1: one concept, a combination, or changes.
2. The owner approves or changes the draft headlines (Q-B5).
3. A second pass with the two design plugins follows once they are enabled (D-005).
4. The design system is written only after the choice. It now exists: [[Design system]].
