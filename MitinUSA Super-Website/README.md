---
type: guide
status: current
updated: 2026-12-30
---

# MitinUSA Super-Website: project vault

This folder is the project's memory. It holds the brief, the research, the decisions, the open questions and the plans for the new MITIN website. Start at [[Dashboard]].

## Open it in Obsidian on Windows

1. Install Obsidian from obsidian.md. The app needs no account. Do not buy Sync, Publish or a commercial licence; the research found none of them necessary ([[Testing QA SEO Security and Obsidian (research)]]).
2. Get a copy of the repository onto the laptop, in a short path outside OneDrive, for example `C:\dev\MitinUSA.Super-Website`.
3. In Obsidian choose **File → Open folder as vault**.
4. Select the folder `MitinUSA Super-Website` **inside** the repository, not the whole repository.
5. Turn on these built-in (core) plugins: Bases, Templates, Daily notes, Properties, Backlinks. Set the template folder to `Templates`.

No community plugin is needed to read anything here.

## Folder map

| Folder | What is in it | Start with |
|---|---|---|
| 00 - Project Dashboard | Status, blockers, risks | [[Dashboard]] |
| 01 - Project Brief | The owner's full brief and its rules | [[Brief Summary]] |
| 02 - Company Research | What is and is not verified about MITIN | [[Company Facts]] |
| 03 - Product Catalog | Products on the old sites; items on hold | [[Catalog Overview]] |
| 04 - Brand Assets | Images, logo, permissions | [[Asset Overview]] |
| 05 - Design References | Reference sites, motion draft | [[Reference Library]] |
| 06 - Design System | The design system of the chosen direction, Daylight Gallery, as built: colors, type, spacing, a room color for every series. The three round 1 concepts are described here too | [[Design system]] · [[Round 1 concepts]] |
| 07 - 3D Product Research | Which products to model, what we need | [[3D candidates (proposal)]] |
| 08 - Plugins and Skills | Tools, installs, custom skills | [[Recommended tool stack (proposal)]] |
| 09 - MCP Integrations | Proposed connections to outside tools | [[MCP configuration (proposal)]] |
| 10 - Blender and 3D | How models get made and delivered | [[Blender pipeline (proposal)]] |
| 11 - Technical Architecture | Web stack and page list | [[Stack decision (proposal)]] |
| 12 - Agent Assignments | Who does what | [[Agent roster]] |
| 13 - Development Progress | Dated session logs | [[Session log 2026-12-30]] |
| 14 - Decisions and Questions | Decisions, open and answered questions | [[Open questions for the owner]] |
| 15 - Quality Assurance | Test plan, what was checked on the first preview, and the decisions and open items of the first build stage | [[QA plan (proposal)]] · [[Preview 1 results]] · [[Build 1 decisions and open items]] |
| 16 - Launch Preparation | Hosting, forms, approvals | [[Hosting and forms (proposal)]] |
| Templates | Blank notes to copy | [[Decision]], [[Question]], [[Reference site]], [[Agent assignment]], [[Session log]] |

## How to read a note

- Files ending in **(research)** are the researchers' original reports. Treat them as sources: do not rewrite them.
- Every other note is a short summary that links back to its source.
- **(proposal)** and **(draft)** mean the owner has not approved it.
- **VERIFIED**, **UNVERIFIED** and **CONFLICTING** are used exactly as defined in [[Company Facts]].

## Two rules that never change

1. **Never store passwords, keys, tokens, recovery codes, customer details or inquiry contents here.** The same goes for supplier prices, contracts and private email addresses.
2. **The GitHub repository is public.** Anything pushed can be read by anyone, and Git history keeps deleted files. Folders 02, 03, 04 and 14, and the owner's full brief ([[Master Prompt (verbatim)]]), are therefore held back from GitHub until the owner decides (see D-003 in [[Decision log]]). If you are reading this on GitHub, those folders may be missing and links to them will not lead anywhere.

On GitHub, `[[links]]` appear as plain text; they are clickable only in Obsidian.
