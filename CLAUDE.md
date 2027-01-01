# MITIN website: standing instructions

A new website for MITIN, an importer and distributor of Asian snacks and drinks. Wholesale and business
buyers come first, consumers second. The owner is not technical and decides everything that matters.

Read before you change anything:

1. `MitinUSA Super-Website/00 - Project Dashboard/Dashboard.md`: where the project stands.
2. `MitinUSA Super-Website/01 - Project Brief/Non-negotiables.md`: the owner's fixed rules.
3. `site/README.md`: how the site is set up, built, tested and kept true.
4. `docs/superpowers/specs/2026-12-31-mitin-site-design.md`: the design the owner approved.

## The owner's rules

- **Spend nothing.** The budget is $0.00. No purchase, no trial, no payment details, no service that can
  charge later. A free download is not proof that a tool is free.
- **Ask first,** and wait for a clear yes, before: creating any account, deploying anything, changing
  anything on GitHub beyond saving to the working branch, installing anything, touching a domain or DNS,
  committing to a creative direction, substantial 3D modeling.
- **Ask when unsure,** even at 99%. Ask in small groups and in plain words, keep working on what does not
  depend on the answer, and never ask again what is already answered.
- **Nothing invented.** No company fact, product detail, price, certificate, testimonial, statistic or
  partnership that the owner has not confirmed. Unusual spellings stay as they are until verified. A picture
  found online is not free to use.
- **No cart, checkout, payment, price or stock.** A form that does not work is never shown as working. The
  site never says "sent".
- **No secrets and no customer data** in any file or note.
- RoPilot is not used anywhere in this project.

## What is true today and what is a draft

Every record, picture and company statement has a status. The public build (`npm run build`, `site/dist/site`)
shows only what the owner has confirmed. The preview build (`npm run build:preview`) also shows what is on
hold, tagged "to confirm", and is for the owner's private page only. **Only the public build may ever be put
on a public address.** Headlines and sentences are drafts until the owner approves them.

## Kept out of git, for good

The repository is public. These never go into it: `research_notes/`, `reports/`, `backups/`, `spikes/`,
`design/source-originals/`, `site/src/pictures/`, every picture and screenshot, the owner's original brief,
and the notes folders `02 - Company Research`, `03 - Product Catalog`, `04 - Brand Assets` and
`14 - Decisions and Questions`. `.gitignore` names the folders, and every picture, archive and key file by its
ending; look before you commit all the same. These things reach the owner as a backup file instead.
A fresh copy of the repository therefore has no pictures and cannot build the site until they are restored
from the owner's backup.

## Working rules

- Work on the branch `claude/sweet-bell-yaddwa`. No pull request unless the owner asks. Never force-push.
- Commit by path, and only files you changed yourself. Never `git add -A` or `git add .`.
- Before every push, run the two checks in the skill `mitin-security-review`.
- `cd site && npm test` takes about 25 minutes. Run it in the background into a log file. Nothing is shown
  to the owner, and nothing is called done, before it has ended with exit code 0.
- Tell the owner what was tested and what was not. Never tested so far: Safari, Firefox, real phones, a
  screen reader, a computer with a graphics card, Windows, a real email app, a real web host.
- A private page for the owner is "created" or "updated", never "published".
- Decisions taken on the owner's behalf are written down with what they cost if they are wrong, and shown
  to the owner. The owner's own decisions go into the decision log with the owner's exact words.
- Keep the notes in `MitinUSA Super-Website/` in step with the work: dashboard, session log, results.
- No name of an AI model or AI company in any file, comment or commit message, beyond the attribution
  lines a session's own settings require at the end of a commit message.

## Project skills

Short checklists for recurring work are in `.claude/skills/`. Each says when to use it:
`mitin-product-content-verification`, `mitin-brand-guidelines`, `mitin-premium-website-design`,
`mitin-design-system-management`, `mitin-threejs-development`, `mitin-visual-regression-testing`,
`mitin-final-professional-qa`, `mitin-security-review`, `mitin-performance-audit`,
`mitin-accessibility-audit`, `mitin-responsive-design-audit`, `mitin-seo-audit`.
