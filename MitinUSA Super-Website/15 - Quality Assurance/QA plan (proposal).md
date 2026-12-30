---
type: proposal
status: awaiting-approval
updated: 2026-12-30
---

# QA plan (proposal)

Director's proposal — awaiting owner approval. Source: [[Testing QA SEO Security and Obsidian (research)]]. No test has been run; there is no site yet.

## Tools

| Tool | Checks | Cost |
|---|---|---|
| Playwright, pinned to 1.63.0 | Pages, forms, keyboard, screenshots, fallbacks | Free, no account |
| axe-core | Automated accessibility rules | Free, no account |
| Lighthouse CI, filesystem output | Speed, SEO, accessibility scores, kept on our own disk | Free, no account |
| linkinator | Broken links | Free, no account |
| gitleaks | Passwords or keys about to be published | Free, no account |
| OSV-Scanner | Known weaknesses in dependencies | Free, no account |

Playwright is pinned because the cloud machine already has that version and cannot download other browsers.

## What gets tested

| Area | Target |
|---|---|
| Screen sizes | From 320 px phones to 2560 px desktops, including phone landscape |
| Accessibility | WCAG 2.2 AA: automated checks plus a manual checklist and a screen reader (NVDA on Windows) |
| Motion | Works with reduced motion; anything moving longer than 5 seconds has a pause button |
| 3D | Works without a mouse; a still image and full information appear when 3D is unavailable |
| Main content appears (LCP) | 2.5 seconds or less |
| Response to input (INP) | 200 ms or less |
| Layout shift (CLS) | 0.1 or less |
| SEO | Unique titles and descriptions, sitemap, structured data with nothing invented |
| Security | Form validation, spam protection, no secrets, safe headers |
| Content | Every product fact traced to a confirmed source |

## Where tests run

| Place | Good for | Not for |
|---|---|---|
| Cloud session | Function, accessibility and layout in Chromium | Real 3D smoothness, Firefox, Safari engine |
| Windows laptop | Real graphics performance, screen reader, Obsidian | Official screenshot baselines |
| GitHub's test machines | All three browser engines, screenshot baselines | Real 3D smoothness |
| Real phones | Final judgement on mobile | |

Automated accessibility tools find only part of the problems, so manual checks are required.

## Gates

1. Every phase: build, links, accessibility and secret scan pass.
2. Phase 8: at least two refinement passes with visible improvements.
3. Phase 9: results, screenshots and limitations shown to the owner before any deployment.

## Known limits

- Without an iPhone, real Safari stays untested, and the final report must say so (Q-A10).
- If the repository becomes private, the free security scanners and test minutes change.
- The targets above are starting points; tune them on real devices.
