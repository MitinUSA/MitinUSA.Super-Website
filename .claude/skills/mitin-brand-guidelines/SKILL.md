---
name: mitin-brand-guidelines
description: Use when writing or changing any words on the MITIN site or in something shown to the owner, such as a headline, a button, a page title or a picture description, when using the company name, the tagline or the logo, when adding the inquiry address or the Faire link, or when someone asks for an address, a phone number, a legal name or a more exciting tone.
---

# Brand guidelines

## Overview

The site names the company, the tagline and the ways to reach it in one fixed form, and otherwise says plainly what is there. There is no official brand book: where no decision exists, ask, and do not make a rule up.

## When to use

- Any new or changed wording, page title, description or picture description.
- Any use of the name, the tagline or the logo.
- Not for facts about products: see `mitin-product-content-verification`.

## Steps

1. Use the fixed forms:

   | What | Form | Where it is decided or kept |
   |---|---|---|
   | Name | `MITIN`, not "MITIN USA" or "MITIN TRADING" | Spec 4.2, "The name and logo" |
   | Tagline | `MEETING HAPPINESS!`, capitals and exclamation mark | The same |
   | Inquiries | `customerservice@mitinusa.com` | `EMAIL` in `site/src/lib/nav.ts` |
   | Faire | `https://mitin.faire.com` | `FAIRE` in the same file |
   | What MITIN does | one sentence, shared by Home and About | `SENTENCE` in the same file |

   The spec is `docs/superpowers/specs/2026-12-31-mitin-site-design.md`. In code, import the constants. Do not type the address or the link again.
2. Decide what kind of words you are writing:
   - **How the site works** (a button, a heading, a note): plain text in the page or component. It is a draft until the owner approves it.
   - **A statement about the company**: a record in `site/src/content/texts/` with `status: "hold"` and its `source`. Never plain text in a page. `SENTENCE` is the one exception. It waits for the owner too, so do not add a second one.
   - **A fact about a product**: a product record.
3. Match the voice of the existing pages. Read `site/src/pages/wholesale.astro`, `site/src/pages/contact.astro` and `site/src/components/SendByEmail.astro` first. Short sentences that say what happens: "This opens your own email app with everything filled in. Nothing is sent from this page."
4. Search what you changed for words the site cannot prove: best, premium, leading, trusted, exclusive, official, only. Take them out.
5. Use the logo only as it is: the symbol `brand/logo-mark.png` from `site/src/pictures/` on a small white square, with "MITIN" in the headline font beside it. See `site/src/components/TopBar.astro`.
6. Search the tests for the old words, because many compare text exactly:

   ```bash
   cd /home/user/MitinUSA.Super-Website/site
   grep -rn "the old words" src tests
   ```

   Change the tests with the words, then run `npm test` in the background.
7. List every new or changed sentence for the owner, word for word.

## Pass or fail

- The tagline on Home and in the footer is exact: `site/tests/e2e/home.spec.ts`, `site/tests/e2e/shell.spec.ts`.
- The site never says "sent", because it sends nothing itself: spec 4.7, "Two ways to send", way 1.
- No prices, stock, reviews, awards, statistics or exclusivity claims: spec 4.9, point 4.
- Character names appear only as product names, and the notice about them stays in the footer: `site/src/components/Footer.astro`.
- No label in capitals above a heading, and no facts joined into one line with dots: spec 4.2, "Type".
- Tone and truth have no automatic check. A second person reads the words.

## Ask the owner first

- Approval of any headline or sentence before launch. All of them are drafts today.
- Any change to the name, the tagline or the inquiry address.
- Anything about the logo beyond showing it. The best file is a JPEG with artwork of 607 x 1243 px on white (`design/source-originals/brand/logo-full.jpg`, not in git). There is no vector file. Do not redraw, recolor or restyle it.
- Still open, so leave them out and do not fill them in: the legal name, a street address, a phone number, opening hours, social accounts, and what the logo means.

The open questions are in `MitinUSA Super-Website/14 - Decisions and Questions/Open questions for the owner.md` (only on the project machine, not in git).

## Deliverables

- The changed words, with their tests.
- New company statements as records on hold.
- The list of draft sentences, in the stage's "decisions and open items" note in `MitinUSA Super-Website/15 - Quality Assurance/` and in the message to the owner.

## Common mistakes

| Mistake | Instead |
|---|---|
| "MITIN USA", taken from the web address | `MITIN` |
| "Meeting happiness" in small letters | `MEETING HAPPINESS!` |
| The full logo, which reads "MITIN TRADING" | The symbol with "MITIN" in type |
| A company sentence written straight into a page | A text record on hold |
| Filling in an address found in a database | Leave it out and ask |
| Telling the owner that a private page is "published" | Say "created" or "updated" |
