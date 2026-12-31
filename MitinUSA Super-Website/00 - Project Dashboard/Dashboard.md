---
type: dashboard
status: current
updated: 2026-12-31
---

# Dashboard

New here? Read [[Brief Summary]], then [[Non-negotiables]], then this page. Full instructions for opening the vault: [[README]].

**Where we are (2026-12-31):** the owner chose direction **B, Daylight Gallery** (D-010), approved the 3D product list (D-011), the name "MITIN" (D-012), the tagline (D-014), how inquiries are sent (D-015) and the written design of the whole site (D-018). The tool test is done: **Astro** was chosen over Next.js (D-019, reasons in [[Stack decision (proposal)]]). The real website is now being built, in the folder `site/`.

**In progress:** the first build stage, ten tasks: project setup, content records, design tokens and room colors, the shell, the inquiry list, the 3D can stage, the series pages, the Products page, the Home page, then quality checks. Plan: `docs/superpowers/plans/2026-12-31-mitin-site-foundation-and-first-pages.md`. Each task is built by one agent and checked by a second before the next starts. A clickable mock-up of the main pages is also being finished. **Status 2026-12-31:** all ten tasks of the first stage are done and reviewed (setup, records, colors and type, shell, inquiry list, 3D can stage, series pages, Products page, Home page, quality gates). The whole build was then reviewed once more as one piece. That review found one real fault (Home could show the wrong can after arriving from a series page) and a short list of small items; all were fixed in one round and checked again. **The first private preview is ready for the owner.** What was decided on the way and what is still open: [[Build 1 decisions and open items]].

**What the owner can do now:** look at the first private preview (Home, Products and the 24 High Up series pages; the link is in the chat and in [[Round 1 concept links]]) and say what should change; send the current product list (nothing in the catalog is confirmed yet, so the public version of the site would show no products).

## Phase status

| Phase | Status | What remains |
|---|---|---|
| 1. Discovery | Done, with gaps | MITIN's live site has now been opened directly: [[Live site first-hand check]]. Its original images were collected: [[Asset Overview]]. Still open: Faire refused to open, and the Windows laptop was not inspected. (Corrected 2026-12-31. This row used to say the live site and the Faire page "were not opened directly". That is now true of Faire only.) |
| 2. Free tool research | Done, with gaps | Several pricing and legal pages could not be opened; nothing was test-installed; no tutorial video could be watched |
| 3. Creative direction | Done. Direction B "Daylight Gallery" (D-010); written design approved (D-018) | Headlines and wording are still drafts until the owner approves them (Q-B5) |
| 4. Design system | Done for this stage | Tokens, a checked room color and lettering color for all 24 series, shared button styles and a preview-only style guide page are built and reviewed |
| 5. Implementation | In progress | First stage: Home, series pages, Products. Second stage: Brands, About, Wholesale, Contact, Privacy, sending an inquiry |
| 6. 3D and motion | Not started | Needs Blender and reference material. Three High Up series now have sharper front pictures, but there is still no back, side or flat label artwork for any product |
| 7. Testing | Not started | |
| 8. Refinement | Not started | At least two passes required |
| 9. Final review | Not started | No deployment without approval |

## Blockers

| Blocker | What it stops | Who can lift it |
|---|---|---|
| Saving to GitHub works since 2026-12-31. The owner fixed the connection | All committed work is on the branch `claude/sweet-bell-yaddwa`. Pictures and the held folders are kept out on purpose (D-003, D-013) | The director saves after each reviewed build task |
| The two design plugins the owner asked for, Frontend Design and Impeccable, are still not enabled on the account | This concept round was art-directed without them. A second pass waits for them (D-005) | The owner (Q-A2) |
| No laptop is connected | Blender and the Obsidian app themselves have not been used yet. The vault is plain Markdown that Obsidian can open | The owner (Q-A1) |

## Waiting on the owner

Full list with reasons: [[Open questions for the owner]].

1. Connect the laptop, so Blender and Obsidian can be used there (Q-A1).
2. Enable the Frontend Design and Impeccable plugins for cloud sessions (Q-A2).
3. Settled 2026-12-31: the repository stays public and the held folders stay out of it for good (Q-A3, D-013). This item is no longer waiting.
4. Settled 2026-12-30: the owner allowed this project's cloud environment to reach MITIN's own sites (Q-A4, D-006). This item is no longer waiting.
5. Settled 2026-12-31: direction B, Daylight Gallery (Q-B1, D-010). This item is no longer waiting.
6. Supply a vector or high-resolution logo and confirm the tagline wording (Q-B2, Q-B3).
7. Confirm the current product list (Q-C1).
8. Ask the High Up manufacturer for flat label files and can dimensions (Q-D2): [[Reference material request]].
9. Done 2026-12-31: the GitHub connection can write to the repository (Q-A13).
10. Approve or change the draft headlines in the concepts (Q-B5).
11. Answer the new questions raised by the first-hand check of the live site (Q-A14, Q-C14, Q-C15, Q-E12, Q-E13).

## Biggest risks

| Risk | Why it matters | What we do about it |
|---|---|---|
| Publishing something untrue | Some statements on the old sites could not be confirmed | Publish only what the owner confirms: [[Company Facts]], [[Products on hold]] |
| Showing artwork without permission | Packs carry other companies' characters and brands | Ask before any 3D or film use: [[Permissions and red flags]] |
| Not enough reference for true 3D | Existing can images show the front only; a full turn would mean inventing the back. The original images from the live site did not change this | [[Reference material request]] |
| Loss of work that is not on GitHub | The cloud machine is temporary. The held folders and all product pictures exist only there and in the backup files sent to the owner, because they are kept out of the public repository | Settle Q-A3 (where the held folders should live): [[Decision log]] |
| Design judged on second-hand descriptions | Updated 2026-12-31: MITIN's own site has now been viewed in a browser, and six Apple product pages have been opened and measured ([[Apple first-hand teardown]]). The award galleries and studio sites are still second-hand. This row used to say "No reference site was viewed in a browser" | Finish the browser pass: [[To screenshot later]] |
| Breaking company email at launch | Changing where the domain points can affect mail | No DNS change without approval: [[Approvals needed before launch]] |
| Accidental charges | Several "free" tools have paid paths | [[Non-negotiables]], [[Recommended tool stack (proposal)]] |
| Repeating an old design | The brief forbids reusing the old sites' look. The old preview site was built on a night-market theme of stalls and signs ([[Old Repositories Catalog and Content (research)]]), and concept A was first drafted under the name "Night Market" | Settled 2026-12-30: concept A renamed "Spotlight"; its brief bans stalls, signs, bulbs and night-time wording. Each concept is checked against the old sites before it is shown |

## All hub notes

- **Brief:** [[Brief Summary]] · [[Non-negotiables]] · [[Master Prompt (verbatim)]]
- **Company:** [[Company Facts]] · [[Live site first-hand check]]
- **Products:** [[Catalog Overview]] · [[Products on hold]]
- **Assets:** [[Asset Overview]] · [[Permissions and red flags]] · [[Logo]]
- **Design:** [[Round 1 concepts]] · [[Reference Library]] · [[Motion language (draft)]] · [[To screenshot later]] · [[Design system]]
- **3D:** [[3D candidates (proposal)]] · [[Reference material request]] · [[Blender pipeline (proposal)]]
- **Tools:** [[Recommended tool stack (proposal)]] · [[Install inventory]] · [[Custom MITIN skills plan]] · [[MCP configuration (proposal)]]
- **Build:** [[Stack decision (proposal)]] · [[Site map (draft)]]
- **People and progress:** [[Agent roster]] · [[Session log 2026-12-31]] · [[Session log 2026-12-30]]
- **Decisions:** [[Decision log]] · [[Open questions for the owner]] · [[Answered questions]] · [[Round 1 concept links]]
- **Quality and launch:** [[Preview 1 results]] · [[Build 1 decisions and open items]] · [[QA plan (proposal)]] · [[Hosting and forms (proposal)]] · [[Approvals needed before launch]]

## Source research

[[Live Web Presence and Company Facts (research)]] · [[Old Repositories Catalog and Content (research)]] · [[Old Repositories Asset Inventory (research)]] · [[Apple and Studio Technique Teardown (research)]] · [[Award Galleries and Reference Library (research)]] · [[Claude Code Plugins and Skills (research)]] · [[Tutorial and Demo Videos (research)]] · [[MCP Servers for Design Reference and Research (research)]] · [[3D Pipeline and Tech Stack (research)]] · [[Testing QA SEO Security and Obsidian (research)]] · [[Free Hosting and Form Delivery (research)]]
