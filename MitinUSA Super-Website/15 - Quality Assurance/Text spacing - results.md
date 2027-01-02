---
type: result
status: reviewed
updated: 2027-01-01
---

# Text spacing: results

Some visitors set their browser to draw text with wider gaps between letters, words and lines, because it is easier for them to read. The accessibility standard the design is bound to (WCAG 2.2, level AA, point 1.4.12) says that no text and no control may be lost when they do. This note records what was measured, what was repaired and what is still open.

## What was found

The rehearsal of the first confirmation had shown four series names losing letters. Measuring every page showed far more: with the wider spacing, text was lost on nearly every page.

- The tagline in the footer ran out of the window on every page, and every page scrolled sideways.
- On Home's first screen a button ran out of the window, and during the scroll scene three buttons could not be reached.
- On the series pages, names ran under the can pictures or out of the wall. At 768 px the design buttons could not be pressed on four pages.
- On Brands, counts and links lay on the brand name or on a picture.
- Between the six tested window sizes: on the catalog at 640 px the "Buyer list" button was wholly outside the window.

The full tables, with every page, window and letter, are in the build record of this batch (kept off GitHub, in the backup).

## What was repaired, and how

Two rules do nearly all of it:

1. **What stands below large letters makes way.** When a name takes more room, the can, the designs and the words move down. Before, each had a fixed place and the name ran under them.
2. **A word too wide for its place breaks.** Before, it ran out of the window.

Also: with the wider spacing, Home shows its still pictures in place of the scroll scene when its first screen no longer fits the window. Its buttons could not be reached otherwise.

**Without the wider spacing no page looks different.** This was the condition, and it was proved by comparing with the version before the repair:

| Compared | Result |
|---|---|
| 281 pictures of the preview pages, 45 of the public pages, 99 of the trial pages | all identical, value by value |
| 267 more pictures at six other window sizes | 265 identical; the other two are the style guide (preview only) |
| The place of every word on the 24 series pages at 152 window widths (3,648 layouts) | every series name in the same place, on the same lines. 192 layouts at 320 px differ in the preview strip only |
| The names in the "next series" doors at every window width (42,288 names) | none moved by more than a third of a pixel |

Two things do look different without the spacing, both in the private preview only: the black preview strip is 36 px high in place of 24 in windows up to 348 px wide (its two lines used to hang out of it), and one word in the style guide breaks between 640 and about 710 px.

## What the tests now hold

- Every page type, every series page, the menu, the inquiry list, the forms and Home's scene, in the six window sizes, with the wider spacing: no letter lost, no text on other text, every control can be pressed, no sideways scroll.
- A sweep of seven window sizes between the six, for every page type.
- Home and every public page must not jump while their fonts load.
- No name in the "next series" doors breaks inside a word.

`npm test` after the repair: 259 unit tests, 27 trial-build tests and 2,266 browser tests passed, none failed; 1,070 skipped because they do not apply to a window size. It takes about 27 minutes.

## Two faults the repair itself caused, found and repaired

1. On a small phone (360 px wide) Home changed from still pictures to the scroll scene while its fonts loaded. Found by the independent review, not by the tests. Repaired; a test now holds it.
2. The public Home page, the one a visitor would see today, jumped when its fonts came late. Found by the full test run of the repair round. Repaired; a test now holds every public page.

## The two reviews

The repair was read twice by an independent reviewer, who also measured for itself.

- **First review:** the repair is sound, but one fault (the first of the two above), seven small points, and text still lost at window sizes between the six. All went back to the builder.
- **Second review: approved.** No serious finding. It measured Home with late fonts again (as before the repair), compared 140 pictures of the public Home with the version before (all identical), and compared every word at 49 window widths on all page types (none moved because of the repair round).
- **Left over, and put into the first refinement pass** ([[Refinement pass 1 - list]]): on Home's showcase, once products are confirmed, a block of facts stands 9 px further left than before in windows 960 to about 980 px wide; with the wider spacing and a font that never finishes loading, Home's first buttons cannot be reached until the font arrives or fails; a made-up series name with two nearly equal long words breaks inside a word; two repairs have no test of their own; one test would pass on an empty page.

## Still open

- **Not tested:** Safari, Firefox, real phones, a screen reader. The repair changes how the first screens are laid out, so these are the first things to look at in another browser. The list is in [[Refinement pass 1 - list]], "Waits for real devices and other browsers".
- **Only these four values of spacing** were tested, the ones the standard names. Zoom and other values were not.
- **Window sizes between the measured ones** with the wider spacing: 23 sizes were measured, not every one.
- **One thing seen and left:** at 320 to about 330 px "Pompompurin" in the buyer list runs under the edge of its button, with or without the spacing. Repairing it changes a look, so it is the owner's to decide.
- **If no font loads at all,** Home on a small phone shows its still pictures in place of the scene.
