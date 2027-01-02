---
type: status
status: current
updated: 2027-01-02
---

# Deliverables status

The brief lists 22 things the project must hand over (section 23). This page says where each one stands today and where it is kept. Nothing here is final until the last review.

| # | Deliverable | Where it stands | Where it is |
|---|---|---|---|
| 1 | Complete working website | Every page is built and tested in one browser on one machine. The first of two rounds of refinement is done. Not yet done: the motion pass, tests in other browsers and on real devices, the second round of refinement, the final review. Nothing is online. The public version shows almost nothing until products, pictures and statements are confirmed | Private preview 3; [[Preview 3 results]] |
| 2 | Full source code | On GitHub, on the working branch. Pictures are kept out on purpose | `site/`; start at `site/README.md` |
| 3 | New MITIN design system | Built, in the approved look | [[Design system]]; the style guide page in the preview |
| 4 | Original Blender files | Not started. Needs the owner's laptop (Q-A1) and reference material for the cans | [[Blender pipeline (proposal)]] |
| 5 | Optimized 3D assets | Not started. The turning can on the site today is drawn by the site itself, with the front picture of each can on it. It is not a model made in Blender | [[3D Pipeline and Tech Stack (research)]] |
| 6 | Selected interactive 3D product models | The owner approved which products (D-011). Only the can stage above exists. There is no picture of the back or side of any can | [[3D candidates (proposal)]], [[Reference material request]] |
| 7 | Product asset inventory | Done for what was found online and in the old repositories | [[Asset Overview]], `Asset inventory.csv` (kept off GitHub) |
| 8 | Obsidian vault | In use as plain files. The Obsidian app itself has not been opened yet (needs the laptop) | This folder; [[README]] |
| 9 | Plugin and skill research | Done | [[Claude Code Plugins and Skills (research)]] |
| 10 | Free tool installation inventory | Kept up to date. Nothing was installed on the owner's computer. Two browsers for testing were installed on the cloud machine on 2027-01-02, with the owner's yes | [[Install inventory]] |
| 11 | Custom project skills | 12 of 15 written and tested. Three wait for the motion and Blender work | `.claude/skills/`; [[Custom MITIN skills plan]] |
| 12 | MCP configuration documentation | A proposal only. Nothing is configured | [[MCP configuration (proposal)]] |
| 13 | Responsive test results | Six window sizes, by automatic tests. No real phone or tablet | [[Preview 3 results]] |
| 14 | Accessibility results | Automatic scan, keyboard, focus, target sizes, reduced motion, scripts off, and since 2027-01-01 widened letter spacing (no text or control lost, in 13 window sizes held by tests and 23 measured). No screen reader, no other browser | [[Preview 3 results]]; [[Text spacing - results]]; [[Rehearsal of the first confirmation]] |
| 15 | Performance results | Every page is under its weight limit, also in a rehearsal with everything confirmed. No series page jumps while loading. Speed on a real phone or host was never measured | [[Preview 3 results]]; [[Rehearsal of the first confirmation]] |
| 16 | SEO review | Written on 2027-01-01: 14 findings. Four were repaired on 2027-01-02, fully or in part; the others wait for the owner or for the site's address. The basics are built and tested (titles, descriptions, old addresses, robots file, tags for link previews). The site has no address yet, so there is no sitemap | [[SEO review 2027-01-01]]; [[Refinement pass 1 - results]] |
| 17 | Security review | Written on 2027-01-01: no secret, private address or held file in the repository or its history; 11 findings, two repaired the same day and five more on 2027-01-02, fully or in part. The other four wait for the owner or for a host. Security headers are built and tested, and checks run before every save to GitHub. Nothing was checked on a real host | [[Security review 2027-01-01]]; [[Refinement pass 1 - results]]; skill `mitin-security-review` |
| 18 | Screenshots of every important page | Made by a tool whenever needed. Not stored on GitHub | `site/tools/screens.mjs` |
| 19 | Windows setup instructions | Written. Never tried on a Windows computer | `site/README.md`, "Setting up a computer" |
| 20 | Maintenance instructions | Written in two parts: a guide in plain words for the owner (first version; the part about the web host follows when one is chosen), and the technical manual for whoever builds the site | [[Owner's guide]]; `site/README.md`, "The content" |
| 21 | Deployment instructions | Partly: what a web host needs is written. No host is chosen, no account exists, nothing is deployed | `site/README.md`, "For the web host"; [[Hosting and forms (proposal)]]; [[Approvals needed before launch]] |
| 22 | Outstanding questions and approvals | Kept up to date | [[Open questions for the owner]] (kept off GitHub); [[Approvals needed before launch]] |

## What waits for the owner

- The laptop, for Blender and Obsidian (4, 5, 6, 8).
- Confirming products, pictures and statements, so the public version has something to show (1).
- A choice of web host and the word to create an account (21).
- A real address for the site (16).
