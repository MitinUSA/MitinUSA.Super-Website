---
name: mitin-accessibility-audit
description: Use when a page, control, form, menu, dialog, color or animation is added or changed on the MITIN site, when an axe, contrast, focus or 44 px test fails, or when someone asks about accessibility, WCAG, keyboard use, screen readers, reduced motion, text size, or whether the site works without scripts.
---

# Accessibility audit

## Overview

The target is WCAG 2.2 AA. The tests find part of the problems. The rest needs a person with a keyboard, and
a screen reader pass is still missing.

## When to use

- A page or control is new or changed, or a color or text size is touched.
- A claim about accessibility is about to be made to the owner.
- Not for layout faults alone: see `mitin-responsive-design-audit`.

## Steps

1. Run the color tests. They take a second and need no build:

   ```bash
   cd /home/user/MitinUSA.Super-Website/site
   node --test tests/unit/palette.test.ts tests/unit/contrast.test.ts
   ```

2. Run the scan, and then the keyboard, focus, target size, motion and scripts-off tests. Each command
   builds the site first. Run one at a time: they share port 8860.

   ```bash
   npx playwright test tests/e2e/a11y.spec.ts
   npx playwright test --project=desktop --project=phone -g "keyboard|focus|Tab reaches every|44 px|can be pressed|reduced motion|scripts off|without scripts"
   ```

3. Put a new page where the tests find it: `PAGES` in `site/tests/e2e/pages.ts` (and `PUBLIC_PAGES` if the
   public build has it), and a line in `cases` of "scripts off" in `site/tests/e2e/a11y.spec.ts`. A new open
   state, such as a dialog, needs a test of its own that opens it and then scans.
4. Use the change yourself with Tab, Shift+Tab, Enter, Space and Escape. Is the order that of the page? Is the
   ring always in sight? Does a closed dialog give the focus back?
5. Read the words a screen reader would get: one `h1`, headings in order, a name on every control, an `alt`
   that says what the picture shows and claims nothing that is not on record.
6. Turn on reduced motion and look at it. It is its own designed version (spec 4.3), not a broken one.

## What the tests cover today

| Subject | Where, in `site/tests/` |
|---|---|
| axe, WCAG 2.2 A and AA: all page types in six windows, the exhibit, open list, open menu, filled form | `e2e/a11y.spec.ts` |
| Tab reaches the bar, footer and strip, with a ring that shows on its ground | `e2e/shell.spec.ts` |
| Ring and keyboard on the parts of a page | `e2e/home.spec.ts`, `products.spec.ts`, `series.spec.ts`, `send.spec.ts`, `can-stage.spec.ts` |
| Focus into the inquiry list and back | `e2e/inquiry.spec.ts` |
| Every link and button 44 px high | `tooLow` in `e2e/pages.ts`, used by `e2e/matrix.spec.ts` |
| Scripts off: words, facts, pictures, no dead control | `e2e/a11y.spec.ts` |
| Contrast of the ten walls | `unit/palette.test.ts` |

## Pass or fail

Numbers from `docs/superpowers/specs/2026-12-31-mitin-site-design.md`, sections 4.2 and 4.10:

- axe: no violation.
- Ink on a wall or floor: 7:1 or more. Lettering on its own wall: 4.5:1 or more.
- Gray text (Graphite) on White only, never on a wall.
- Body text 16 px or more, small print 15 px or more. A test holds the 16 px on Home's first screen and
  exhibit only, so check other pages yourself.
- Links and buttons 44 px high or more. `tooLow` has no exception today.
- The ring is 3 px solid with 4 px around it (`site/src/styles/base.css`): Ink, and White on the footer.
- Every page can be read and left with scripts off.

Screen reader pass: Not set up in this project yet. Say so whenever accessibility is mentioned.

## Ask the owner first

- A change to an approved wall color, or to the tagline, to win contrast.
- Installing a screen reader or other program on the owner's computer.

## Deliverables

- A test for every new control or state, and the results in the hand-over, with what was tried by hand.
- "No screen reader was used" under "Not tested" in the results note.

## Common mistakes

| Mistake | Instead |
|---|---|
| "The site is accessible", because axe is clean | "The automatic scan finds nothing. No screen reader was used" |
| Scanning while something still fades in | Wait for it, as the tests do. A color halfway is no color to judge |
| Choosing a wall and a lettering by eye | Take both from one row of `site/src/lib/palette.ts` |
| Leaving a control out of `tooLow` | Make it 44 px |
| A button that does nothing without scripts | Hide it then, and give the same way as a link or a sentence |
