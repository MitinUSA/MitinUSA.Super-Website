---
type: plan
status: not-written
updated: 2026-12-30
---

# Custom MITIN skills plan

The brief asks for 15 project skills under `.claude/skills/`. **None is written yet.** Contents below are plans. How skills work: [[Claude Code Plugins and Skills (research)]].

| # | Skill | Purpose | Planned contents |
|---|---|---|---|
| 1 | `premium-website-design` | Hold every page to the visual bar | Craft rules, "avoid" list, critique steps, screenshots to produce |
| 2 | `mitin-brand-guidelines` | Keep name, logo, tagline and voice right | Confirmed facts only, logo rules, spellings to preserve |
| 3 | `design-system-management` | Keep design tokens and components consistent | Token names, how to add or change one, style guide updates |
| 4 | `responsive-design-audit` | Check every screen size | Size list, what to inspect, report format |
| 5 | `accessibility-audit` | Reach WCAG 2.2 AA | Automated checks, manual checklist, keyboard and screen-reader steps |
| 6 | `animation-review` | Keep motion purposeful and smooth | Approved easing and timing, reduced-motion checks |
| 7 | `threejs-r3f-development` | Build 3D safely and quickly | Pinned versions, one-canvas pattern, clean-up, fallbacks |
| 8 | `blender-web-asset-pipeline` | Turn Blender files into web files | Export, optimize and validate steps, size budgets |
| 9 | `3d-product-visualization` | Keep models faithful to real products | Reference checklist, "never invent" rules, lighting setup, comparison with photos |
| 10 | `performance-audit` | Keep the site fast | Measurements, budgets, how to report |
| 11 | `seo-audit` | Make the site findable, honestly | Metadata, sitemap, structured data without invented offers or reviews |
| 12 | `product-content-verification` | Stop false product information | Source for every fact, hold list, owner sign-off step |
| 13 | `visual-regression-testing` | Catch unintended visual changes | Stable test state, baselines, review steps |
| 14 | `security-review` | Protect the site and form | Form checks, dependency and secret scans, headers |
| 15 | `final-professional-qa` | Final gate before the owner sees it | Full checklist, evidence to attach, known limitations |

## Points to settle before writing them

- **Names.** The research suggests starting each name with `mitin-`, because a personal skill with the same name silently takes priority on the laptop. `security-review` is also the name of a built-in command. Renaming would depart from the brief, so ask the owner (Q-A12).
- **Descriptions:** short, starting with when to use the skill.
- **Compatibility:** test each one in a real session. The brief says not to assume Claude Code skills work automatically with every model.
- **Timing:** skills 2, 3 and 6 depend on the approved design direction.
