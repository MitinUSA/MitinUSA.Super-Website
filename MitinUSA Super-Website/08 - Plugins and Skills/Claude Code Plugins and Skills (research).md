---
type: research
phase: 2
date: 2026-12-30
updated: 2026-12-30
status: source copy, do not edit
evidence: see note
source_file: claude_code_plugins_and_skills.md
---

# Claude Code Plugins and Agent Skills for a Premium 3D Website (zero-spend audit)

Method note: on 2026-12-30 the public repositories were cloned read-only and their SKILL.md / plugin.json / README files read directly; nothing was installed, enabled or executed. "Commit date" below is the date of the last commit touching that plugin or repo as seen in the clone. Official docs were read at code.claude.com. `context7.com` and `impeccable.style` were blocked by this session's network policy, so facts about them come from search summaries and are flagged.

"Subscription usage only" means: no separate charge, but the skill's text and any agents it starts count toward the owner's existing Claude plan limits.

## 1. What is the recommended minimal combination?

### Takeaway
Use one process plugin (Superpowers), one primary design system (Impeccable) with Anthropic's short frontend-design as the starting brief, and a small set of committed technical skills (Three.js/R3F, GSAP, Vercel, web quality). All cost $0. Commit the technical skills to the repo, because that is the only route that works identically on Windows and in cloud sessions.

### Cited Findings
| # | Candidate | Version / last change | License | Cost | Verdict |
|---|---|---|---|---|---|
| 1 | frontend-design (Anthropic) | 1.1.1 / 2026-10-26 | Apache-2.0 | Free | **Adopt** |
| 2 | Taste Skill | 2.6.0 / release 2026-12-17, repo 2026-12-26 | MIT | Free | Reject as an always-on skill; optional manual reference |
| 3 | Impeccable | 4.13.22 / 2026-12-28 | Apache-2.0 | Free core; a paid Pro/Team tier exists | **Adopt** (free core only) |
| 4 | Design (Anthropic) | 1.2.0 / 2026-09-21 | Apache-2.0 | Free | Optional, not needed |
| 5 | Awesome DESIGN.md | rolling / 2026-12-21 | MIT | Free; "Pro" is advertised | Reference only; do not install a brand file |
| 6 | imagegen-skills | 2026-10-19 | MIT | Skill free; needs an image generator Claude Code does not have | **Reject** |
| 7 | web-design-guidelines (Vercel) | 1.1.0 / 2026-11-09 | see gap below | Free | **Adopt** |
| 8a | gsap-skills (GreenSock) | 1.0.0 / 2026-04-21 | MIT | Free | **Adopt** if GSAP is chosen |
| 8b | threejs-skills (CloudAI-X) | 2026-12-23, targets three r188 | MIT | Free | **Adopt** a subset |
| 8c | web-quality-skills (Addy Osmani) | 2.0.0 / 2026-08-24 | MIT | Free | **Adopt** (accessibility, performance, SEO) |
| 8d | emilkowalski/skills | 2.0.0 / 2026-12-27 | MIT | Free | Optional (motion polish) |
| 8e | react-best-practices, react-view-transitions (Vercel) | 2026-12-11 | MIT | Free | **Adopt** the first; second optional |
| 9 | Superpowers | 7.1.0 / 2026-12-11 | MIT | Free | **Adopt** (already active) |
| 10 | Engineering / Feature Dev / PR Review Toolkit / Claude Code Setup / Code Review | see section 4 | Apache-2.0 | Free | Not needed; built-in commands cover it |
| 11a | Context7 | plugin in official marketplace; repo 2026-12-30 | MIT (npm `ctx7`) | Free tier; paid tiers with metered overage | Reject by default |
| 11b | Playwright plugin / CLI | `@playwright/mcp` 0.0.88, `@playwright/cli` 0.1.27, both 2026-12-17 | Apache-2.0 | Free | Optional; prefer Playwright as a normal dev dependency |
| 11c | skill-creator | official plugin | Apache-2.0 | Free | Already active via claude.ai account |

Sources for versions: [claude-plugins-official](https://github.com/anthropics/claude-plugins-official), [knowledge-work-plugins](https://github.com/anthropics/knowledge-work-plugins), [impeccable](https://github.com/pbakaus/impeccable), [taste-skill](https://github.com/Leonxlnx/taste-skill), [imagegen-skills](https://github.com/Leonxlnx/imagegen-skills), [awesome-design-md](https://github.com/VoltAgent/awesome-design-md), [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills), [gsap-skills](https://github.com/greensock/gsap-skills), [threejs-skills](https://github.com/CloudAI-X/threejs-skills), [web-quality-skills](https://github.com/addyosmani/web-quality-skills), [emilkowalski/skills](https://github.com/emilkowalski/skills), [superpowers](https://github.com/obra/superpowers), [npm registry](https://registry.npmjs.org/).

**Install commands for the recommended set**

Account-level (so they reach cloud sessions): turn on `frontend-design` and add the `pbakaus/impeccable` marketplace at claude.ai/customize/plugins, then start a new session. — [Install and manage plugins, Cloud session tab](https://code.claude.com/docs/en/plugins/install.md)

On the laptop, documented commands:
```
/plugin install superpowers@claude-plugins-official
/plugin install frontend-design@claude-plugins-official
/plugin marketplace add pbakaus/impeccable        (then open /plugin and install Impeccable)
```
— [Superpowers README](https://github.com/obra/superpowers/blob/main/README.md), [install docs](https://code.claude.com/docs/en/plugins/install.md), [Impeccable README](https://github.com/pbakaus/impeccable/blob/main/README.md)

Committed to the repo (run from the project root, then `git add .claude/skills`):
```
npx skills add vercel-labs/agent-skills --skill web-design-guidelines --skill vercel-react-best-practices -a claude-code --copy
npx skills add greensock/gsap-skills -a claude-code --copy
npx skills add addyosmani/web-quality-skills -a claude-code --copy
npx skills add cloudai-x/threejs-skills -a claude-code --copy --skill threejs-react-three-fiber --skill threejs-performance --skill threejs-asset-pipeline --skill threejs-loaders --skill threejs-lighting --skill threejs-materials
```
- The base commands are each project's own; `-a`, `--skill` and `--copy` ("Copy files instead of symlinking") are documented CLI flags. — [skills CLI commands](https://github.com/vercel-labs/skills/blob/main/docs/commands.md)
- The CLI (`skills` 1.13.1, published 2026-12-29, MIT) needs Node >= 22.20. — [npm](https://registry.npmjs.org/skills)
- It sends anonymous telemetry; `DISABLE_TELEMETRY=1` or `DO_NOT_TRACK=1` turns it off. — [skills README](https://github.com/vercel-labs/skills/blob/main/README.md)

### Inferences
- The combined flags above were assembled from documentation and not run. Vercel registers `react-best-practices` as `vercel-react-best-practices` (the frontmatter name, used above); if a name is not found, run the CLI with `--list`. Plain folder copy always works: `cp -r <clone>/skills/<name> .claude/skills/`.
- `--copy` matters here: symlinks are fragile on Windows and useless in a git-committed setup if they point outside the repo.
- Do not enable the same skill twice (account plugin and committed copy); both listings would load.

### Gaps
- No independent benchmark was found showing this combination beats any other; the choice rests on reading the source files.

## 2. What works in Claude Code cloud sessions and on Windows?

### Takeaway
Only two routes reach a cloud session: plugins/skills turned on for the claude.ai account, and files committed to the repo. Installing on the laptop with `/plugin install` does not. In this session only Superpowers arrived: **frontend-design and Impeccable, which the owner believes are available, are not**.

### Cited Findings
- **Direct observation in this session (2026-12-30, Claude Code 2.1.358):** the synced plugin folder holds only Superpowers 7.1.0. The account skill list shows Anthropic's skills and `superpowers:*`, but no `frontend-design` or `impeccable`. The plugin directory search returns frontend-design with `enabled: false`; Impeccable did not appear in that search. — observed locally via the session's ListSkills/SearchPlugins tools; not a public source
- "Plugins you install on your computer at user or local scope aren't available in cloud sessions." Fix: add the plugin at claude.ai/customize/plugins and start a new session. — [Install docs](https://code.claude.com/docs/en/plugins/install.md)
- A repo's `.claude/skills/`, `.claude/agents/`, `.claude/commands/`, `.claude/rules/` and `CLAUDE.md` are available in cloud sessions. `~/.claude/skills/` is not. — [Cloud environments](https://code.claude.com/docs/en/cloud-environments.md)
- Marketplaces declared in the repo's `.claude/settings.json` (`extraKnownMarketplaces`) are **not** added in Anthropic-hosted cloud sessions, because that needs the workspace-trust dialog. So committing plugin settings does not deliver third-party plugins to the cloud. — [Plugin loading reference](https://code.claude.com/docs/en/plugins/loading.md)
- Repo hooks and `.mcp.json` work in the cloud only if the session started with one repository and none was added since. Repo `allow` permission rules do not apply there. Cloud threads inside a claude.ai Project load even less and can skip skills. — [Cloud environments](https://code.claude.com/docs/en/cloud-environments.md)
- `.claude/settings.local.json` is not in the clone, so it never reaches the cloud. — [Settings](https://code.claude.com/docs/en/settings.md)
- Cloud sessions count toward plan limits, with no separate VM charge. — [Claude Code on the web](https://code.claude.com/docs/en/claude-code-on-the-web.md)
- Playwright's browser CDN (`cdn.playwright.dev`) is blocked here (HTTP 403), but Chrome is preinstalled at `/usr/bin/google-chrome`, with `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers` and browser download disabled. — observed locally
- Impeccable's engine binary (about 31 MB for Linux) redirects from GitHub Releases to `release-assets.githubusercontent.com`; a headers-only request succeeded from this session. That host is on the default allowlist. — observed locally; [Cloud environments](https://code.claude.com/docs/en/cloud-environments.md)
- **Windows, Superpowers:** its session hook uses a wrapper that looks for Git for Windows' bash. — [run-hook.cmd](https://github.com/obra/superpowers/blob/main/hooks/run-hook.cmd)
- **Windows, Impeccable:** ships a native `impeccable.cmd` launcher and Windows x64/ARM64 handling, and runs Windows CI. A comment inside the launcher still says it is "not yet [exercised] on a real Windows machine". — [impeccable.cmd](https://github.com/pbakaus/impeccable/blob/main/plugin/skills/impeccable/scripts/impeccable.cmd), [ci.yml](https://github.com/pbakaus/impeccable/blob/main/.github/workflows/ci.yml)
- Sandboxing of shell commands is unavailable on native Windows ("On Windows, commands run without a sandbox"). — [Claude Code on the web](https://code.claude.com/docs/en/claude-code-on-the-web.md)

### Inferences
- Pure-Markdown skills (frontend-design, Vercel, GSAP, Three.js, Addy, Emil) have no platform dependency and should work on Windows, WSL and Linux.
- On Windows install Git for Windows and Node 22.20+ before using Superpowers and `npx skills`.
- WSL keeps its own home directory, so plugins installed natively on Windows are not automatically present inside WSL.
- Playwright tests in the cloud should use the installed Chrome (`channel: 'chrome'`) or the preinstalled browsers, not `playwright install`.

### Gaps
- No Windows machine was available; Windows behavior is from source and docs, not testing.
- The hook behavior of an account-synced Impeccable in the cloud was not tested. Superpowers' synced hook files are present in this session, which suggests plugin hooks are delivered.

## 3. Design candidates in detail

### Takeaway
Three skills (frontend-design, Taste, Impeccable) each try to own art direction and disagree on specifics. Pick one lead. Impeccable is the best fit because it covers critique, audit and polish across the whole project, not just first generation.

### Cited Findings

**1. Frontend Design (Anthropic)**
- One SKILL.md; no hooks, agents or MCP. — [source](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/frontend-design)
- Core principles: act as a studio design lead; ground choices in the client's subject matter; make a token plan (4-6 named colors, type roles, layout, principles), check it against the generic default, then build; spend boldness in one place; screenshot and self-critique; write copy from the user's perspective. — [SKILL.md](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/frontend-design/skills/frontend-design/SKILL.md)
- It lists AI-design tells to avoid: cream plus serif plus terracotta, near-black plus one acid accent, identical rounded cards, all-caps eyebrow labels, "01/02/03" markers, fade-and-slide-up on every section. "The brief's own words always win." — same file
- Install: `/plugin install frontend-design@claude-plugins-official`, or "Add to Claude" on the marketplace page (listed for Claude Code and claude.ai; 1,134,112 installs shown). — [marketplace page](https://claude.com/marketplace/plugins/frontend-design)
- Cost: free, no account beyond Claude, no key. Subscription usage only.

**2. Taste Skill**
- Now v2.6: skill `design-taste-frontend` plus `taste-copywriting`, many Node scripts, and a `Stop` hook declared in the skill's own frontmatter that runs `gate.mjs` with a 600-second timeout. — [SKILL.md](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/SKILL.md)
- Core: clear offer in three seconds; run `style.mjs` to draw a direction; at least eight distinct sections for full sites; plain language; no invented claims; browser check with `look.mjs`. It bans rules, routine arrows, eyebrows, card trios, badges and glow, and allows serif only on request or for supplied identity. — same file
- Install: `npx skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"`, or `/plugin marketplace add Leonxlnx/taste-skill` then `/plugin install taste-skill@taste-skill`. — [README](https://github.com/Leonxlnx/taste-skill/blob/main/README.md)
- Needs Node 22+ and Chrome/Edge; no account or API key for the compact package. — same README
- The skill folder in the full repo is about 122 MB. — measured in the clone

**3. Impeccable**
- One skill with 24 commands (`critique`, `audit`, `polish`, `animate`, `overdrive`, `typeset`, `layout`, `optimize`, `adapt`, `live`, and others), five subagents, hooks on SessionStart / Edit|Write / Stop, and a native detector with 63 deterministic rules needing no LLM or API key. — [README](https://github.com/pbakaus/impeccable/blob/main/README.md), [hooks.json](https://github.com/pbakaus/impeccable/blob/main/plugin/hooks/hooks.json)
- Core: finish the job; "looks before code" (the user picks a visual direction on a local decision page before implementation); match ambition to the page's mode (Persuade, Operate, Read, Experience); "the brief wins"; refinement preserves, redesign replaces; verify rendered pages. It keeps `PRODUCT.md` and `DESIGN.md`. — [SKILL.md](https://github.com/pbakaus/impeccable/blob/main/plugin/skills/impeccable/SKILL.md)
- `overdrive` covers WebGL/WebGPU, shaders, scroll-driven animation and view transitions, and must propose 2-3 directions and get the user's pick first. — [overdrive.md](https://github.com/pbakaus/impeccable/blob/main/plugin/skills/impeccable/reference/overdrive.md)
- Install: `npx impeccable install` (scripted: `--providers=claude --scope=project`), or `/plugin marketplace add pbakaus/impeccable`, or copy `.claude/skills/impeccable`. A manual copy "skips the design hook and subagents". — [README](https://github.com/pbakaus/impeccable/blob/main/README.md)
- The project hook is written to `.claude/settings.local.json` by default. — [hooks.md](https://github.com/pbakaus/impeccable/blob/main/plugin/skills/impeccable/reference/hooks.md)
- **Cost risk 1:** if `OPENAI_API_KEY` is set, it offers image generation "billed to the user's key". With no key, that path exits with an error. — [CLI-CONTRACT.md](https://github.com/pbakaus/impeccable/blob/main/docs/CLI-CONTRACT.md)
- **Cost risk 2:** a paid tier exists: Pro reported at $20/month and Team at $50/seat/month; work inside your own agent is "never metered". From a search summary; the page could not be opened. — [impeccable.style/docs/what-costs-what](https://impeccable.style/docs/what-costs-what)
- The core needs no account ("No account needed"). — [README](https://github.com/pbakaus/impeccable/blob/main/README.md)
- Privacy: telemetry is asked once and can be refused; disable with `npx impeccable telemetry off`, `DO_NOT_TRACK=1` or `"telemetry": false`; `IMPECCABLE_OFFLINE=1` skips all network fetches. — same README
- Security: hooks run the engine unsandboxed with the agent's environment and network access, and run even if the model's own commands are denied. Downloaded binaries are checksum-verified. — [hooks.md](https://github.com/pbakaus/impeccable/blob/main/plugin/skills/impeccable/reference/hooks.md), [README](https://github.com/pbakaus/impeccable/blob/main/README.md)

**4. Design (Anthropic, knowledge-work-plugins)**
- Seven skills: accessibility-review, design-critique, design-handoff, design-system, research-synthesis, user-research, ux-copy. Connectors for Slack, Figma, Linear, Asana, Atlassian, Notion, Intercom, Gmail, Google Calendar. — [design plugin](https://github.com/anthropics/knowledge-work-plugins/tree/main/design)
- Core: structured critique (first impression, usability, hierarchy, consistency, accessibility); WCAG 2.1 AA checklist. Aimed at product-design teams working from Figma. — [design-critique](https://github.com/anthropics/knowledge-work-plugins/blob/main/design/skills/design-critique/SKILL.md), [accessibility-review](https://github.com/anthropics/knowledge-work-plugins/blob/main/design/skills/accessibility-review/SKILL.md)
- Install: `claude plugin marketplace add anthropics/knowledge-work-plugins` then `claude plugin install design@knowledge-work-plugins`. — [README](https://github.com/anthropics/knowledge-work-plugins/blob/main/design/README.md)

**5. Awesome DESIGN.md**
- Not a skill or plugin: 134 Markdown files describing the visual systems of real brands, to be copied to a project root as `DESIGN.md`. MIT; files are provided "as is". It promotes "DESIGN.md Pro" on getdesign.md. — [README](https://github.com/VoltAgent/awesome-design-md/blob/main/README.md)
- The Apple file reproduces Apple's palette and SF Pro type. — [apple/DESIGN.md](https://github.com/VoltAgent/awesome-design-md/blob/main/design-md/apple/DESIGN.md)

**6. imagegen-skills**
- Four prompt skills: imagegen-frontend-web, imagegen-frontend-mobile, brandkit, image-to-code. The first three "produce images only. Use them with ChatGPT Images, Codex image mode or any agent that can generate images"; `image-to-code` needs an agent that can do both. — [README](https://github.com/Leonxlnx/imagegen-skills/blob/main/README.md)
- `image-to-code` describes itself as a skill "for Codex". — [SKILL.md](https://github.com/Leonxlnx/imagegen-skills/blob/main/skills/image-to-code/SKILL.md)
- No API key or billing is mentioned in its Markdown files. — text search of the clone

**7. Web Design Guidelines (Vercel)**
- One review skill. It now bundles the rules (pinned snapshot of web-interface-guidelines) and says not to fetch them from the network. — [SKILL.md](https://github.com/vercel-labs/agent-skills/blob/main/skills/web-design-guidelines/SKILL.md)
- Core: checks code and reports `file:line` findings on semantic HTML, focus states, forms, `prefers-reduced-motion`, compositor-only animation, image dimensions, safe areas, URL state and pause controls for motion over five seconds. — [command.md](https://github.com/vercel-labs/web-interface-guidelines/blob/main/command.md)
- Install: `npx skills add vercel-labs/agent-skills --skill web-design-guidelines -a claude-code`. — [skills README](https://github.com/vercel-labs/skills/blob/main/README.md)

**8. Other free skills**
- **gsap-skills:** eight skills (core, timeline, ScrollTrigger, plugins, React, frameworks, performance, utils), from GreenSock. States that GSAP is free including all former Club plugins and commercial use. Install `npx skills add https://github.com/greensock/gsap-skills` or `/plugin marketplace add greensock/gsap-skills`. — [README](https://github.com/greensock/gsap-skills/blob/main/README.md)
- GSAP itself (3.15.1, 2026-11-04) uses its own "Standard 'no charge' license", not an open-source one. — [npm](https://registry.npmjs.org/gsap)
- **threejs-skills:** 18 skills targeting three r188, React Three Fiber 9.8, drei 10.7 and gltf-transform 4.5; includes current renames that models get wrong (`RGBELoader` to `HDRLoader`, `Clock` to `Timer`). Current npm versions match: three 0.188.0, R3F 9.8.2. Install `npx skills add cloudai-x/threejs-skills`; no Claude plugin manifest. — [README](https://github.com/CloudAI-X/threejs-skills/blob/main/README.md), [three](https://registry.npmjs.org/three), [R3F](https://registry.npmjs.org/@react-three/fiber)
- **web-quality-skills:** six skills (web-quality-audit, performance, core-web-vitals, accessibility for WCAG 2.2, seo, best-practices). v2 separates field data, lab runs and static inspection. It is labeled unofficial. Install `npx skills add addyosmani/web-quality-skills`, or `/plugin marketplace add addyosmani/web-quality-skills` then `/plugin install web-quality-skills@addy-web-quality-skills`. — [README](https://github.com/addyosmani/web-quality-skills/blob/main/README.md)
- **emilkowalski/skills:** 17 skills. `emil-design-eng` first asks whether something should animate at all, then picks curve and duration; `apple-design` translates Apple's WWDC motion talks to the web; `choreograph` coordinates multiple elements. Install `/plugin marketplace add emilkowalski/skills` then `/plugin install emil@emilkowalski`. — [README](https://github.com/emilkowalski/skills/blob/main/README.md)
- **react-best-practices:** 40+ React/Next.js performance rules. The same repo also contains `vercel-optimize` and `deploy-to-vercel`, which concern Vercel accounts and are not needed. — [agent-skills README](https://github.com/vercel-labs/agent-skills/blob/main/README.md)

**Known conflicts**
- Impeccable "started from Anthropic's frontend-design skill", so the two overlap by design. — [Impeccable README](https://github.com/pbakaus/impeccable/blob/main/README.md)
- A 21st.dev guide recommends one design-direction skill per project; it is a vendor blog, and no documented runtime clash was found. — [21st.dev](https://21st.dev/blog/impeccable-vs-taste-skill) (read via search summary)
- Direction: Impeccable makes the user choose on a decision page; Taste says to build the first viable draw; frontend-design has Claude self-review a plan. — SKILL.md files cited above
- Motion: Vercel's rules say animate `transform`/`opacity` only; Impeccable says those are "not the entire palette". — [command.md](https://github.com/vercel-labs/web-interface-guidelines/blob/main/command.md), [animate.md](https://github.com/pbakaus/impeccable/blob/main/plugin/skills/impeccable/reference/animate.md)
- Process: Superpowers requires brainstorming before creative work, then hands over to implementation skills such as frontend-design. Impeccable has its own `shape`/`init` flow. — [using-superpowers](https://github.com/obra/superpowers/blob/main/skills/using-superpowers/SKILL.md)
- Hooks: Taste and Impeccable both run a check when Claude stops. — SKILL.md and hooks.json cited above

### Inferences
- Suggested precedence to write into `CLAUDE.md`: (1) owner brief and approved MITIN `DESIGN.md`; (2) Superpowers for process; (3) Impeccable for design decisions and review; (4) frontend-design only for the first concept round; (5) Vercel guidelines and web-quality as the pass/fail gate for accessibility and performance.
- All three design skills restrain scattered animation. That fits the brief's own "do not animate everything", but the ambition for 3D must be stated explicitly in the brief so the skills treat it as pinned.
- In a cloud session the owner probably cannot open Impeccable's localhost decision page. Have Claude present directions as screenshots or an artifact, or run that step on the laptop.
- To keep Impeccable at $0: do not set `OPENAI_API_KEY`, do not run its `login`, `pro` or `loop` commands, and never enter payment details.
- For Impeccable in the cloud, prefer the account-level plugin (hooks included). If it is committed to the repo instead, the default hook location will not travel; run the detector manually or in CI with `npx impeccable detect src/`.
- Free replacement for imagegen-skills: original Blender renders plus Impeccable's code-led path, with real MITIN photography.
- Using a brand's DESIGN.md (especially Apple's) would conflict with the "do not copy Apple" rule; generate MITIN's own with `/impeccable document`.

### Gaps
- vercel-labs/agent-skills has no root LICENSE file; several skills declare `license: MIT` in frontmatter but `web-design-guidelines` does not. The underlying rules repo is MIT ([web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines/blob/main/LICENSE)).
- Impeccable's exact Pro features and privacy page could not be read directly.
- `pmndrs/skills` was not reachable as a public repo, so no official React Three Fiber skill was confirmed.

## 4. Engineering candidates in detail

### Takeaway
Superpowers plus Claude Code's built-in `/code-review`, `/simplify`, `/security-review`, `/run` and `/verify` cover the need. The official add-on plugins are free but largely duplicate these. One built-in option does cost money: `/code-review ultra`.

### Cited Findings

**9. Superpowers**
- 15 skills (brainstorming, writing-plans, executing-plans, subagent-driven-development, TDD, systematic-debugging, verification-before-completion, worktrees, code-review pair, writing-skills, and others) and one SessionStart hook. — [repo](https://github.com/obra/superpowers)
- Core: check for a skill before any response; process skills before implementation skills; design approval before code; test first; evidence before claiming completion. User instructions such as CLAUDE.md take precedence over skills. Subagents given a specific task are told to skip `using-superpowers`. — [using-superpowers](https://github.com/obra/superpowers/blob/main/skills/using-superpowers/SKILL.md)
- Install: `/plugin install superpowers@claude-plugins-official`, or `/plugin marketplace add obra/superpowers-marketplace` then `/plugin install superpowers@superpowers-marketplace`. — [README](https://github.com/obra/superpowers/blob/main/README.md)
- Version difference: the official marketplace clone pinned the 7.0.2 commit; the author's marketplace and this cloud session have 7.1.0, which asks fewer brainstorming questions. — [marketplace.json](https://github.com/anthropics/claude-plugins-official/blob/main/.claude-plugin/marketplace.json), [release notes](https://github.com/obra/superpowers/blob/main/RELEASE-NOTES.md)
- Telemetry: an optional visual companion loads a logo from the author's site with the version number. Disable with `SUPERPOWERS_DISABLE_TELEMETRY=1`. — [README](https://github.com/obra/superpowers/blob/main/README.md)

**10. Official plugins** (all `claude-plugins-official` unless noted; `/plugin install <name>@claude-plugins-official`)
- **feature-dev 1.0.1** (2026-10-26): one command, three agents; seven-phase flow with 2-3 explorer and 2-3 architect agents and mandatory questions. Overlaps Superpowers' brainstorm/plan flow. — [source](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/feature-dev)
- **pr-review-toolkit 1.0.1** (2026-10-26): one command, six agents (comments, tests, silent failures, types, code, simplifier). — [source](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/pr-review-toolkit)
- **code-review 1.0.1** (2026-10-26): one command; four parallel reviewers plus validators, high-signal issues only; needs an authenticated `gh` CLI. — [source](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/code-review)
- **claude-code-setup 1.0.1** (2026-12-03): one read-only skill that recommends hooks, skills, MCP servers and subagents. — [source](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/claude-code-setup)
- **engineering 1.2.1** (2026-12-14, knowledge-work-plugins): ten skills (architecture/ADR, code-review, debug, deploy-checklist, documentation, incident-response, standup, system-design, tech-debt, testing-strategy) plus connectors such as Datadog and PagerDuty. Install `claude plugin install engineering@knowledge-work-plugins` after adding that marketplace. — [source](https://github.com/anthropics/knowledge-work-plugins/tree/main/engineering)
- **security-guidance 2.0.27** (found in passing): pattern warnings plus LLM reviews on Stop and commit, on the newest Opus by default. — [README](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/security-guidance/README.md)

**Built-in commands**
- `/code-review` (with `--fix`), `/simplify` and `/security-review` ship with Claude Code. — [Commands](https://code.claude.com/docs/en/commands.md)
- **Spending trap:** `/code-review ultra` (alias `/ultrareview`) "includes 3 free runs on Pro, Max, and Ultra, then requires usage credits". — [Commands](https://code.claude.com/docs/en/commands.md)
- **Spending trap:** when a plan limit is hit, Claude Code can offer to add usage credits or upgrade. Waiting for the reset is also offered. — same page

**11. Others**
- **Context7:** the plugin is only a remote MCP server at `mcp.context7.com`. An API key is "recommended" for higher limits. — [.mcp.json](https://github.com/anthropics/claude-plugins-official/blob/main/external_plugins/context7/.mcp.json), [README](https://github.com/upstash/context7/blob/master/README.md)
- Free tier reported as 1,000 calls/month with a key, then requests stop (20 bonus calls/day). Paid plans charge for extra calls. No anonymous limit found. From search summary. — [plans-pricing](https://context7.com/docs/plans-pricing)
- `context7.com` did not resolve in this cloud session. — observed locally
- **Playwright plugin:** runs `npx @playwright/mcp@latest`; local, no account. — [.mcp.json](https://github.com/anthropics/claude-plugins-official/blob/main/external_plugins/playwright/.mcp.json)
- **Playwright CLI:** Microsoft says the CLI plus skill is the better fit for coding agents because it uses fewer tokens than MCP. `npm install -g @playwright/cli@latest`, then `playwright-cli install --skills=claude`. — [README](https://github.com/microsoft/playwright-cli/blob/main/README.md)
- **skill-creator:** builds, evaluates and tunes skills. `/plugin install skill-creator@claude-plugins-official`. — [Skills docs](https://code.claude.com/docs/en/skills.md)

### Inferences
- Multi-agent plugins (feature-dev, pr-review-toolkit, security-guidance) spend plan quota quickly. On a zero-spend policy that is the real cost.
- Turn off usage credits in the account's billing settings and forbid `ultra` in `CLAUDE.md`. A repo permission rule could help but was not tested.
- Context7 replacement: read docs from the installed packages in `node_modules`, or raw GitHub files, both reachable in the cloud.
- Pin the Playwright version in `package.json`; `@latest` in the plugin means unreviewed updates.

### Gaps
- Whether the owner's account currently has usage credits or auto-reload enabled is unknown; only the owner can check.

## 5. How do project-level skills work today?

### Takeaway
Put each skill at `.claude/skills/<name>/SKILL.md` and commit it. It is available on Windows and in cloud sessions, and subagents can use it. Fifteen custom skills are fine if each description is short and starts with the use case.

### Cited Findings
- **Frontmatter:** all fields optional, `description` strongly recommended. Useful ones: `name`, `description`, `when_to_use`, `argument-hint`, `arguments`, `disable-model-invocation`, `user-invocable`, `allowed-tools`, `disallowed-tools`, `model`, `effort`, `context: fork`, `agent`, `background`, `hooks`, `paths`, `shell`, `metadata`. Unknown fields are ignored. Malformed YAML loads the skill with no metadata, so Claude cannot match it. — [Skills](https://code.claude.com/docs/en/skills.md)
- **Discovery:** loaded from the start directory and every parent up to the repo root; nested `.claude/skills/` load when Claude touches files there. Edits are picked up live; `/reload-skills` forces it. — same page
- **Invocation:** by the user as `/name`, or automatically from the description. `disable-model-invocation: true` makes it user-only; `user-invocable: false` makes it Claude-only. — same page
- **Name collisions:** enterprise overrides personal, and personal overrides project. Plugin skills are namespaced and cannot collide. `synced` and `anthropic-skills` are reserved. — same page
- **Size:** keep SKILL.md under 500 lines and move detail to supporting files. `description` plus `when_to_use` is cut at 1,536 characters. — same page
- **Listing budget:** all descriptions share about 1% of the model's context window. On overflow, names stay but descriptions of the least-used skills are dropped. Raise with `skillListingBudgetFraction` (for example `0.02`) or `SLASH_COMMAND_TOOL_CHAR_BUDGET`; check with `/doctor` and `/skill-doctor`. — same page
- **Persistence:** an invoked skill stays in context for the session. After compaction only the first 5,000 tokens of each skill are kept, 25,000 combined. Put key rules first. — same page
- **Subagents:** can discover and invoke project, user and plugin skills through the Skill tool by default. The agent's `skills:` field preloads full content (first 32 names) but does not restrict access. Skills with `disable-model-invocation: true` cannot be preloaded. — [Subagents](https://code.claude.com/docs/en/sub-agents.md)
- **Validation:** `claude plugin validate .claude/skills` finds frontmatter errors (v2.1.233+). — [Skills](https://code.claude.com/docs/en/skills.md)
- **Hard rules belong in hooks**, not skills, because Claude may skip skill guidance. — same page

### Inferences
- Prefix all 15 custom skills with `mitin-` (for example `mitin-motion`). Addy's skills use generic names (`performance`, `accessibility`, `seo`), and a personal skill with the same name would silently win on the laptop only.
- Budget: 15 custom skills, 15 Superpowers, 16 Anthropic account skills and about 23 committed third-party skills is roughly 70 entries. Keep custom descriptions under about 250 characters and set `skillListingBudgetFraction` to `0.02`-`0.03` in the committed `.claude/settings.json`. That file is read in single-repo cloud sessions.
- Use `paths` (for example `src/three/**`) for 3D-only skills and `disable-model-invocation: true` for deploy or release skills.
- Write skills in plain Markdown, or with Node scripts, not bash, so they run on native Windows and Linux. Add `.gitattributes` line-ending rules if any shell scripts are included.
- Review every third-party skill before committing: project skills' `allowed-tools` apply even in untrusted folders, per the Skills page.

### Gaps
- The skill count at which listing truncation starts depends on the model's context size and was not measured.

## 6. What is rejected, and what replaces it?

### Takeaway
Nothing in the recommended set needs payment, an API key or a new account. Items below fail the policy, duplicate something, or do not work with Claude Code alone.

### Cited Findings
| Rejected | Reason | Free alternative |
|---|---|---|
| imagegen-skills | Needs ChatGPT Images, Codex or another image generator ([README](https://github.com/Leonxlnx/imagegen-skills/blob/main/README.md)) | Blender renders, real product photos, code-led concepts |
| Impeccable Pro / Team / Loop | Paid tier, reported $20/month and up ([pricing, via search](https://impeccable.style/docs/what-costs-what)) | Impeccable's free core |
| Impeccable image generation | Billed to an OpenAI key ([contract](https://github.com/pbakaus/impeccable/blob/main/docs/CLI-CONTRACT.md)) | Same as above |
| Context7 | Metered paid tiers, key recommended, blocked in this cloud session ([README](https://github.com/upstash/context7/blob/master/README.md)) | threejs-skills, gsap-skills, package docs |
| `/code-review ultra` | Usage credits after 3 free runs ([Commands](https://code.claude.com/docs/en/commands.md)) | `/code-review high` |
| Taste Skill (always-on) | Free, but a third competing art director with its own Stop hook ([SKILL.md](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/SKILL.md)) | Impeccable |
| DESIGN.md brand files; "Pro" | Copies another brand; paid upsell ([README](https://github.com/VoltAgent/awesome-design-md/blob/main/README.md)) | MITIN's own DESIGN.md |
| Feature Dev, PR Review Toolkit, Code Review, Engineering, Design | Free but duplicate Superpowers, built-ins or Impeccable (section 4) | Built-in commands |

### Inferences
- If the owner specifically wants to try Taste Skill, run it once on a throwaway branch for a comparison concept, with Impeccable disabled, using the compact release rather than the full repo.

### Gaps
- Prices for Impeccable and Context7 should be rechecked on their own sites. They do not affect the recommendation because no paid tier is used.
