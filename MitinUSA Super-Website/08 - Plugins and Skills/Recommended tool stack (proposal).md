---
type: proposal
status: awaiting-approval
updated: 2026-12-30
---

# Recommended tool stack (proposal)

Director's proposal — awaiting owner approval. Sources: [[Claude Code Plugins and Skills (research)]], [[Testing QA SEO Security and Obsidian (research)]], [[3D Pipeline and Tech Stack (research)]], [[MCP Servers for Design Reference and Research (research)]].

## Design and process skills

| Tool | Proposal | Cost, account, key | Reason |
|---|---|---|---|
| Superpowers | Keep as the process backbone | Free; none | Already active; covers planning, testing and review habits |
| Impeccable | Lead design skill | Free core; none. A paid tier exists and is not used | Covers critique, audit and polish across the whole project |
| Anthropic Frontend Design | Use for concept rounds | Free; none | Short, strong starting brief |
| Deep Research | Keep for research | Already active | Named by the owner |
| Taste Skill | Skip | Free | A third, competing art-direction voice |
| Awesome DESIGN.md | Skip | Free; paid version advertised | Copies other brands' systems |
| imagegen-skills | Skip | Needs paid image generation | Also conflicts with the authenticity rule |

"Free" still counts toward the owner's normal Claude plan limits.

## Technical skills the research also recommends

Not yet proposed for approval by the director: Vercel's web-design-guidelines and React practices, GreenSock's gsap-skills, a subset of threejs-skills, and Addy Osmani's web-quality-skills. All are free and would be copied into the repository. Note that threejs-skills targets three r188, while [[Stack decision (proposal)]] pins 0.187.0.

## Other tools, by purpose

| Purpose | Proposal | Details |
|---|---|---|
| Reference search and documentation | Sqrap, Context7, Playwright MCP, all without keys | [[MCP configuration (proposal)]] |
| Website | Next.js, React, three, GSAP and others | [[Stack decision (proposal)]] |
| 3D | Blender 5.2 LTS, glTF-Transform | [[Blender pipeline (proposal)]] |
| Testing | Playwright, axe-core, Lighthouse CI and others | [[QA plan (proposal)]] |
| Hosting | Not chosen | [[Hosting and forms (proposal)]] |

## Obsidian plugins

The owner asked us to look at Kanban, Templater, Tasks, Dataview, Calendar and Periodic Notes. All are free. The findings ([[Testing QA SEO Security and Obsidian (research)]]):

| Plugin | Finding | Proposal |
|---|---|---|
| Kanban | Its README says it is looking for new maintainers; last release May 2024. Obsidian's built-in Bases now has a Kanban view | Not recommended |
| Dataview | Development stalled since April 2025. Bases covers the need | Not recommended |
| Calendar | Last change November 2022 | Not recommended |
| Periodic Notes | Last change August 2024. Built-in Daily notes covers the need | Not recommended |
| Templater | Active, but can run code | Optional, only if built-in Templates is too limited |
| Tasks | Active | Optional, later |
| Obsidian Git | Active | Optional convenience; keep automatic push off |

These were sensible choices to ask about. Obsidian itself has since absorbed most of what they did, so the simplest and safest setup is the built-in features: Bases, Templates and Daily notes.

## Learning videos

[[Tutorial and Demo Videos (research)]] lists tutorials for these tools. **None was watched**; YouTube could not be opened. The researcher's first eight to watch include a scroll-animated 3D soda-can course (Prismic, entry 40) and a 3D product-page tutorial (Codegrid, entry 44). Many use older software versions: borrow the ideas, not the version numbers. One baking tutorial (entry 36) relies on a paid Blender add-on; do not buy it.

## Known spending traps

- `/code-review ultra` uses paid credits after a few free runs. Do not use it.
- Do not set an `OPENAI_API_KEY`; Impeccable would bill image generation to it.
- Do not use Impeccable's `login`, `pro` or `loop` commands.
- If a Claude plan limit is reached, wait for the reset; do not buy credits.

## A disagreement between researchers

The plugin researcher advised against Context7 by default, because it has paid tiers and was blocked in this session. The integrations researcher found that the free, keyless mode stops at its limit and cannot bill. The director's proposal follows the second finding, keyless only.
