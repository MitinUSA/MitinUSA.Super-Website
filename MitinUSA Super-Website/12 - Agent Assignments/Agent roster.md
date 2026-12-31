---
type: roster
status: current
updated: 2026-12-31
---

# Agent roster

Paths are relative to the repository. Research files are in `research_notes/MITIN super website discovery and tools/`; readable copies are in this vault. The director and the primary implementation model are the ones the owner's brief names. Work is recorded here by role only.

**Status on 2026-12-31:** the first concept round is finished and ready for the owner's review. The first-hand checks of the live site and of its original images are done. A first-hand look at Apple's product pages is done: [[Apple first-hand teardown]].

## Director

| Role | Responsibility | Deliverable |
|---|---|---|
| Director | Planning, creative direction, review, owner communication | [[Dashboard]], [[Decision log]] |

## Completed research

| Role | Responsibility | Deliverable |
|---|---|---|
| Product researcher | Catalog and content of the old repositories | `old_repos_catalog_and_content.md`; [[Old Repositories Catalog and Content (research)]] |
| Asset researcher | Inventory and quality of every image, film and font | `old_repos_asset_inventory.md`, `asset_inventory.csv`; [[Old Repositories Asset Inventory (research)]] |
| Company researcher | MITIN's web presence and company facts | `live_web_presence_and_company_facts.md`; [[Live Web Presence and Company Facts (research)]] |
| Tooling researcher | Claude Code plugins and skills | `claude_code_plugins_and_skills.md`; [[Claude Code Plugins and Skills (research)]] |
| Integrations researcher | MCP servers | `mcp_servers_design_reference_and_research.md`; [[MCP Servers for Design Reference and Research (research)]] |
| 3D and tech-stack researcher | 3D pipeline and software versions | `3d_pipeline_and_tech_stack.md`; [[3D Pipeline and Tech Stack (research)]] |
| Hosting researcher | Free hosting and form delivery | `free_hosting_and_form_delivery.md`; [[Free Hosting and Form Delivery (research)]] |
| QA researcher | Testing, SEO, security and Obsidian | `testing_qa_seo_security_and_obsidian.md`; [[Testing QA SEO Security and Obsidian (research)]] |
| Motion and 3D reference analyst | Apple and studio techniques | `apple_and_studio_technique_teardown.md`; [[Apple and Studio Technique Teardown (research)]] |
| Design-reference curator | Award galleries and reference sites | `award_galleries_reference_library.md`; [[Award Galleries and Reference Library (research)]] |
| Video researcher | Tutorials and demonstrations | `tutorial_and_demo_videos.md`; [[Tutorial and Demo Videos (research)]]. Delivered while this vault was being built |

## Finished since the first entry (recorded 2026-12-31)

Role names for the newer pieces of work describe the work itself. The notes do not record a separate title for each.

| Role | Finished piece of work | Deliverable |
|---|---|---|
| Asset curator | Images for the concept prototypes | `design/concepts/round-1/assets/` |
| Three.js specialist | Shared 3D can viewer for the concept prototypes | `design/concepts/round-1/shared/` |
| Live-site checker | First-hand read of the live website, with screenshots | [[Live site first-hand check]]; screenshots in `02 - Company Research/live-site-screenshots/` |
| Original-image collector | Collected the original image files from the live site and compared them with what we had | `design/source-originals/` (`README.md`, `index.csv`); summary in [[Asset Overview]] |
| Image re-cutting | 12 can pictures of three series re-cut at double size and swapped into the concept image set (D-007). Six damaged can designs recovered at normal size; not yet added to the set | `design/source-originals/cans-2x/`, `cans-1x-replaced/` and `cans-recovered/` |
| Concept designer A | Direction A, Spotlight: one-page prototype with notes | `design/concepts/round-1/spotlight/` (`NOTES.md`) |
| Concept designer B | Direction B, Daylight Gallery: one-page prototype with notes | `design/concepts/round-1/daylight-gallery/` (`NOTES.md`) |
| Concept designer C | Direction C, Pop Supply: one-page prototype with notes | `design/concepts/round-1/pop-supply/` (`NOTES.md`) |
| Concept review | The three prototypes reviewed and checked at desktop and phone sizes. Two layout problems in short laptop windows were found and fixed afterwards (D-009) | Summary in [[Round 1 concepts]] |
| Private pages | Each concept created as a private page that only the owner can open. Nothing shared, nothing deployed (D-008) | [[Round 1 concept links]] |
| Knowledge-base specialist | This vault, brought up to date with the first-hand findings and the concept round | `MitinUSA Super-Website/`; [[Session log 2026-12-31]] |

## In progress

| Role | Responsibility | Deliverable |
|---|---|---|
| Report writer | Research report for the owner | `reports/MITIN super website discovery and tools.md` in the project folder (held back from the public repository) |
| Apple reference check | First-hand look at six Apple product pages, desktop and phone, with reduced motion on and off | Done: [[Apple first-hand teardown]], with 170 screenshots |
| Design reviewer | Read the written site design as a builder and listed what was still unclear | Done 2026-12-31: seven questions. Three went to the owner; four were settled in the design document |
| Tool test builder, Next.js | Builds the tiny throwaway test site in Next.js and measures it (D-016) | Done 2026-12-31. Not chosen. Results in `spikes/tool-test/next/RESULTS.md` (kept out of git) |
| Tool test builder, Astro | Builds the same test site in Astro and measures it (D-016) | Done 2026-12-31. Chosen (D-019). Results in `spikes/tool-test/astro/RESULTS.md` (kept out of git) |

## Corrections to the earlier roster (2026-12-31)

- The earlier roster listed the knowledge-base specialist, the asset curator and the Three.js specialist under "In progress", and the three concept designers under "To follow". Their work is finished and is now listed above.
- The earlier roster said: "The three concept folders were still empty when this was written." Each folder now holds a finished prototype and a `NOTES.md` file.

The director's concept instructions are in `design/concepts/round-1/` (`BRIEF.md` and one `DIRECTION-` file each). New assignments: use the [[Agent assignment]] template.
