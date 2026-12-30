---
type: research
phase: 2
date: 2026-12-30
updated: 2026-12-30
status: source copy, do not edit
evidence: see note
source_file: tutorial_and_demo_videos.md
---

# Tutorial and Demonstration Videos (watch-list, as of 30 December 2026)

**No video on this list was watched.** YouTube pages could not be opened from this session, so every entry rests on search listings, public transcripts, creators' own metadata, companion repositories or third-party catalogues.

How to read the tables:

- **Date.** A plain date is stated by a source. `~date` is calculated from the "N days ago" age in the search index; this method matched four videos with known dates, so expect an error of a day or two. "Date unverified" means neither was available.
- **Evidence.**
  - `T` = transcript read (auto-caption copy in a public repo). `T-open` = only the opening read.
  - `D` = description or chapters read (creator's own metadata, companion repo, or a listing with content detail).
  - `D-3P` = I read a third party's notes or catalogue entry about the video, not the video's own page.
  - `S` = search-result snippet or title only.
- **Windows.** "Unknown" means no source said. Web tooling (Node, three.js, GSAP) and Blender both run on Windows, so "expected OK" is my inference, not something the video states.
- **Phase.** Discovery/design, Implementation, 3D and motion, Testing, Refinement.
- **Rel.** = relevance to the MITIN project: H, M or L.
- Section A of each topic lists videos where the title **and** channel were confirmed. Videos whose channel could not be confirmed are in the final section, "Reserve list".

## Claude Code: website workflows, subagents, MCP, Windows

### Takeaway
The two DesignCode videos are the closest match to this project (real 3D sites built with Claude Code). Leon van Zyl's pair is the only channel-confirmed material that covers native Windows.

### Cited Findings

| # | Title / channel / link | Date, length | What is demonstrated; tools | Current? | Windows | Rel. / phase | Evidence |
|---|---|---|---|---|---|---|---|
| 1 | "I Built This 3D Site in Claude Code Without Writing Three.js" (also catalogued as "My Whole Claude Code Workflow for a 3D Website, From A to Z") — DesignCode — [video](https://www.youtube.com/watch?v=I96tdKCCI3g) | 2026-11-03, 13:17 | One-scene scroll site: references, plan, build, then repeated screenshot-vs-target critique rounds. Claude Code with Opus 5.5, Mobbin connector, `dream-loop` skill. **Paid Mobbin sponsorship** ([notes](https://github.com/ymauhn/casa-chales-3d/blob/HEAD/docs/pesquisa/video-I96tdKCCI3g.md), [second catalogue](https://github.com/KBT887/Mira/blob/HEAD/01_evidence/INDEX.md)) | Yes | Unknown | H / design, 3D, refinement | D-3P |
| 2 | "How I Build Insane Three.js Websites With Claude Opus 5" — DesignCode — [video](https://www.youtube.com/watch?v=G-F5Qvy-7KM) | 2026-08-14 | Building three.js sites with Claude ([date and channel](https://github.com/razvangeangu/skills/blob/HEAD/skills/ui-ux-craft/references/sources.md); [a developer who followed it](https://github.com/FriendlyUser/astro-tech-blog)) | Yes | Unknown | H / implementation, 3D | D-3P |
| 3 | "How to Design With Claude Code (It's OVER for Figma)" — Riley Brown — [video](https://www.youtube.com/watch?v=KAX0cWk1fJE) | 2026-03-09 | Connects Claude Code to the Paper design tool over MCP, designs a personal site, then turns it into a web page. Hype title, real workflow. Runs with permissions bypassed: do not copy that ([transcript copy](https://github.com/projectbetterclass/youtube-digest/blob/HEAD/data/archive/KAX0cWk1fJE/transcript.md)) | Yes | **macOS steps shown** (Applications folder, Command key) | M / design | T-open |
| 4 | "Design with Claude Code: The Designer's Guide" — UI Collective — [video](https://www.youtube.com/watch?v=JMQ0X_si144) | 2026-02-23, 16:10 | Claude Code for designers ([listing with length](https://github.com/tylerprogramming/content)) | Mostly; predates later releases | Unknown | M / design | D-3P |
| 5 | "Claude Code Sub-Agents: Step-by-Step Beginner Tutorial" — Thetips4you — [video](https://www.youtube.com/watch?v=MbKUeufUZIY) | 2026-03-31 | Creating and configuring subagents, each with its own context and tools ([channel](https://github.com/Mojtaba-Alehosseini/learn-claude/blob/HEAD/research/reports/youtube-dev-2026-08-22.json), [date](https://github.com/KavasiMihaly/Claude-Code-Handbook)) | Yes | Unknown | M / implementation | D-3P |
| 6 | "Claude Code MCP: How to Add MCP Servers (Complete Guide)" — Leon van Zyl (channel inferred from description links) — [video](https://www.youtube.com/watch?v=DfWHX7kszQI) | ~2025-07-21 | Remote and STDIO servers, environment variables, **Windows install without WSL**. Also listed by the [developer-roadmap project](https://github.com/nilbuild/developer-roadmap) | Concepts yes; predates plugin marketplace, so check commands | **Yes, Windows-specific** | H / setup | D |
| 7 | "Claude Code on Windows - EASY Setup & Cursor Integration" — Leon van Zyl (inferred the same way) — [video](https://www.youtube.com/watch?v=hpMrTabldEY) | ~2025-07-14 | Native Windows setup without WSL: Node.js, npm install, sign-in, editor integration. Used in a [university course's Windows setup page](https://github.com/kerryback/busi722/blob/HEAD/files/setup-windows.md) | **Partly outdated**: npm route; newer videos show a PowerShell installer | **Yes, Windows-specific** | M / setup | D |

### Inferences
- The render, compare with target, score, repeat loop in #1 fits the brief's requirement for two real refinement passes.
- For Windows installation, use the official docs first and a video only as visual support.

### Gaps
- No official Anthropic video was found for website building, plugins or skills.
- Several 2026 Windows install videos exist but their channels are unconfirmed (see Reserve list).

## Anthropic Frontend Design skill

### Takeaway
Demonstrations are plentiful but nearly all are small creators. Only one had a confirmed channel.

### Cited Findings

| # | Title / channel / link | Date, length | What is demonstrated; tools | Current? | Windows | Rel. / phase | Evidence |
|---|---|---|---|---|---|---|---|
| 8 | "Claude Code Frontend Design: 2 Skills That will 10x your UI" — Coding With Abbas — [video](https://www.youtube.com/watch?v=QDqjteRiOdI) | 2026-09-14 | Frontend Design plus Impeccable. The "10x" claim is marketing with no benchmark ([channel and skills](https://github.com/leventtcaan/keel), [caution about the claim](https://github.com/lin-qian123/everyday_github/blob/HEAD/daily/2026-09-15/ai-hotspots.md)) | Yes | Unknown | M / design | D-3P |

### Inferences
- Entries 8, 13 and 14 together cover the two design skills the owner already has installed.

### Gaps
- No official Anthropic demonstration of the skill surfaced in two searches.

## Taste Skill (Leonxlnx/taste-skill)

### Takeaway
Real videos exist, but quality is uneven, and one detailed reviewer says the most prominent demo proves little.

### Cited Findings

| # | Title / channel / link | Date, length | What is demonstrated; tools | Current? | Windows | Rel. / phase | Evidence |
|---|---|---|---|---|---|---|---|
| 9 | "Taste Skill GitHub Overview: How Its Design Dials Steer AI Frontend Output" — Alex Hitt — [video](https://www.youtube.com/watch?v=Plicz6wp6kk) | 2026-10-08 | Install routes, design settings, pre-flight checks; explainer ([catalogue](https://github.com/Namer-kimhyojin/ppt_prompt/blob/HEAD/content/ai-tools/taste-skill.json)) | Yes | Unknown | M / design | D-3P |
| 10 | "This Claude Code Skill Just Destroyed AI Slop (Taste Skill)" — Brandon Melville — [video](https://www.youtube.com/watch?v=5MJ7hzwjRbo) | 2026-09-04 | Install, before/after, redesign. **Promotional**: sponsor segment, affiliate links, sells own toolkit ([catalogue](https://github.com/Namer-kimhyojin/ppt_prompt/blob/HEAD/content/ai-tools/taste-skill.json)). An independent reviewer wrote that it ["demonstrates nothing"](https://github.com/calebnewtonusc/ux-engine/blob/HEAD/research/17-video-corpus.md) | Yes | Unknown | L / design | D-3P |
| 11 | "Taste Skill — Stops AI From Building Generic Slop Frontends" — Prism Labs — [video](https://www.youtube.com/watch?v=wEGVxJjlpkk) | 2026-05-27 | Introduces the repo and `npx` install ([catalogue](https://github.com/Namer-kimhyojin/ppt_prompt/blob/HEAD/content/ai-tools/taste-skill.json)) | Yes | Unknown | L / design | D-3P |

### Inferences
- The best next check is the reserve item "Taste-Skill Tested… (Honest Review 2026)", which describes a test on the reviewer's own live site.

### Gaps
- No rigorous comparison was verified.

## Impeccable (pbakaus/impeccable)

### Takeaway
Strongest coverage of any design skill. Chase AI and Nuno Tavares both work on real pages.

### Cited Findings

| # | Title / channel / link | Date, length | What is demonstrated; tools | Current? | Windows | Rel. / phase | Evidence |
|---|---|---|---|---|---|---|---|
| 12 | "Impeccable Just Fixed Claude Code's Biggest Problem" (earlier title "Claude Code + Impeccable = Design CHEAT CODE") — Chase AI — [video](https://www.youtube.com/watch?v=0-AosS67IGU) | 2026-04-27 | Builds a new page and repairs an existing site. Links to creator's paid community ([catalogue](https://github.com/Namer-kimhyojin/ppt_prompt/blob/HEAD/content/ai-tools/impeccable.json), [companion tutorial repo](https://github.com/az9713/impeccable-tutorial)) | Yes; tool has since released a v4 per a [later video title](https://www.youtube.com/watch?v=l5K9Kw-qaNI) | Unknown | H / design, refinement | D-3P |
| 13 | "Impeccable: The #1 Claude Code Design Skill (No More AI Slop)" — Nuno Tavares \| Automated Marketer — [video](https://www.youtube.com/watch?v=GDB6ATIPo4E) | 2026-09-08 | Install, setup commands, rebuild of a real funnel page ([catalogue](https://github.com/Namer-kimhyojin/ppt_prompt/blob/HEAD/content/ai-tools/impeccable.json)) | Yes | Unknown | H / refinement | D-3P |
| 14 | "Impeccable GitHub Explained: How AI Hooks Enforce Better Frontend Design" — Alex Hitt — [video](https://www.youtube.com/watch?v=WaMEU3kksqc) | 2026-09-29 | Install routes, hooks, audit and polish flow ([catalogue](https://github.com/Namer-kimhyojin/ppt_prompt/blob/HEAD/content/ai-tools/impeccable.json)) | Yes | Unknown | M / refinement | D-3P |

### Inferences
- Watch #13 before the first refinement pass; it is newer than #12.

### Gaps
- No demo by the author, Paul Bakaus, was found.

## Superpowers (obra/superpowers)

### Takeaway
Nate Herk's video is the most useful: a live demo, a website build and a small cost comparison.

### Cited Findings

| # | Title / channel / link | Date, length | What is demonstrated; tools | Current? | Windows | Rel. / phase | Evidence |
|---|---|---|---|---|---|---|---|
| 15 | "This One Plugin Just 10x'd Claude Code" — Nate Herk \| AI Automation — [video](https://www.youtube.com/watch?v=4XqVR6xI6Kw) | 2026-04-12, 15:14 | Chapters: how it works (1:22), live brainstorming (4:18), building a website (7:27), install (9:54), token and cost comparison (10:49). His 12-run test reported about 9% lower cost and 14% fewer tokens, with overhead on simple jobs; indicative only ([chapter notes](https://github.com/Omer-F-Ylmz/omer-skills/blob/HEAD/docs/video-tarama/2026-09-30-4XqVR6xI6Kw.md)) | Yes; shows 14 skills | Unknown | H / implementation | D-3P |
| 16 | "This Plugin Makes Your Claude Code 10X Better (Superpowers)" — Filip Gabriel — [video](https://www.youtube.com/watch?v=NQNi5dyDJFw) | 2026-05-04 | How it works, install, website example ([catalogue](https://github.com/Namer-kimhyojin/ppt_prompt/blob/HEAD/content/ai-tools/superpowers-plugin.json)) | Yes | Unknown | M / implementation | D-3P |
| 17 | "Superpowers: The Plugin that Turns Claude Code into a MACHINE (see how)" — Matheus Battisti - Hora de Codar — [video](https://www.youtube.com/watch?v=hA_nD-nB3pY) | 2026-03-12 | Install, build, test results. A search listing describes a **Portuguese** tutorial ([catalogue](https://github.com/Namer-kimhyojin/ppt_prompt/blob/HEAD/content/ai-tools/superpowers-plugin.json)) | Yes | Unknown | L / implementation | D-3P |
| 18 | "424: Waterfall But Really Fast (obra)" — Rebuild (podcast) — [video](https://www.youtube.com/watch?v=Qvyi42nN60o) | ~2026-04-23 | Interview with the plugin's author, Jesse Vincent, on skills, MCP and Claude Code. Conversation, not a demo ([episode reference](https://github.com/onigra/onigra.github.io)) | Yes | Not applicable | M / background | D |

### Inferences
- The plugin is already installed here, so #15's workflow chapters matter more than its install steps.

### Gaps
- No Windows-specific walkthrough was identified.

## Playwright: testing, visual regression, agents

### Takeaway
Best-sourced topic: dates, hosts and chapters come from presenter Debbie O'Brien's own site data. Playwright CLI skills are the newer route alongside the MCP server.

### Cited Findings

| # | Title / channel / link | Date, length | What is demonstrated; tools | Current? | Windows | Rel. / phase | Evidence |
|---|---|---|---|---|---|---|---|
| 19 | "How to Use Playwright Skills for Agentic Testing" — goose OSS (Debbie O'Brien) — [video](https://www.youtube.com/watch?v=_MpbmD_unnU) | 2026-02-13 | Install CLI skills, screenshots, generate tests from plain language, video and trace viewer ([chapters](https://github.com/debs-obrien/debbie.codes/blob/HEAD/content/videos/how-to-use-playwright-skills-for-agentic-testing.md)). Uses the goose agent, not Claude Code; [written companion](https://github.com/aaif-goose/goose/blob/HEAD/documentation/docs/tutorials/playwright-skill.md) says Node 18+ and `npm install -g @playwright/cli@latest` | Yes | Expected OK | H / testing | D |
| 20 | "Playwright v1.56 - From MCP to Playwright Agents" — Playwright — [video](https://www.youtube.com/watch?v=_AifxZGxwuk) | 2025-10-06 | Planner, Generator and Healer agents producing and fixing tests ([chapters](https://github.com/debs-obrien/debbie.codes/blob/HEAD/content/videos/playwright-v1-56-from-mcp-to-playwright-agents.md)) | Yes, v1.56; check newer releases | Expected OK | H / testing | D |
| 21 | "Manual Testing with Playwright MCP – No Code, Just Prompts!" — Debbie O'Brien — [video](https://www.youtube.com/watch?v=2vnttb-YZrA) | 2025-07-12 | Prompt-driven exploratory testing, report, test plan, run ([chapters](https://github.com/debs-obrien/debbie.codes/blob/HEAD/content/videos/manual-testing-with-playwright-mcp-no-code-just-prompts.md)). Uses VS Code | Method yes; UI may differ | Expected OK | M / testing | D |
| 22 | "Take Screenshots with Playwright MCP - Effortless Documentation Creation" — Debbie O'Brien — [video](https://www.youtube.com/watch?v=Jfi08dULAmw) | 2025-09-03 | Generating step-by-step screenshots ([metadata](https://github.com/debs-obrien/debbie.codes/blob/HEAD/content/videos/take-screenshots-with-playwright-mcp-effortless-documentation-creation.md)). Useful for the "screenshots of every page" deliverable | Yes | Expected OK | M / testing | D |
| 23 | "Playwright: Visual testing" — JoanMedia — [video](https://www.youtube.com/watch?v=tVTHx8p0ssc) | ~2023-10-02, 9:18 | `expect(page).toHaveScreenshot()` with baselines created on first run ([channel](https://github.com/izzzthisssagar/qa-mastery)) | Older; the same assertion still features in a [~2026 video](https://m.youtube.com/watch?v=Wtw5kZbvvd0) | Expected OK | H / testing | D |

### Inferences
- An animated WebGL canvas will make pixel comparisons unstable, so the project will need a paused or reduced-motion test state. None of the videos was confirmed to cover this.

### Gaps
- No verified video covers visual regression on WebGL scenes.

## Context7 MCP

### Takeaway
Only short setup guides exist, and the official README will do the same job.

### Cited Findings

| # | Title / channel / link | Date, length | What is demonstrated; tools | Current? | Windows | Rel. / phase | Evidence |
|---|---|---|---|---|---|---|---|
| 24 | "Context7 MCP Server Setup With Claude Code" — Subhan Kaladi — [video](https://www.youtube.com/watch?v=Yvp3adSu0vE) | ~2025-12-04 | Adding Context7 to Claude Code. A [viewer's notes](https://github.com/MOrhan786/Documents) record `claude mcp add --transport stdio context7 npx @upstash/context7-mcp` | Likely; verify command | Unknown | L / setup | S |

### Inferences
- Entry 6 covers the Windows side of adding any MCP server and is the better use of time.

### Gaps
- No in-depth, channel-confirmed demo of Context7 improving three.js or R3F code was found.

## Design-reference MCPs

### Takeaway
Thin and mostly promotional. **No credible video was found for Sqrap or Regards.** Awwwards MCP and DesignTaste have only Shorts.

### Cited Findings

| # | Title / channel / link | Date, length | What is demonstrated; tools | Current? | Windows | Rel. / phase | Evidence |
|---|---|---|---|---|---|---|---|
| 25 | "This MCP Gives Claude Code 600,000+ Real Design References" — Griffin Wooldridge — [video](https://www.youtube.com/watch?v=ljHRWIYMYf4) | Date unverified; in circulation by Dec 2026 | Mobbin's MCP with Claude Code ([channel](https://github.com/CubicMaldo/video-ia)). Check for sponsorship; entry 1 shows Mobbin does pay creators | Yes | Unknown | M / design | D-3P |

- Awwwards MCP: a [Short, "Give Claude Code Design Taste with awwwards-mcp"](https://www.youtube.com/shorts/w2yaFVYlQ7w), ~2026-09-29, describes a free open-source server that searches Awwwards and returns screenshots. Channel unconfirmed.
- DesignTaste: a [Short, "DesignTaste: Give Your AI Agent a Design Eye"](https://www.youtube.com/shorts/Gzl8Iw-Xc0w), ~2026-12-05. Channel unconfirmed.
- MotionSites: has its [own channel](https://www.youtube.com/@motionsites) and hype-style videos such as ["How to Build $5,000 Animated Websites for FREE!"](https://www.youtube.com/watch?v=_bpYJnSfsVo). Treat as **promotional**.

### Inferences
- Evaluate these tools from their repositories and terms, not from video.

### Gaps
- Sqrap and Regards: a dedicated search returned nothing for either name.

## Blender MCP with Claude

### Takeaway
The author's own talk and demos are the reliable sources. The talk itself sets sensible limits: AI-driven 3D was fast but rough in mid-2025.

### Cited Findings

| # | Title / channel / link | Date, length | What is demonstrated; tools | Current? | Windows | Rel. / phase | Evidence |
|---|---|---|---|---|---|---|---|
| 26 | "Blender MCP and The Future Of Creative Tools - Siddharth Ahuja" — AI Engineer — [video](https://www.youtube.com/watch?v=nnktgWtfJHE) | 2025-06-03, about 17 min | Author explains how it works (LLM client, MCP, Blender add-on running scripts) and shows community examples. He says of the dragon demo that it is "also not the best" and that LLMs have "a very poor understanding of 3D in general" though improving ([transcript](https://github.com/TogetherWeOwn/ai-engineer-knowledge/blob/HEAD/transcripts/nnktgWtfJHE.txt)) | Concepts yes; tool has moved on | Not shown | H / 3D | **T** |
| 27 | "Blender MCP Demo: Creating a Threejs scene from Blender" — project author (linked from official README) — [video](https://www.youtube.com/watch?v=jxbNI5L7AH8) | ~2025-03-11 | Reads the current Blender scene and makes a three.js sketch from it ([README](https://github.com/ahujasid/blender-mcp)) | Early version | Unknown | M / 3D | D |
| 28 | "Blender MCP: Setup Instructions" — project author (linked from official README) — [video](https://www.youtube.com/watch?v=neoK_WMq92g) | ~2025-03-12 | Claude Desktop setup, assumes `uv` is installed ([README](https://github.com/ahujasid/blender-mcp)) | **Partly outdated**: README now offers a one-line setup command | README has Windows steps the video predates | M / setup | D |
| 29 | "Connecting Claude AI to Blender 3D - Mind-Blowing Results with MCP" — Max Novak — [Class Central page](https://www.classcentral.com/course/youtube-i-connected-claude-ai-to-blender-3d-mind-blowing-results-mcp-457400) | Date unverified, 16 min | Procedural-agent approach and add-on install. Hype title. Direct YouTube link not confirmed | Likely 2025; check | Unknown | L / 3D | D-3P |

- Current project facts from the [README](https://github.com/ahujasid/blender-mcp): Blender 3.0 or newer; on Windows install `uv` with `winget`, then run `uvx mcp-for-blender setup`; if Smart App Control blocks it, install through `py -m pip`. Versions up to 2.3.4 are MIT and 2.4.0 onward GPL-3.0-or-later.

### Inferences
- Use Blender MCP for scene setup, lighting and batch export. Model the hero can and bag by hand or with checked scripts, because label registration and silhouette must be exact.

### Gaps
- No verified video shows Blender MCP producing production-grade packaging.

## Blender modelling: beverage can

### Takeaway
Can tutorials are plentiful, including label UV work, but most have unconfirmed channels.

### Cited Findings

| # | Title / channel / link | Date, length | What is demonstrated; tools | Current? | Windows | Rel. / phase | Evidence |
|---|---|---|---|---|---|---|---|
| 30 | "Product Rendering in Blender - Beverage Can" — Arthur Whitehead — [Class Central page](https://www.classcentral.com/course/youtube-product-rendering-in-blender-beverage-can-206493) | Date unverified, 30 min | Modelling a realistic Starbucks can, textures, droplets, fluids, lighting, rendering. Direct YouTube link not confirmed | Version unstated | Expected OK | H / 3D | D-3P |
| 31 | "Blender Tutorial: Make Your First 3D Product Animation - Modeling" (Part 1) — Sost cgTeCH — [video](https://www.youtube.com/watch?v=l1TH8kvZiow) | Date unverified, 14:59 | Modelling the can, first of a three-part product animation series ([channel and length](https://github.com/ATREonYT/ROBLOX)) | Version unstated | Expected OK | M / 3D | D-3P |

### Inferences
- For label UVs specifically, the reserve items "Blender Soda Can Tutorial Series" (#1 modelling, #2 texturing and UV unwrapping) and "How To Texture A Can in Blender 4.0" are the best title-level match. Confirm the channel on opening.
- Tutorials use real brands as practice subjects. Do not carry those labels into MITIN assets.

### Gaps
- No channel-confirmed video dedicated to accurate label wrap and dieline-to-UV mapping.

## Blender modelling: snack bag, flow-wrap, noodle pack

### Takeaway
No verified tutorial covers a flow-wrap or pillow pack specifically. Current cloth-pressure guides plus an older chip-bag tutorial are the workable route.

### Cited Findings

| # | Title / channel / link | Date, length | What is demonstrated; tools | Current? | Windows | Rel. / phase | Evidence |
|---|---|---|---|---|---|---|---|
| 32 | "The Complete Guide to Cloth Simulations in Blender" — SouthernShotty — [Class Central page](https://www.classcentral.com/course/youtube-the-complete-guide-to-cloth-simulations-in-blender-462129) | Date unverified, 20 min | Pressure (from about 9 minutes), internal springs, collisions; **Blender 4.5**. Direct YouTube link not confirmed | Yes; check against 5.x | Expected OK | H / 3D | D-3P |
| 33 | "Vacuum Pack Like a Pro in Blender 4.2 - Tutorial" — PIXXO 3D — [Class Central page](https://www.classcentral.com/course/youtube-blender-vacuum-pack-like-a-pro-tutorial-305948) | Date unverified, 17 min | Vacuum-packed film; **Blender 4.2**. Direct YouTube link not confirmed. Closest confirmed match to a tight noodle-pack wrap | Yes; check against 5.x | Expected OK | H / 3D | D-3P |

### Inferences
- Method to prototype: two flat sheets, pinned seams, cloth pressure, crimped end seals, then bake wrinkles to a normal map on a low-poly mesh for the web.

### Gaps
- Searches for flow-wrap, pillow-pack and candy-wrapper tutorials returned mostly cushion tutorials. Chip-bag tutorials are in the Reserve list with unconfirmed channels.

## Blender: product lighting

### Takeaway
Two solid, tool-independent lighting lessons. Both apply to stills and to baked web lighting.

### Cited Findings

| # | Title / channel / link | Date, length | What is demonstrated; tools | Current? | Windows | Rel. / phase | Evidence |
|---|---|---|---|---|---|---|---|
| 34 | "Lighting Fundamentals: Master One Light in Blender" — Wenbo Zhao — [video](https://www.youtube.com/watch?v=Mj22FhZecj0) | ~2022-04-30, about 56 min | Falloff, light position, three one-light setups for product renders ([summary](https://www.classcentral.com/course/youtube-lighting-fundamentals-master-one-light-in-blender-122044)) | Principles yes; **older UI** | Expected OK | H / 3D | D-3P |
| 35 | "Better Blender Lighting With and Without HDRI" — Polygon Runway — [video](https://www.youtube.com/watch?v=p4nByOVFyv0) | ~2025-01-06, 17 min | Compares HDRI and non-HDRI lighting ([summary](https://www.classcentral.com/course/youtube-better-blender-lighting-with-and-without-hdri-418669)) | Yes | Expected OK | M / 3D | D-3P |

### Inferences
- Printed metal depends on reflections, so practise strip and soft-box setups on the can first.

### Gaps
- No verified video on lighting printed foil film.

## Baking, GLB export and web performance

### Takeaway
Wawa Sensei's two baking videos are the core of the Blender-to-web pipeline. One relies on a paid add-on.

### Cited Findings

| # | Title / channel / link | Date, length | What is demonstrated; tools | Current? | Windows | Rel. / phase | Evidence |
|---|---|---|---|---|---|---|---|
| 36 | "From Blender to Three.js: The Complete Baking Guide (AO, PBR, High→Low Poly)" — Wawa Sensei — [video](https://www.youtube.com/watch?v=fBH8SYA1aTI) | ~2025-09-19 | PBR, high-to-low normal baking, ambient occlusion for recolourable meshes, GLB with compression ([channel](https://github.com/verekia/webgamedev/blob/HEAD/src/pages/newsletter/028.mdx), [notes](https://github.com/ventiduke/info-scrapper/blob/HEAD/projects/ai-web-game-dev/video-notes.json)). Uses **SimpleBake (paid) and UVPackmaster** | Yes | Expected OK | H / 3D | D-3P |
| 37 | "How to Bake Lighting with Blender for Three.js" — Wawa Sensei — [video](https://www.youtube.com/watch?v=w2XvGYxQiOk) | ~2025-09-05 | Lighting bakes, with [author's code and before/after .blend files](https://github.com/wass08/r3f-baking): three 0.175, R3F 8.17, drei 9.121 | Method yes; **pre-R3F-v9 code** | Expected OK | H / 3D | D |
| 38 | "Three.js Optimization - Best Practices and Techniques" — Valentin Vannay — [video](https://www.youtube.com/watch?v=dc5iJVInpPY) | 2023 or earlier; exact date unverified | Draw calls, materials, texture packing, shadows, post-processing, two production case studies including a car configurator ([channel](https://github.com/verekia/webgamedev/blob/HEAD/src/pages/newsletter/015.mdx), [notes](https://github.com/ventiduke/info-scrapper/blob/HEAD/projects/ai-web-game-dev/video-notes.json)) | Principles yes; predates WebGPU-era advice | Expected OK | H / implementation, testing | D-3P |
| 39 | "Create a Cute Room Portfolio with Blender, Three.js, JavaScript – Beginner Course" — freeCodeCamp.org (Andrew Woan) — [video](https://www.youtube.com/watch?v=tdsQwuyS6DQ) | 2025-11-19, about 8.5–9 h | Full Blender-to-web course: UVs, baking, model and texture compression ([summary](https://www.classcentral.com/course/freecodecamp-create-a-cute-room-portfolio-with-blender-three-js-javascript-beginner-course-503726), [date](https://github.com/hazadus/rss-reader/blob/HEAD/feeds/2025-11-19.md)) | Yes | Expected OK | H / 3D, implementation (use as reference, by chapter) | D-3P |

### Inferences
- Blender's built-in Cycles baking can replace SimpleBake under the $0 budget, at the cost of more manual steps.

### Gaps
- **KTX2: no verified current video.** The nearest are Draco-only tutorials and a [2020 Khronos webinar on glTF tools](https://www.youtube.com/watch?v=OnzLA_S8DfI). Use the glTF-Transform and three.js docs.

## three.js and React Three Fiber

### Takeaway
Prismic's Fizzi course is the single best match on this list: a scroll-animated 3D soda-can site. Its code predates R3F v9, so treat it as a pattern source, not a template.

### Cited Findings

| # | Title / channel / link | Date, length | What is demonstrated; tools | Current? | Windows | Rel. / phase | Evidence |
|---|---|---|---|---|---|---|---|
| 40 | "Build a 3D Ecommerce Landing Page with Next.js 14, GSAP, Three.js and Prismic - Full Course 2024" — Prismic — [video](https://www.youtube.com/watch?v=RKQqrNyAC6k) | ~2024-09-04, [6:13:31](https://prismic.io/courses) | Fictional soda brand. Chapters include GSAP (1:29:54), ScrollTrigger (1:47:19), three.js (1:58:54), floating soda can (2:14:06), R3F (2:39:16), animating the can (2:47:37). [Repo](https://github.com/prismicio-community/course-fizzi-next): Next 14.2, React 18.3, three 0.167, R3F 8.17, drei 9.111, GSAP 3.12 | **Outdated versions** (pre-R3F-v9; Prismic no longer recommends Slice Machine) | Expected OK | **H** / implementation, 3D | D |
| 41 | "Build a 3D Nuxt 4 e-commerce Website - Three.js, GSAP, Stripe, Prismic - Full Course 2025" — Prismic (Lucie Haberer) — [video](https://www.youtube.com/watch?v=1ryWEqumhYI) | 2025; exact date unverified | Product site in Vue/Nuxt with TresJS v5, not React ([TresJS docs list it](https://github.com/Tresjs/tres/blob/HEAD/apps/docs/content/6.community/awesome-resources.md)) | Yes for Nuxt | Expected OK | M / 3D | D-3P |
| 42 | "React Three Fiber tutorial - Scroll Animations" — Wawa Sensei — [video](https://www.youtube.com/watch?v=pXpckHDDNYo) | ~2023-02-04 | Model animated by scroll with drei `useScroll` and GSAP. [Repo](https://github.com/wass08/r3f-scrolling-animation-tutorial): three 0.149, R3F 8.10. [Written version](https://dev.to/wawasensei/scroll-animations-with-react-three-fiber-and-gsap-273j) | **Outdated versions**, pattern still useful | Expected OK | M / 3D | D |
| 43 | "Three.js coding tutorial: how to enhance a website by adding a 3D element? ft Bruno Simon" — Prismic — [video](https://www.youtube.com/watch?v=tVr89249gwM) | About five years old; exact date unverified | Three.js Journey's author adds a 3D element to a site header ([attribution](https://github.com/thisisshivamtiwari/3d-landing-pages-skill/blob/HEAD/moat-landing/references/research/video-and-writeup-research.md)) | **Old API**; concepts valid | Expected OK | M / 3D | D-3P |

### Inferences
- Start new code on current R3F and React and port ideas from #40 and #42. Do not install their old dependency sets.

### Gaps
- No channel-confirmed 2026 tutorial using R3F v9 for a product viewer was found.
- [Three.js Journey](https://www.youtube.com/watch?v=WFMh-XZp09Q)'s React Three Fiber material is a paid course chapter, so it is out of scope at $0.
- The first Three.js conference (Paris, September 2026) is [covered by Codrops](https://tympanus.net/codrops/2026/09/10/inside-the-first-three-js-conference-in-paris/), but no recordings were found.

## GSAP and ScrollTrigger

### Takeaway
Codegrid's 3D product-page scroll tutorial is the most relevant build in this topic.

### Cited Findings

| # | Title / channel / link | Date, length | What is demonstrated; tools | Current? | Windows | Rel. / phase | Evidence |
|---|---|---|---|---|---|---|---|
| 44 | "This 3D Scroll Animation Makes Your Product Page Feel Alive (GSAP & Three.js)" — Codegrid — [video](https://www.youtube.com/watch?v=gIPk9j4byQs) | [2025-06-15](https://github.com/razvangeangu/skills/blob/HEAD/skills/ui-ux-craft/references/sources.md) | Water-flask product page in plain HTML, CSS and JS with GSAP, ScrollTrigger and three.js; source code is on the creator's Gumroad. [Transcript-based notes](https://github.com/thisisshivamtiwari/3d-landing-pages-skill/blob/HEAD/moat-landing/references/research/video-and-writeup-research.md) describe one pinned timeline driving everything | Yes | Expected OK | **H** / 3D and motion | D-3P |
| 45 | "The Most Satisfying 3D Landing Page Built with Three.js & ScrollTrigger" — Codegrid — [video](https://www.youtube.com/watch?v=l4IzaFbpOCc) | Date unverified | 3D landing page ([same notes](https://github.com/thisisshivamtiwari/3d-landing-pages-skill/blob/HEAD/moat-landing/references/research/video-and-writeup-research.md)) | Unknown | Expected OK | M / 3D and motion | D-3P |
| 46 | "Mastering Scroll Animations with GSAP ScrollTrigger" — DesignCourse — [Class Central page](https://www.classcentral.com/course/youtube-mastering-scroll-animations-with-gsap-scrolltrigger-203947) | Date unverified, about 23 min | Lenis smooth scrolling, timelines, ScrollTrigger setup. Direct YouTube link not confirmed | Likely; check | Expected OK | M / motion | D-3P |
| 47 | "Introducing ScrollTrigger for GSAP" — GSAP Learning (official, formerly GreenSockLearning) — [video](https://www.youtube.com/watch?v=X7IBa7vZjmo) | ~June 2020 | Visual walkthrough of the plugin ([channel](https://github.com/microsoft/Resource2Skill)) | Old but the core concepts remain valid | Expected OK | M / motion | D |

### Inferences
- Watch #47 for vocabulary, then #44 for the real build.

### Gaps
- No channel-confirmed video on easing as a craft topic, beyond the motion talk at #55.

## Recreating Apple product-page effects (technique study only)

### Takeaway
Two confirmed-enough demonstrations cover the two main techniques: live 3D and canvas image sequences.

### Cited Findings

| # | Title / channel / link | Date, length | What is demonstrated; tools | Current? | Windows | Rel. / phase | Evidence |
|---|---|---|---|---|---|---|---|
| 48 | "Build and Deploy an Apple Website with React \| Beginner Three.js & GSAP Tutorial" — JavaScript Mastery — [video](https://www.youtube.com/watch?v=kRQbRAJ4-Fs) | 2024-03-15, [about 2 h 22](https://www.classcentral.com/course/youtube-build-and-deploy-an-apple-website-with-react-beginner-three-js-gsap-tutorial-491060) | Clone of the iPhone 15 Pro page with switchable 3D models. [Repo](https://github.com/adrianhajdin/iphone): React 18.2, three 0.162, R3F 8.15, GSAP 3.12 | **Outdated versions** (pre-R3F-v9) | Expected OK | M / 3D and motion | D |
| 49 | Title not shown in the listing: AirPods Pro 2 header recreated with HTML canvas and GSAP — pragmattic (channel inferred from the description's repo link) — [video](https://m.youtube.com/watch?v=e9yh_vOYLVY) | Date unverified | Prepare frames, set up canvas, preload, draw on scroll with ScrollTrigger, fade in video. Creator withholds the code because it uses Apple assets | Technique yes | Expected OK | H / 3D and motion | D |

### Inferences
- Pre-rendered image sequences suit a photoreal pour or unwrap; live 3D suits spin and flavour-switching. The project may need both.
- Study only. Apple's assets, layouts and copy must not be reused.

### Gaps
- #49's exact title needs confirming on YouTube.

## Obsidian for project management

### Takeaway
One strong current video on Bases. Templater coverage is older, and Kanban videos have unconfirmed channels.

### Cited Findings

| # | Title / channel / link | Date, length | What is demonstrated; tools | Current? | Windows | Rel. / phase | Evidence |
|---|---|---|---|---|---|---|---|
| 50 | "How To Easily Organize Projects & Tasks With Obsidian Bases" — wanderloots — [video](https://www.youtube.com/watch?v=6UZemN4EVA0) | ~2025-07-06 | Project and task system with the Bases core plugin: due dates, statuses, card view, embedded dashboards | Mostly; Bases has since gained more | Expected OK | H / knowledge base | D |
| 51 | "Automate Your Vault With Templater - How to Use Templater in Obsidian" — FromSergio — [video](https://www.youtube.com/watch?v=QpJbeP8f55A) | Date unverified; existed by [May 2023](https://github.com/Xp101T7/Xp101T7.github.io) | Templater automation ([channel](https://github.com/rhyslwells/Data-Archive)) | Older; check syntax | Expected OK | M / knowledge base | D-3P |

### Inferences
- Use Bases, a core plugin, before Dataview to keep plugin dependencies low.

### Gaps
- No channel-confirmed current video for the Tasks plugin or Dataview.

## Award-winning studios and design process

### Takeaway
Awwwards conference talks are genuine studio insight. Most are pre-2024, which matters little for process and craft.

### Cited Findings

| # | Title / channel / link | Date, length | What is demonstrated; tools | Current? | Rel. / phase | Evidence |
|---|---|---|---|---|---|---|
| 52 | "Edan Kwan︱The Creative Coding Journey: Exploring Challenging Digital Experiences in 3D Spaces" — awwwards. — [video](https://www.youtube.com/watch?v=dzemxQ_4TQ0) | ~2024-01-23 (Amsterdam 2023), 20.5 min | Lusion's founder on creative coding in 3D ([length](https://github.com/thisisshivamtiwari/3d-landing-pages-skill/blob/HEAD/moat-landing/references/research/video-and-writeup-research.md)) | Yes, as craft | **H** / design, 3D | D |
| 53 | "Work Hard and Play Harder" (Locomotive; catalogue title) — awwwards. — [video](https://www.youtube.com/watch?v=4PUikr2dA8U) | Date unverified, 17:52 | Prototype the riskiest idea in code first; show work on the real device ([notes](https://github.com/KBT887/Mira/blob/HEAD/01_evidence/interface.json)) | Yes, as process | H / design | D-3P |
| 54 | "How Small Studios Make Big Websites" (catalogue title) — awwwards. — [video](https://www.youtube.com/watch?v=8W3G8QDU4XE) | Date unverified, 35:01 | Fix brand identity first; root interactions in the real business; macro photography of materials ([notes](https://github.com/KBT887/Mira/blob/HEAD/01_evidence/direction.json)) | Yes, as process | H / discovery, design | D-3P |
| 55 | "How to Build Meaningful Animations" (Louis Ansa, makemepulse) — awwwards. — [video](https://www.youtube.com/watch?v=Npu68jiGG94) | ~2019-04-17, 16:01 | Easing as brand tone; one coherent motion language ([notes](https://github.com/KBT887/Mira/blob/HEAD/01_evidence/platform.json)) | Yes, as craft | H / motion | D-3P |
| 56 | "Perverting the Web with RESN @Awwwards Conference Amsterdam" — awwwards. — [video](https://www.youtube.com/watch?v=2BRG9_Bkv8w) | ~2016-06-01, 23:21 | When to break web conventions and what must stay findable ([notes](https://github.com/KBT887/Mira/blob/HEAD/01_evidence/strategy.json)) | Old; ideas only | M / design | D-3P |
| 57 | "How Stripe Built Their New Website" — Y Combinator — [video](https://www.youtube.com/watch?v=ypzNhwpmOD4) | 2026-04-22, 43:37 | Stripe's Head of Design on the homepage redesign, AI prototyping and resisting "good enough" ([notes](https://github.com/ckryptickunal/Founder-Book/blob/HEAD/wiki/sources/ypzNhwpmOD4-how-stripe-built-their-new-website.md)) | Yes | H / design, refinement | D-3P |

Windows compatibility does not apply to talks.

### Inferences
- #53's advice maps directly to MITIN: prototype the can scene on a phone before committing to the page design.

### Gaps
- No verified technical talk from Active Theory or Obys. An [Active Theory award interview](https://www.youtube.com/watch?v=7GRDV82YGMg) exists but is a reaction piece.

## Reserve list: video exists, channel not confirmed

### Takeaway
These appeared in YouTube search results with title and link, but no source named the channel. Confirm channel and date before adding any to the main list. They are **not** counted as verified.

### Cited Findings

| Topic | Title and link | Date | Note from listing |
|---|---|---|---|
| Can, UV | [Blender Soda Can Tutorial Series: MODELING - #1](https://www.youtube.com/watch?v=c4a1RmxC1Ew) and [TEXTURING & UV UNWRAPPING - #2](https://www.youtube.com/watch?v=MqMoQIjxruw) | ~2025-08-15, ~2025-08-22 | Modelling, custom label UVs, metallic material. **Best title match for the hero can** |
| Can, UV | [How To Model A Can in Blender 4.0, Part 1](https://www.youtube.com/watch?v=Y6pBUySfaOw) and [How To Texture A Can, Part 2](https://m.youtube.com/watch?v=r7reNrIYXj8) | ~2024-02 | Free masterclass, about [20 min each](https://github.com/ArcticSnowyFox/Resource-Collection/blob/HEAD/blender.html) |
| Can, UV | [How to Model & Texture a Realistic Soda Can in Blender](https://www.youtube.com/watch?v=x-Py3vTTs20) | ~2025-03-04 | Modelling, UV unwrapping, texturing |
| Bag | [Chips Bag puffed out with Cloth Sim](https://www.youtube.com/watch?v=76OpRqRcdYY) | ~2023-03-27 | Inflates a bag with Blender physics |
| Bag | [Chips bag, step by step (title not shown)](https://m.youtube.com/watch?v=avjt88uTGaY) | ~2025-01-16 | Plane, UV unwrap, cloth pressure, pinning, baking, image texture |
| Bag | [Create a Realistic Chips Bag in Blender](https://www.youtube.com/watch?v=MehKKtSfhJ8) | ~2025-02-19 | Step-by-step modelling |
| Bag (old) | [Blender 2.8: Creating a Chips/ Snack Package](https://www.youtube.com/watch?v=oUy79U6W9BE) | ~2019-09-22 | Cloth with force field; **old Blender UI** |
| Baking | [Lightmap Baking in Blender for Three.js](https://www.youtube.com/watch?v=DpBhfd-LNVk) | ~2025-01-20 | Lightmaps for WebGL performance |
| Claude + Blender | [Building a 3D Landing Page with Claude Code + Blender + Three.js](https://www.youtube.com/watch?v=K4j-hmpiPN4) | ~2026-08-26 | Starts from a Sketchfab asset. **Exact stack match; check this first** |
| Claude + Blender | [How to Build a Walkable 3D City with Claude Code and Blender](https://www.youtube.com/watch?v=ErXOEkNMImU) | ~2026-11-30 | About 96 hours of agent time per [notes](https://github.com/ventiduke/info-scrapper/blob/HEAD/projects/ai-web-game-dev/video-notes.json); useful as a cost warning |
| R3F | [React Three Fiber tutorial - 3D Product Configurator](https://www.youtube.com/watch?v=LNvn66zJyKs) | ~2022-11-20 | Pre-R3F-v9 |
| Impeccable | ["Anti-Slop" Designs with Impeccable (a Crash Course) #1](https://www.youtube.com/watch?v=uSh5LeyV73U) and [#2](https://www.youtube.com/watch?v=xFxWg3OaCr0) | 2026-11-11, ~2026-11-12 | Excerpt of a course offered through early access |
| Taste | [Taste-Skill Tested: Can It De-Slop an AI-Built Website? (Honest Review 2026)](https://www.youtube.com/watch?v=Hqp0pDwuKY8) | ~2026-09-20 | Tested on reviewer's own live site |
| Playwright | [Playwright MCP Server: Test Your Web App with Claude Code](https://www.youtube.com/watch?v=wy7oy5mh7qc) | ~2026-11-12 | Uses `--caps=testing`; most direct Claude Code match |
| Context7 | [Set Up Context7 MCP in Claude Code: Connect AI to Live Docs - Ep.10](https://www.youtube.com/watch?v=jmRaaGRJS-E) | ~2026-10-07 | Install and configure lesson |
| Windows | [How to Install Claude Code on Windows](https://www.youtube.com/watch?v=9Pg1ihh6yhk) | ~2026-10-26 | Install, sign-in, essential commands |
| Apple effect | [Apple-Style Image Sequence Animation On Scroll with GSAP In Webflow](https://www.youtube.com/watch?v=JO-g2vz7BYE) | ~2025-05-21 | AirPods Pro technique, in Webflow |
| Obsidian | [How to Use Obsidian for Project Management Full Guide 2026](https://www.youtube.com/watch?v=xF_nkd8XaDg) | ~2026-09-09 | Projects, tasks, notes |
| Obsidian | [How to Switch to Kanban View on Base in Obsidian](https://www.youtube.com/watch?v=AmnsfRvRLbw) | ~2026-10-14 | Kanban inside Bases |
| Studio (French) | Case studies: [Madbox](https://www.youtube.com/watch?v=18ZOnm2YMak), [Utsubo](https://www.youtube.com/watch?v=tQXBKY038hY), [Dogstudio](https://www.youtube.com/watch?v=aQ72_Rercow) | ~2022 | Awwwards-winning three.js sites; no English captions per [notes](https://github.com/thisisshivamtiwari/3d-landing-pages-skill/blob/HEAD/moat-landing/references/research/video-and-writeup-research.md) |

### Inferences
- Suggested first eight to watch, in order: 40, 44, 1, 36, 32, 52, 13, 20.

### Gaps
- Channel, exact date and length for every row above need a quick check on YouTube itself.
- Five main-list entries (29, 30, 32, 33, 46) have a Class Central page rather than a confirmed YouTube link.
- Channel is inferred, not stated, for entries 6, 7 and 49. Entries 27 and 28 are attributed through the project README.
- View counts are omitted because they could not be checked at source.
- Several third-party notes are themselves AI-generated from captions. Treat their detail as a guide to what to watch, not as fact.
