---
type: research
phase: 2
date: 2026-12-30
updated: 2026-12-30
status: source copy, do not edit
evidence: see note
source_file: testing_qa_seo_security_and_obsidian.md
---

# Testing, QA, accessibility, performance, SEO, security tooling and Obsidian (checked 2026-12-30)

**How versions were checked:** npm versions come from `npm view <pkg>` against registry.npmjs.org on 2026-12-30. Other versions come from `git ls-remote --tags` or files on raw.githubusercontent.com the same day. "Session test" means a command was run in this Linux cloud session with the browsers already installed; nothing was installed.

**Access limits on this research:** WebFetch could not reach obsidian.md, chromatic.com, argos-ci.com, browserstack.com, socket.dev, developers.google.com or docs.github.com. Pricing for those vendors comes from search-result summaries and is marked "(search summary)". GitHub and Obsidian documentation was read from their official source repositories.

**Three project-level facts that shape everything below**
1. **The repository is PUBLIC.** `gh api repos/MitinUSA/MitinUSA.Super-Website` returned `"visibility":"public"` on 2026-12-30. The Obsidian vault, screenshots, decision logs and research notes are world-readable once pushed.
2. **Public visibility is also what makes GitHub's scanners and runners free** (details under Security). Making the repo private would remove some of these and put Actions on a metered allowance.
3. **The cloud session cannot download other Playwright browsers.** `cdn.playwright.dev` was refused by the network policy. Only Chromium is preinstalled, with Playwright 1.63.0. Firefox and WebKit must run on Windows or in GitHub Actions.

## Which QA toolchain should the project use, and what does it cost?

### Takeaway
Use about ten free tools: Playwright, axe, Lighthouse CI, web-vitals, a bundle visualizer, a custom asset-size script, linkinator or lychee, gitleaks, OSV-Scanner plus `npm audit`, and GitHub's built-in scanners. None needs a payment method. Hosted visual-testing and device-cloud services are unnecessary.

### Cited Findings

**Recommended core (audit against the $0.00 policy)**

| Tool | Version | Licence | Account / key | Limits or charges | Role |
|---|---|---|---|---|---|
| [@playwright/test](https://www.npmjs.com/package/@playwright/test) | 1.66.1 latest; **pin 1.63.0** (see Playwright section) | Apache-2.0 | None | None, runs locally | Functional, visual, keyboard, fallback tests |
| [@playwright/cli](https://www.npmjs.com/package/@playwright/cli) | 0.1.27 | Apache-2.0 | None | None | Agent-driven browsing from Claude Code |
| [@axe-core/playwright](https://www.npmjs.com/package/@axe-core/playwright) | 4.14.1 (axe-core 4.14.1) | MPL-2.0 | None | None | Automated WCAG checks |
| [@lhci/cli](https://www.npmjs.com/package/@lhci/cli) | 0.18.0 (depends on Lighthouse 13.9.0) | Apache-2.0 | None with `filesystem` target | None | Lab performance, SEO, a11y assertions |
| [lighthouse](https://www.npmjs.com/package/lighthouse) | 13.9.1 | Apache-2.0 | None | None | One-off audits |
| [web-vitals](https://www.npmjs.com/package/web-vitals) | 6.2.3 | Apache-2.0 | None | None | Real LCP/INP/CLS measurement in page |
| [rollup-plugin-visualizer](https://www.npmjs.com/package/rollup-plugin-visualizer) (Astro/Vite) or [@next/bundle-analyzer](https://www.npmjs.com/package/@next/bundle-analyzer) (Next) | 7.3.0 / 16.5.3 | MIT | None | None | Bundle composition |
| [stats-gl](https://www.npmjs.com/package/stats-gl) | 4.2.3 | MIT | None | None | FPS/CPU/GPU overlay, dev only |
| [linkinator](https://www.npmjs.com/package/linkinator) | 8.1.0 | MIT | None | None | Broken links |
| [gitleaks](https://github.com/gitleaks/gitleaks) | v8.30.1 | See repo | None | None | Secret scanning before push |
| [OSV-Scanner](https://github.com/google/osv-scanner) | v2.8.1 | See repo | None | None | Dependency vulnerabilities |

**CI cost**
- Standard GitHub-hosted runners are free in public repositories. Larger runners are billed even for public repositories — [GitHub Docs source: Actions billing](https://github.com/github/docs/blob/main/content/billing/concepts/product-billing/github-actions.md)
- On private repositories a Free account gets $12 of included compute a month, 500 MB artifact storage and 10 GB cache per repository — [GitHub Docs source: included quotas](https://github.com/github/docs/blob/main/data/reusables/billing/actions-included-quotas.md)
- With no valid payment method on file, usage is blocked at the quota. With one on file, only budgets limit spending — [GitHub Docs source: over-quota behaviour](https://github.com/github/docs/blob/main/data/reusables/billing/default-over-quota-behavior.md)

### Inferences
- Zero-spend rule for CI: use only `ubuntu-latest`/`windows-latest` standard runners, never "larger runners", and do not add a payment method to the GitHub account for this project.
- Set short artifact retention (for example 7 days) so Playwright traces and reports do not accumulate.
- Suggested order in CI: type-check and lint, build, asset budgets, link check, Playwright functional + axe, visual snapshots, Lighthouse CI, security scans.

### Gaps
- Stack choice (Next.js 16.5.3 or Astro 7.5.5 were current on npm) is another researcher's scope. The toolchain works with either because every tool except the bundle analyser runs against built output.

## How should Playwright be used for a WebGL and scroll-animated site?

### Takeaway
Pin Playwright, test against the production build, and give the site a deterministic "test state". Playwright's `animations: 'disabled'` freezes CSS and Web Animations only. It will not freeze GSAP, Lenis or a three.js render loop. Software WebGL works headlessly in the cloud session, so canvases can be tested for function, but not for frame rate.

### Cited Findings

**Versions and the cloud-session mismatch**
- 1.66.1 is the current release and expects Chromium revision 1260 (161.0.8219.4) — [browsers.json at v1.66.1](https://github.com/microsoft/playwright/blob/v1.66.1/packages/playwright-core/browsers.json)
- The cloud image has Playwright 1.63.0 and a Chromium folder labelled revision 1243, which matches 1.63.0 — [browsers.json at v1.63.0](https://github.com/microsoft/playwright/blob/v1.63.0/packages/playwright-core/browsers.json); session test
- That file lists 153.0.8010.12 for revision 1243, but the installed binary reported 159.0.8154.112. The cloud browser is therefore not byte-identical to the one Playwright 1.63.0 would download on Windows — session test, compared with the same [browsers.json](https://github.com/microsoft/playwright/blob/v1.63.0/packages/playwright-core/browsers.json)

**Screenshots**
- Rendering varies with host OS, version, settings, hardware, power source and headless mode. Playwright advises running in the environment where the baselines were generated — [Visual comparisons](https://github.com/microsoft/playwright/blob/main/docs/src/test-snapshots-js.md)
- Snapshot file names include browser and platform, so Windows and Linux keep separate baselines — [Visual comparisons](https://github.com/microsoft/playwright/blob/main/docs/src/test-snapshots-js.md)
- `toHaveScreenshot` retries until two consecutive captures match — [Visual comparisons](https://github.com/microsoft/playwright/blob/main/docs/src/test-snapshots-js.md)
- `animations: "disabled"` stops CSS animations, CSS transitions and Web Animations. Finite ones are fast-forwarded and infinite ones are reset — [Playwright API params](https://github.com/microsoft/playwright/blob/main/docs/src/api/params.md)
- `mask` covers chosen locators with a solid box, and `stylePath` injects a stylesheet for the capture — [API params](https://github.com/microsoft/playwright/blob/main/docs/src/api/params.md), [Visual comparisons](https://github.com/microsoft/playwright/blob/main/docs/src/test-snapshots-js.md)
- `maxDiffPixels` and `threshold` (default 0.2) set tolerance — [Visual comparisons](https://github.com/microsoft/playwright/blob/main/docs/src/test-snapshots-js.md)
- The Clock API overrides `Date`, timers, `requestAnimationFrame` and `performance`. `install` must be called before any other clock-related call — [Clock docs](https://github.com/microsoft/playwright/blob/main/docs/src/clock.md)

**Reduced motion and WebGL**
- `reducedMotion`, `forcedColors` and `contrast` are standalone test options in current versions — [Release notes](https://github.com/microsoft/playwright/blob/main/docs/src/release-notes-js.md)
- Session test in cloud Chromium: default headless gives WebGL2 through ANGLE/SwiftShader, max texture 8192, and `reducedMotion: 'reduce'` is honoured. `navigator.gpu` was absent on the test page, but that page was not a secure context, so this does not prove WebGPU is unavailable.
- Session test: launching with `--disable-gpu --disable-software-rasterizer --disable-3d-apis` made `getContext('webgl2')` return null. Overriding `getContext` with `addInitScript` had the same effect. Both can test the no-WebGL fallback.
- Chromium says automatic SwiftShader fallback is deprecated and WebGL context creation will soon fail instead. The explicit opt-in is `--enable-unsafe-swiftshader`, meant for trusted test content — [Chromium SwiftShader docs](https://chromium.googlesource.com/chromium/src/+/main/docs/gpu/swiftshader.md)
- The same page tells developers to test and handle WebGL context creation failure — [Chromium SwiftShader docs](https://chromium.googlesource.com/chromium/src/+/main/docs/gpu/swiftshader.md)

**Browsers**
- Playwright's WebKit comes from WebKit main, is not branded Safari, and media codecs vary by OS. The docs say macOS is closest to Safari, for example for video playback — [Browsers](https://github.com/microsoft/playwright/blob/main/docs/src/browsers.md)
- Default headless uses a separate "headless shell". `channel: 'chromium'` opts into the real-Chrome headless mode, described as more authentic — [Browsers](https://github.com/microsoft/playwright/blob/main/docs/src/browsers.md)
- On Windows, browsers are cached in `%USERPROFILE%\AppData\Local\ms-playwright` — [Browsers](https://github.com/microsoft/playwright/blob/main/docs/src/browsers.md)

**CLI versus MCP**
- Microsoft says coding agents increasingly favour the CLI with skills because it is more token-efficient. MCP suits persistent, exploratory loops — [playwright-cli README](https://github.com/microsoft/playwright-cli)
- `playwright-cli install --skills=claude` installs into `.claude/skills` — [playwright-cli README](https://github.com/microsoft/playwright-cli)
- `@playwright/mcp` is 0.0.88, Apache-2.0 — [npm](https://www.npmjs.com/package/@playwright/mcp)

### Inferences

**Version choice:** pin `@playwright/test` to exactly 1.63.0 for now so `npx playwright test` works in the cloud without a download. Upgrade when the cloud image does. The alternative is 1.66.1 with `launchOptions.executablePath: '/opt/pw-browsers/chromium'` in cloud only, which pairs a newer client with an older browser and is less safe.

**Recipe for deterministic visuals (not from one source; follows from the behaviour above)**
1. Build in a small test hook that is active only in test builds, for example `?test-state=1`. It should set scroll position without Lenis, jump GSAP timelines to a named progress, seed random values, fix `devicePixelRatio`, render one three.js frame, then set `data-scene-ready="true"`.
2. In the test: set `reducedMotion`, fixed viewport, locale and time zone. Await `document.fonts.ready`, image decode and `data-scene-ready`. Move the mouse off-canvas.
3. Take two sets of snapshots. (a) Layout: mask every canvas and video, strict tolerance. (b) Scene: canvas only at 3-5 fixed progress points, looser tolerance, one environment only.
4. Treat **one** environment as the baseline authority. Linux in GitHub Actions is the best choice because it is free and repeatable. Commit only those baselines, and use Windows runs for functional checks.
5. Do not use `page.clock` as the first tool for animation. It replaces `requestAnimationFrame`, so a page waiting for a frame can hang unless time is advanced.

```ts
// playwright.config.ts (illustrative, not run)
export default defineConfig({
  webServer: { command: 'npm run preview', url: 'http://localhost:4321', reuseExistingServer: !process.env.CI },
  use: { baseURL: 'http://localhost:4321', trace: 'on-first-retry', screenshot: 'only-on-failure' },
  expect: { toHaveScreenshot: { animations: 'disabled', maxDiffPixelRatio: 0.01 } },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'],
        launchOptions: { args: ['--enable-unsafe-swiftshader'] } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
    { name: 'reduced-motion', use: { ...devices['Desktop Chrome'], reducedMotion: 'reduce' } },
    { name: 'no-webgl', use: { ...devices['Desktop Chrome'],
        launchOptions: { args: ['--disable-gpu','--disable-software-rasterizer','--disable-3d-apis'] } } },
    // run on Windows or GitHub Actions; not available in the cloud session:
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
```

**Tests this site needs**
- Reduced motion: no pinned scroll scenes, no smooth-scroll hijack, all content visible, canvas static or replaced.
- No WebGL: poster image or image gallery appears, no uncaught errors, and every product fact and call to action remains reachable.
- Context loss: call `WEBGL_lose_context.loseContext()` and check that the page recovers or shows the fallback.
- Keyboard: Tab from the top, assert the order of focused elements, visible focus, skip link, no trap in the 3D viewer, Escape closes dialogs, and arrow-key or button alternatives to drag-rotate.
- Console: fail on unexpected errors and on 404 responses.

**Viewport matrix**

| Width x height | Purpose |
|---|---|
| 320 x 640 | WCAG reflow and smallest phone |
| 360 x 800, 390 x 844, 430 x 932 | Common phones |
| 844 x 390 | Phone landscape, where pinned scenes often break |
| 768 x 1024, 1024 x 768 | Tablet both ways |
| 1366 x 768 | Common Windows laptop |
| 1440 x 900, 1920 x 1080 | Desktop |
| 2560 x 1440 | Large display, pixel-ratio cap |

Run the full matrix for layout on key pages, and the 3D scene snapshots at two or three sizes only.

### Gaps
- Firefox and WebKit headless WebGL were not tested, since those browsers are not in the cloud image. Check them early on Windows and in Actions.
- Frame rate from SwiftShader is meaningless for real users. Real-device testing on at least one Android phone and one iPhone is needed, using devices already owned.

## How should Lighthouse and Core Web Vitals be measured and enforced?

### Takeaway
Run Lighthouse CI against the static build with 3-5 runs, `filesystem` output and explicit assertions. Lighthouse cannot measure INP in a normal page load, and a canvas is not an LCP element, so a 3D hero needs a deliberate poster or headline as its LCP and separate interaction tests.

### Cited Findings
- `@lhci/cli` 0.18.0 was published 2026-12-17 and bundles Lighthouse 13.9.0. Both need Node 22.19 or later — [npm @lhci/cli](https://www.npmjs.com/package/@lhci/cli), [npm lighthouse](https://www.npmjs.com/package/lighthouse). The cloud session has Node 22.24.0, so it qualifies (session test).
- `staticDistDir` serves a static build with LHCI's own server; `startServerCommand` is for anything needing a server. Default is 3 runs — [LHCI configuration](https://github.com/GoogleChrome/lighthouse-ci/blob/main/docs/configuration.md)
- The `temporary-public-storage` target is free, but reports are visible to anyone with the link and deleted after a few days. `filesystem` keeps them local, without detailed GitHub status checks — [LHCI configuration](https://github.com/GoogleChrome/lighthouse-ci/blob/main/docs/configuration.md)
- LHCI finds Chrome from `chromePath`, then the `CHROME_PATH` variable, then puppeteer, then installed Chrome — [LHCI configuration](https://github.com/GoogleChrome/lighthouse-ci/blob/main/docs/configuration.md)
- **Outdated advice to avoid:** Lighthouse has removed its own `budgets` feature — [Lighthouse changelog, #15950](https://github.com/GoogleChrome/lighthouse/blob/main/changelog.md). LHCI docs still show `performance-budget`, but the hidden `resource-summary` audit still exists in Lighthouse's default config and can be asserted — [default-config.js](https://github.com/GoogleChrome/lighthouse/blob/main/core/config/default-config.js), [LHCI configuration](https://github.com/GoogleChrome/lighthouse-ci/blob/main/docs/configuration.md)
- Lighthouse 13 also removed many older audits that were replaced by "insights", so old assertion lists will contain dead names — [Lighthouse changelog, 13.0.0](https://github.com/GoogleChrome/lighthouse/blob/main/changelog.md)
- Score weights: FCP 10, LCP 25, TBT 30, CLS 25, Speed Index 10 — [default-config.js](https://github.com/GoogleChrome/lighthouse/blob/main/core/config/default-config.js)
- Default mobile test simulates slow 4G (150 ms RTT, 1,638.4 Kbps) and a 4x CPU slowdown. The results depend on the host machine — [Lighthouse throttling](https://github.com/GoogleChrome/lighthouse/blob/main/docs/throttling.md)
- "Good" thresholds at the 75th percentile: LCP 2.5 s or less, INP 200 ms or less, CLS 0.1 or less — [web.dev thresholds](https://web.dev/articles/defining-core-web-vitals-thresholds) (search summary)
- LCP considers text, images, background images and video. Canvas is named only as a possible future addition — [LCP explainer](https://github.com/WICG/largest-contentful-paint)
- LCP stops at the first user input — [LCP explainer](https://github.com/WICG/largest-contentful-paint)
- web-vitals has an attribution build for debugging, and supports soft navigations in Chromium 151+ through `reportSoftNavs: true` — [web-vitals README](https://github.com/GoogleChrome/web-vitals)

**Alternatives and additions**

| Tool | Status and version | Account / key / limits | Verdict |
|---|---|---|---|
| [Unlighthouse](https://www.npmjs.com/package/unlighthouse) 0.20.0, MIT | Active | None | Optional whole-site crawl before launch |
| PageSpeed Insights web page | Free | None found | Use after deployment |
| PageSpeed Insights API | Works with or without a key per [Google](https://developers.google.com/speed/docs/insights/v5/get-started); keyless calls reportedly return 429 ([Unlighthouse guide](https://unlighthouse.dev/learn-lighthouse/pagespeed-insights-api/rate-limits)) (search summary) | Key needs a Google account and Cloud project. About 25,000 queries a day; reportedly no billing account needed | Skip; not needed for a small site |
| WebPageTest Starter | Free tier | Account. [Signup page](https://api.webpagetest.org/signup) shows 300 runs a month; [LogicMonitor](https://www.logicmonitor.com/pricing/web-performance-optimization) shows 150 (search summary, conflicting) | Optional after launch, only if the user wants an account |
| `@lhci/server` 0.18.0 | Free software | Needs hosting | Skip |

### Inferences
- Lighthouse page-load runs report TBT as the lab stand-in for responsiveness. Measure INP by driving real clicks and keys in Playwright with `web-vitals` attached, and later in the field.
- LCP design rule: ship the hero headline or a compressed poster in the initial HTML, preload it, and fade the canvas in on top. A full-screen loader or an `opacity: 0` intro on the headline delays LCP.
- CLS design rule: reserve canvas and media dimensions, animate with `transform`, and check that ScrollTrigger pin spacers do not shift content.
- Lighthouse never scrolls, so it misses scroll jank and assets loaded later. Add a Playwright trace or Chrome DevTools performance recording of a scripted scroll.
- SwiftShader makes WebGL CPU-bound, which inflates TBT in cloud and Actions runs. Use CI numbers for regression, and Windows with the real GPU for absolute judgement.
- Starting assertions (project targets, not published standards):

```json
{ "ci": {
  "collect": { "staticDistDir": "./dist", "numberOfRuns": 5 },
  "assert": { "assertions": {
    "categories:accessibility": ["error", {"minScore": 1}],
    "categories:seo": ["error", {"minScore": 1}],
    "categories:performance": ["warn", {"minScore": 0.9}],
    "largest-contentful-paint": ["error", {"maxNumericValue": 2500}],
    "cumulative-layout-shift": ["error", {"maxNumericValue": 0.1}],
    "total-blocking-time": ["warn", {"maxNumericValue": 200}],
    "resource-summary:script:size": ["warn", {"maxNumericValue": 350000}]
  }},
  "upload": { "target": "filesystem", "outputDir": "./.lighthouse-reports" } } }
```

### Gaps
- The JSON above has not been run. Confirm `resource-summary` assertions on first setup.
- WebPageTest's real free limit needs checking on the live account page.

## What covers WCAG 2.2 AA, and what must be tested by hand?

### Takeaway
axe-core automates only part of the standard, and its single WCAG 2.2 rule (target size) is off by default. Motion, focus visibility, dragging alternatives and 3D content all need manual or custom tests.

### Cited Findings

**axe-core**
- axe-core states it finds on average 57% of WCAG issues automatically, and returns "incomplete" items for manual review — [axe-core README](https://github.com/dequelabs/axe-core)
- The WCAG 2.2 A/AA section contains one rule, `target-size`, and says these rules are disabled by default — [axe rule descriptions](https://github.com/dequelabs/axe-core/blob/develop/doc/rule-descriptions.md)
- Selecting by tag does run it: the rule carries the `wcag22aa` tag, and tag matching ignores the default `enabled: false` — [rule-should-run.js](https://github.com/dequelabs/axe-core/blob/develop/lib/core/utils/rule-should-run.js), [target-size.json](https://github.com/dequelabs/axe-core/blob/develop/lib/rules/target-size.json)
- Playwright's docs recommend combining automated, manual and inclusive user testing. They point to the free, open-source Accessibility Insights for Web for manual assessment — [Playwright accessibility testing](https://github.com/microsoft/playwright/blob/main/docs/src/accessibility-testing-js.md)

**Target size (2.5.8, AA)**
- Targets must be at least 24 x 24 CSS px, with exceptions for spacing, equivalent control, inline, user-agent control and essential. 44 x 44 is the stricter 2.5.5 level — [W3C Understanding 2.5.8](https://github.com/w3c/wcag/blob/main/understanding/22/target-size-minimum.html)

**Motion**
- 2.2.2 Pause, Stop, Hide covers content that starts automatically. W3C says content that starts because an element scrolled into view counts as automatic. Five seconds is the threshold for moving content — [W3C Understanding 2.2.2](https://github.com/w3c/wcag/blob/main/understanding/20/pause-stop-hide.html)
- Stopping only while the user keeps focus on the item does not count as a pause mechanism — [W3C Understanding 2.2.2](https://github.com/w3c/wcag/blob/main/understanding/20/pause-stop-hide.html)
- 2.3.3 Animation from Interactions names parallax as an often non-essential animation that can trigger vestibular disorders. Remedies: avoid it, offer an off control, or respect the system reduce-motion setting — [W3C Understanding 2.3.3](https://github.com/w3c/wcag/blob/main/understanding/21/animation-from-interactions.html)

**Other tools**

| Tool | Version | Free / account | Verdict |
|---|---|---|---|
| [Pa11y](https://www.npmjs.com/package/pa11y) / pa11y-ci | 10.0.0 / 5.0.0, LGPL-3.0 | Free, none | Skip: bundles axe-core 4.13 and Puppeteer, so it largely duplicates axe |
| [IBM accessibility-checker](https://www.npmjs.com/package/accessibility-checker) | 4.0.36, Apache-2.0 | Free, none | Optional second opinion once per milestone |
| [NVDA](https://github.com/nvaccess/nvda) | 2026.3.3 (latest release tag) | "Free, open source" | **Use** for manual Windows testing |
| [Guidepup](https://github.com/guidepup/guidepup) | 0.41.1, MIT | Free | Optional; automates NVDA, fragile for a small site |
| [html-validate](https://www.npmjs.com/package/html-validate) | 11.30.0, MIT | Free | Useful low-cost markup check |

### Inferences
- axe usage: `new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'])`. Run it at the top of the page, after scrolling, with menus and dialogs open, and in the reduced-motion and no-WebGL projects. Log `incomplete` results rather than ignoring them.
- WCAG level note: 2.2.2 is Level A and 2.3.3 is Level AAA, so 2.3.3 is not strictly required for AA. This project requires reduced motion anyway.
- Any hero loop, autoplaying video, rotating product or marquee longer than five seconds needs a visible pause button. `prefers-reduced-motion` alone is not a safe way to meet 2.2.2.
- axe cannot read text over a canvas, video or gradient reliably. Check those with the DevTools colour picker against the worst frame, and put a scrim behind the text.

**Manual WCAG 2.2 AA checklist for this site**

| Area | Check |
|---|---|
| 2.4.11 Focus not obscured | Sticky header or pinned scene never fully covers the focused item |
| 2.5.7 Dragging movements | 3D viewer has buttons for rotate and zoom |
| 2.5.8 Target size | Carousel dots, colour swatches, social icons are 24 px or larger; aim for 44 px |
| 3.2.6 Consistent help | Contact link in the same place on every page |
| 3.3.7 Redundant entry | Quote form does not ask twice |
| 1.4.10 Reflow | 320 CSS px wide or 400% zoom, with pinned sections released |
| 2.1.2 No keyboard trap | Tab gets into and out of the canvas area |
| 1.1.1 Text alternative | Each 3D product has equivalent text and images |
| Scroll-jacking | Page Down, Space, Home, End, find-in-page and anchor links still work |

- Screen reader pass: NVDA with Firefox and Chrome, plus Narrator with Edge as a quick check. Narrator is built into Windows.

### Gaps
- WCAG levels for 2.2.2 and 2.3.3 and the wording of 2.4.11, 2.5.7, 3.2.6 and 3.3.7 are from general knowledge; those pages were not opened. Confirm at w3.org/TR/WCAG22.

## Is Storybook worth it, and which visual regression tool is genuinely free?

### Takeaway
Skip Storybook and use an in-repo `/styleguide` page tested by Playwright. Playwright snapshots are the only visual regression tool needed. Every hosted option adds an account and a cap for no real gain at this scale.

### Cited Findings

**Component workbench**

| Option | Version | Licence | Verdict |
|---|---|---|---|
| [Storybook](https://www.npmjs.com/package/storybook) | 11.1.2 | MIT, free | Skip. Core package alone unpacks to about 16 MB (npm metadata) |
| [Ladle](https://www.npmjs.com/package/@ladle/react) | 5.1.1, last registry change Nov 2025; React 18+ | MIT, free | Backup if a workbench is wanted in React |
| [Histoire](https://www.npmjs.com/package/histoire) | 1.0.0-beta.9 | MIT, free | Reject: still beta |
| `/styleguide` route | n/a | n/a | **Recommended** |

**Visual regression**

| Option | Cost and risk | Verdict |
|---|---|---|
| Playwright `toHaveScreenshot` | Free, local, no account | **Use** |
| [BackstopJS](https://github.com/garris/BackstopJS) 6.3.25 | Free, MIT; supports Playwright or Puppeteer and Docker rendering | Skip: duplicate |
| [reg-suit](https://www.npmjs.com/package/reg-suit) 0.14.5 | Free, MIT; last registry change Aug 2025 | Skip: a storage and reporting layer we do not need |
| [Lost Pixel](https://github.com/lost-pixel/lost-pixel) 3.22.0 | OSS mode free. Approval flow and review UI are platform-only. npm version dates from Nov 2024 | Reject: stale, and pushes toward the paid platform |
| [Chromatic](https://chromatic.com/pricing) | Account. Free plan 5,000 snapshots a month, no card, testing pauses at the cap; paid plans charge about $0.008 per extra snapshot (search summary) | Reject: not needed |
| [Argos](https://argos-ci.com/pricing) | Account. Hobby 5,000 screenshots a month, uploads pause at the cap; Pro from $100 a month (search summary) | Reject: not needed. Lowest billing risk of the hosted group |
| [Percy](https://www.browserstack.com/docs/percy/overview/plans-and-billing/pages) | Account. 5,000 free a month; paid plans bill overage. Free-tier behaviour at the cap was not confirmed (search summary) | Reject: unclear overage terms fail the policy |

### Inferences
- A `/styleguide` page shows tokens, type, buttons, cards, forms and motion samples with the real fonts and CSS. Exclude it from the sitemap and mark it `noindex`, or leave it out of production builds.
- Storybook becomes worthwhile only with several developers or a component library reused across sites.
- Review image diffs with Playwright's own HTML report, uploaded as an Actions artifact. On a public repo, treat artifacts as visible to others.

### Gaps
- Chromatic, Argos and Percy terms were not read on the vendors' own pages in this session. This does not matter unless a rejection is reversed.

## How should WebGL and asset performance be profiled and capped?

### Takeaway
Use Chrome DevTools, stats-gl, Spector.js and `renderer.info`, all free. Then add one small Node script that fails the build when a GLB, texture, video or JavaScript chunk exceeds its limit.

### Cited Findings
- stats-gl 4.2.3 shows FPS, CPU and GPU timing, and supports three.js, native WebGL2 and WebGPU — [stats-gl README](https://github.com/RenaudRohlinger/stats-gl)
- r3f-perf 7.2.3 was last changed in November 2024. Its peer range is open-ended (`@react-three/fiber >=8`, `three >=0.133`) while three is now 0.188.0 and fiber is 9.8.2 — [npm r3f-perf](https://www.npmjs.com/package/r3f-perf), [npm three](https://www.npmjs.com/package/three), [npm @react-three/fiber](https://www.npmjs.com/package/@react-three/fiber)
- Spector.js 0.9.33 captures WebGL frames as a browser extension or standalone script, and its repository had commits in December 2026 — [Spector.js](https://github.com/BabylonJS/Spector.js)
- source-map-explorer 2.5.3 has not changed since 2022 — [npm](https://www.npmjs.com/package/source-map-explorer)
- size-limit 14.3.0 (MIT) is active — [npm](https://www.npmjs.com/package/size-limit)
- `@gltf-transform/cli` 4.5.1 and `sharp` 0.35.6 are current free asset tools — [npm gltf-transform](https://www.npmjs.com/package/@gltf-transform/cli), [npm sharp](https://www.npmjs.com/package/sharp)

### Inferences
- Prefer stats-gl to r3f-perf because r3f-perf looks unmaintained. Load it only in development.
- `@next/bundle-analyzer` 16.5.3 wraps webpack-bundle-analyzer, so it may not cover Turbopack builds. Check before relying on it.
- Log `renderer.info.render.calls`, `render.triangles`, `memory.geometries` and `memory.textures` in a Playwright test. Fail if memory counts keep growing after entering and leaving a scene several times, since that signals missing `dispose()` calls.
- Starting budgets (engineering judgement, to be tuned on real phones):

| Item | Limit |
|---|---|
| Initial JS on a page without 3D (compressed) | 150 KB |
| 3D chunk, lazy-loaded (compressed) | 300 KB |
| Hero GLB with textures | 2 MB, 1 MB on mobile |
| Product GLB | 1.5 MB |
| Poster / LCP image | 150 KB |
| Hero video, if any | 3 MB, not loaded on mobile by default |
| Draw calls per frame on mobile | 100 |
| Triangles visible on mobile | 150,000 |
| Device pixel ratio cap | 2 desktop, 1.5 mobile |

- Enforcement: `scripts/check-asset-budgets.mjs` walks the build folder with `node:fs`, gzips JS with `node:zlib`, compares against a JSON file of limits, prints a table and exits with code 1 on failure. It needs no dependency and works the same on Windows and Linux.

### Gaps
- No authoritative published draw-call or triangle limit for this device mix was found. Treat the table as a hypothesis.

## Which SEO checks are free, and what can be marked up without prices or reviews?

### Takeaway
Use Lighthouse's SEO category, a link checker, a small Playwright metadata test and the Schema Markup Validator. Mark up `Organization`, `WebSite` and `BreadcrumbList`. `Product` is valid schema.org vocabulary without an offer, but should not be expected to earn a Google product rich result. Never invent offers, ratings or reviews to pass a test.

### Cited Findings
- Google recommends the Schema Markup Validator (validator.schema.org) for generic schema checks without Google-specific validation — [Google structured data testing](https://developers.google.com/search/docs/data-types/) (search summary)
- Product snippets display ratings, review information, price and availability — [Google Product snippet docs](https://developers.google.com/search/docs/appearance/structured-data/product-snippet) (search summary)
- A third-party guide says a Product needs at least one of `review`, `aggregateRating` or `offers` for the Google result — [Schema App](https://www.schemaapp.com/schema-markup/creating-product-schema-markup-using-the-schema-app-highlighter/) (search summary; Google's own wording not retrieved)
- Google requires a `BreadcrumbList` to contain at least two `ListItem`s — [Google Breadcrumb docs](https://developers.google.com/search/docs/data-types/breadcrumbs) (search summary)
- schema-dts 2.1.0 (Apache-2.0) gives TypeScript types for schema.org — [npm](https://www.npmjs.com/package/schema-dts)
- structured-data-testing-tool 4.5.0 has not changed since 2022 — [npm](https://www.npmjs.com/package/structured-data-testing-tool)
- linkinator 8.1.0 needs Node 22 or later — [npm](https://www.npmjs.com/package/linkinator). lychee offers Windows, Linux and macOS binaries and also checks Markdown — [lychee README](https://github.com/lycheeverse/lychee). `lychee-action` latest tag is v2.9.0 — [lychee-action](https://github.com/lycheeverse/lychee-action)

### Inferences

| Type | Use here | Safe properties |
|---|---|---|
| `Organization` (home page) | Yes | `name`, `url`, `logo`, `address`, `telephone`, `sameAs`, only if verified by the user |
| `WebSite` | Yes | `name`, `url` |
| `BreadcrumbList` | Yes | `position`, `name`, `item` matching visible breadcrumbs |
| `Product` | Optional | `name`, `image`, `description`, `sku`/`mpn`, `brand`, `category`, `additionalProperty` for real specs |
| `CollectionPage` / `ItemList` | Optional for catalogue pages | Real product URLs only |
| `Offer`, `AggregateRating`, `Review`, `FAQPage` | No | Nothing genuine to describe |

- Expect Google's tester to report missing offer or review data for `Product`. That is acceptable; adding a zero price is not.
- Use linkinator for the built site because it installs through npm on both Windows and Linux. lychee is the better choice if vault Markdown links are checked too, though it does not understand Obsidian `[[wikilinks]]` by default as far as is known.
- Playwright metadata test per route: one `h1`, unique title and description, canonical URL, `lang`, `og:title`, `og:description`, `og:image` returning 200 at 1200 x 630, parseable JSON-LD, page present in the sitemap, and `robots.txt` not blocking it. This removes the need for an Open Graph preview service.
- Content must exist in the HTML, not only inside the canvas.

### Gaps
- Whether the Rich Results Test needs a Google sign-in was not confirmed. No source said it does. It also needs a public URL or pasted code.
- Organization's required properties were not confirmed on Google's page.

## Which security tools are free, and what does the public repo change?

### Takeaway
Use `npm audit`, OSV-Scanner, gitleaks, Dependabot, GitHub secret scanning with push protection, and CodeQL. All are free on this public repository. Because the repo is public, secret prevention before commit matters more than detection afterwards.

### Cited Findings

**GitHub features**
- Code scanning, the CodeQL CLI, secret scanning and push protection are available free on public repositories, and need a paid product on private ones — [GitHub Docs source: Advanced Security](https://github.com/github/docs/blob/main/content/get-started/learning-about-github/about-github-advanced-security.md)
- Secret scanning runs automatically and free on public repositories — [GitHub Docs source: secret scanning availability](https://github.com/github/docs/blob/main/data/reusables/gated-features/secret-scanning.md)
- Dependency graph and Dependabot alerts are included in all plans — [GitHub Docs source: Advanced Security](https://github.com/github/docs/blob/main/content/get-started/learning-about-github/about-github-advanced-security.md)
- Dependency review: one GitHub page lists it for public repositories, while the comparison table marks it unavailable without Code Security. The sources conflict — [availability note](https://github.com/github/docs/blob/main/data/reusables/gated-features/dependency-review.md), [comparison table](https://github.com/github/docs/blob/main/content/get-started/learning-about-github/about-github-advanced-security.md)

**Scanners**
- OSV-Scanner v2.8.1 ships prebuilt binaries, scans lockfiles, can check licences and has an offline mode. Its README warns that the `fix` command is risky on untrusted projects — [OSV-Scanner README](https://github.com/google/osv-scanner)
- gitleaks v8.30.1 has binaries for common platforms and can run as a pre-commit hook — [gitleaks README](https://github.com/gitleaks/gitleaks)
- TruffleHog v3.101.0 is an active alternative — [TruffleHog](https://github.com/trufflesecurity/trufflehog)
- Socket free plan: about 1,000 scans a month, account needed; seat limits differ between sources — [Socket pricing](https://www.socket.dev/pricing) (search summary)

**Header and CSP checks**
- MDN HTTP Observatory is a free web scan and also a CLI: `npx @mdn/mdn-http-observatory <host>` — [MDN Observatory README](https://github.com/mdn/mdn-http-observatory). Version 1.7.2 requires Node 24 or later — [npm](https://www.npmjs.com/package/@mdn/mdn-http-observatory)
- The securityheaders.com API has reportedly been shut down, while its web page still works — [DEV article by a competing vendor](https://dev.to/guardr/securityheaderscom-api-is-gone-heres-the-migration-4461) (search summary)
- OWASP notes that CSP nonces must be unique per response and need non-static HTML — [OWASP CSP cheat sheet](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Content_Security_Policy_Cheat_Sheet.md)

**Form endpoint**
- OWASP's CSRF sheet describes checking `Sec-Fetch-Site`, with standard origin verification as a mandatory fallback — [OWASP CSRF cheat sheet](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.md)
- OWASP says format validation of an email address does not prove mailbox access — [OWASP Input Validation cheat sheet](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Input_Validation_Cheat_Sheet.md)
- Copying visitor input into mail headers allows header injection; reject newline characters in those fields — [Invicti](https://invicti.com/learn/email-injection) (search summary)

### Inferences
- Reject Socket: another account and cap, with cover largely provided by OSV-Scanner, Dependabot and lockfile review. Reject TruffleHog as a duplicate of gitleaks.
- Dependency hygiene: commit the lockfile, use `npm ci`, pin exact versions for QA tools, pin third-party Actions to a commit SHA, and give workflows `permissions: contents: read`.
- For a static host, use CSP hashes rather than nonces. three.js decoders (Draco, KTX2/Basis, Meshopt) use WebAssembly and workers, so expect to need `'wasm-unsafe-eval'` and `worker-src 'self' blob:`. Self-host decoders and fonts to keep the policy tight.
- Baseline headers: CSP with `frame-ancestors`, HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`.
- Form checklist: server-side validation with length limits, origin check, honeypot plus minimum fill time, rate limit, no user input in mail headers, escape output in HTML mail, no attachments unless required, generic errors, no personal data in logs, secrets only in host environment variables.

### Gaps
- The GitHub repository's actual security settings (push protection, Dependabot) were not inspected. The owner should confirm them in Settings.
- The choice of form provider and host is outside this scope and affects which headers can be set.

## Can cross-browser coverage be achieved without paid services?

### Takeaway
Yes. Playwright's Chromium, Firefox and WebKit plus the user's own devices are enough. Device clouds are rejected.

### Cited Findings
- BrowserStack Live reportedly offers a one-time trial of about 30 minutes; card requirements were not confirmed by the vendor — [bug0 guide](https://bug0.com/knowledge-base/browserstack-free-trial), [Capterra](https://www.capterra.com/p/162900/BrowserStack/pricing/) (search summary)
- LambdaTest is now TestMu AI. One source describes 60 free minutes a month in 10-minute sessions; [CostBench](https://costbench.com/software/browser-testing/lambdatest/free-plan/) says there was no free plan as of September 2026 (search summary, conflicting)
- Playwright WebKit is not the same as Safari — [Browsers](https://github.com/microsoft/playwright/blob/main/docs/src/browsers.md)

### Inferences
- Reject both: a short trial or a disputed free tier, an account, and upsell pressure.
- Coverage plan: Chromium in cloud; all three engines in GitHub Actions on Linux; Chrome, Edge and Firefox with a real GPU on the Lenovo; Android and iPhone by hand over the local network or a preview URL.
- WebKit on Windows is a layout smoke test. Do not sign off iOS video, touch or WebGL behaviour from it.

### Gaps
- Whether the user owns an iPhone is unknown. Without one, real Safari remains untested, and that limitation belongs in the final report.

## Is Obsidian free for this company, and which plugins are worth installing?

### Takeaway
The app is free for commercial work; the Commercial licence is optional. Avoid Sync and Publish, which are paid. Core features now cover most needs: Bases (including a Kanban view), Templates and Daily notes. Install at most two community plugins at the start, Obsidian Git and optionally Templater. Do not install Dataview, Datacore, Calendar, Periodic Notes or the Kanban plugin.

### Cited Findings

**Licence and cost**
- Obsidian's licence overview says the app is free for personal, commercial and non-profit use. A February 2025 post made the Commercial licence optional — [License overview](https://obsidian.md/license), [Free for work](https://obsidian.md/blog/free-for-work/) (search summary)
- Some cached pages still show the old rule that organisations of two or more must buy licences — [EULA page as indexed](https://obsidian.md/eula) (search summary, conflicting with the newer pages)
- Obsidian's own help describes the Commercial licence as a way to "Support Obsidian and become a featured organization" — [Obsidian help source](https://github.com/obsidianmd/obsidian-help/blob/master/en/Licenses%20and%20payment/Introduction%20to%20licenses%20and%20payment.md)
- Optional or paid items to avoid: Commercial licence $50 per user a year, Sync from $4 a month, Publish from $8 per site a month — [Pricing](https://obsidian.md/pricing) (search summary)
- Latest desktop version is 1.16.2 — [desktop-releases.json](https://github.com/obsidianmd/obsidian-releases/blob/HEAD/desktop-releases.json)

**Bases versus Dataview versus Datacore**
- Bases is a core plugin with table, list, cards, Kanban and map views. Data stays in Markdown files and their properties; views are saved as `.base` files or embedded code blocks — [Bases help](https://github.com/obsidianmd/obsidian-help/blob/master/en/Bases/Introduction%20to%20Bases.md)
- The Kanban view needs Obsidian 1.14 or later. Dragging a card updates the grouped property in that note — [Bases Kanban help](https://github.com/obsidianmd/obsidian-help/blob/master/en/Bases/Layouts/Kanban%20view.md)
- Dataview's repository was last committed in April 2025; Datacore is still 0.1.29 — [Dataview](https://github.com/blacksmithgu/obsidian-dataview), [Datacore](https://github.com/blacksmithgu/datacore)

**Community plugin audit** (versions from each repository's manifest, checked 2026-12-30)

| Plugin | Version | Maintenance | Cost | Verdict |
|---|---|---|---|---|
| [Git (obsidian-git)](https://github.com/Vinzent03/obsidian-git) | 2.45.0, needs Obsidian 1.13 | Active, commits Dec 2026 | Free | **Install**: commit, diff and history inside Obsidian |
| [Templater](https://github.com/SilentVoid13/Templater) | 2.27.0, needs 1.13 | Active, commits Dec 2026 | Free, AGPLv3 | Optional: only if core Templates is too limited |
| [Tasks](https://github.com/obsidian-tasks-group/obsidian-tasks) | 8.8.1, needs 1.13.1 | Active | Free | Skip at first; use task notes in Bases |
| [Excalidraw](https://github.com/zsviczian/obsidian-excalidraw-plugin) | 2.30.2 | Very active | Free | Optional for storyboards; export PNG or SVG for GitHub |
| [Linter](https://github.com/platers/obsidian-linter) | 1.35.0 | Active | Free | Optional for consistent frontmatter |
| [Advanced Tables](https://github.com/tgrosinger/advanced-tables-obsidian) | 0.23.2 | Commit May 2026 | Free | Skip: convenience only |
| [Kanban](https://github.com/obsidian-community/obsidian-kanban) | 2.0.51 | README says it is looking for new maintainers; directory lists it under `community-archive`; last release May 2024 | Free | **Reject**: Bases Kanban replaces it |
| [Dataview](https://github.com/blacksmithgu/obsidian-dataview) | 0.5.68 manifest (0.5.70 tag) | Stalled since April 2025 | Free | **Reject** for a new vault |
| [Datacore](https://github.com/blacksmithgu/datacore) | 0.1.29 | Commit June 2026, pre-1.0 | Free | **Reject**: immature |
| [Calendar](https://github.com/liamcain/obsidian-calendar-plugin) | 1.5.10 | Last commit Nov 2022 | Free | **Reject**: stale |
| [Periodic Notes](https://github.com/liamcain/obsidian-periodic-notes) | 0.0.17 manifest | Last commit Aug 2024 | Free | **Reject**: use core Daily notes |

Directory data: [community-plugins.json](https://github.com/obsidianmd/obsidian-releases/blob/HEAD/community-plugins.json), [plugin stats](https://github.com/obsidianmd/obsidian-releases/blob/HEAD/community-plugin-stats.json).

**Security**
- Obsidian starts in Restricted Mode. Community plugins inherit Obsidian's access: they can read files on the computer, connect to the internet and install programs — [Plugin security](https://github.com/obsidianmd/obsidian-help/blob/master/en/Extending%20Obsidian/Plugin%20security.md)
- Every plugin version is scanned automatically and shown with a safety scorecard; popular, featured and flagged plugins are also reviewed manually — [Plugin security](https://github.com/obsidianmd/obsidian-help/blob/master/en/Extending%20Obsidian/Plugin%20security.md)
- Templater can run arbitrary JavaScript and system commands, and warns against untrusted templates — [Templater README](https://github.com/SilentVoid13/Templater)

**Storage and automation**
- Notes are plain Markdown files in a folder, and external edits are picked up automatically — [How Obsidian stores data](https://github.com/obsidianmd/obsidian-help/blob/master/en/Files%20and%20folders/How%20Obsidian%20stores%20data.md)
- The help page suggests ignoring `.obsidian/workspace.json` and `.obsidian/workspaces.json` in Git, and advises against vaults inside vaults — [How Obsidian stores data](https://github.com/obsidianmd/obsidian-help/blob/master/en/Files%20and%20folders/How%20Obsidian%20stores%20data.md)
- An official Obsidian CLI exists (installer 1.12.7+). It needs the desktop app running — [Obsidian CLI](https://github.com/obsidianmd/obsidian-help/blob/master/en/Extending%20Obsidian/Obsidian%20CLI.md)

### Inferences

**Windows setup**
1. Install Obsidian from obsidian.md. No account is needed for the app.
2. Clone the repository with Git for Windows to a short local path outside OneDrive, for example `C:\dev\MitinUSA.Super-Website`.
3. Choose "Open folder as vault" and select the `MitinUSA Super-Website` folder inside it. Do not open the whole repository, or `node_modules` will be indexed.
4. Enable core plugins: Bases, Templates, Daily notes, Properties, Backlinks.
5. If wanted: Settings, Community plugins, Turn on, Browse, then install **Git** by Vinzent03 only. Check its scorecard, and leave automatic push off.

Obsidian Git is a convenience. Claude Code or plain Git can commit the vault equally well, so a zero-plugin setup is viable and the safest.

**Readability on GitHub**

| Feature | On GitHub |
|---|---|
| Markdown, tables, task lists, Mermaid, frontmatter | Readable |
| `[[wikilinks]]`, `![[embeds]]` | Shown as plain text |
| `.base` files and Bases blocks | Shown as YAML, not a table |
| Excalidraw notes | Not viewable without an export |

Set Files and links to turn off wikilinks and use relative paths, so links and images work in both places.

**Suggested vault structure**
```
MitinUSA Super-Website/
  00 Home.md
  01 Brief/          02 Research/       03 Decisions/     04 Questions/
  05 Design System/  06 Products/       07 Agents/        08 QA/
  09 Tools and Costs/ 10 Daily/         _assets/          _templates/   _bases/
```

**Shared properties:** `type`, `status`, `owner`, `created`, `updated`, `phase`, `source`, `verified` (yes/no), `approved_by`. Keep one note per decision, question or task so Bases can list them.

**Templates**
```markdown
---
type: decision
status: proposed   # proposed | approved | rejected | superseded
owner:
created: 2026-12-30
approved_by:
cost_usd: 0
---
# D-001 Title
## Context
## Options considered
## Decision and reason
## Consequences
## Evidence
```
- Question: `type: question`, `status: open|answered`, `asked_of`, `blocks`; body has question, why it matters, default if unanswered, answer with date.
- Reference: `type: reference`, `url`, `checked`, `reliability`, `licence`; body has key facts and what we used. Do not paste whole copyrighted pages.
- Agent assignment: `type: assignment`, `agent`, `model`, `status`, `files_owned`; body has objective, constraints, acceptance checks, result.
- Tool audit: `type: tool`, `version`, `cost_usd`, `account`, `api_key`, `payment_method`, `limits`, `verdict`, `checked`.

**Screenshots:** store compressed WebP in `_assets/YYYY-MM/`, named `2026-12-30-home-hero-390.webp`, and embed with `![Home hero at 390 px](../_assets/2026-12/2026-12-30-home-hero-390.webp)`. Keep bulk test output out of the vault.

**.gitignore additions** (the repository had no `.gitignore` when checked)
```
# Obsidian
**/.obsidian/workspace*.json
**/.obsidian/cache/
**/.obsidian/plugins/
**/.trash/
# QA output
playwright-report/
test-results/
blob-report/
.lighthouseci/
.lighthouse-reports/
# Secrets and system
.env*
!.env.example
Thumbs.db
desktop.ini
.DS_Store
```
Ignoring `plugins/` keeps third-party code and any plugin `data.json` settings out of a public repository. Commit `app.json`, `core-plugins.json` and `community-plugins.json` so the setup can be rebuilt.

**Never store in the vault:** passwords, API keys, tokens, recovery codes, customer or quote-request data, employee personal data, supplier pricing or contracts, unreleased product information, private emails, or material without permission to republish. The repository is public and Git history keeps deleted files.

### Gaps
- obsidian.md itself could not be opened. The user should view the licence page once and save the date and wording in the vault.
- The exact behaviour of each plugin on Obsidian 1.16.2 was not tested.

## What are the Windows and cloud-session caveats, and what was rejected?

### Takeaway
Cloud sessions suit functional, accessibility and Chromium layout tests. Windows is needed for real-GPU judgement, NVDA and Obsidian. GitHub Actions covers Firefox, WebKit and the official visual baselines.

### Cited Findings
- Cloud session: Node 22.24.0, Playwright 1.63.0, Chromium only, software WebGL works, and `cdn.playwright.dev` is blocked (session test, 2026-12-30)
- `@mdn/mdn-http-observatory` needs Node 24+, so it will not run on the cloud session's Node 22 — [npm](https://www.npmjs.com/package/@mdn/mdn-http-observatory)
- LHCI autorun options must use `=` between name and value — [LHCI configuration](https://github.com/GoogleChrome/lighthouse-ci/blob/main/docs/configuration.md)

### Inferences

| Task | Cloud | Windows | GitHub Actions |
|---|---|---|---|
| Functional + axe (Chromium) | Yes | Yes | Yes |
| Firefox / WebKit | No | Yes | Yes |
| Visual baselines | Compare only if the same browser build | No | **Authority** |
| Lighthouse | Yes, set `CHROME_PATH=/opt/pw-browsers/chromium` | Yes, best absolute figures | Yes, regression |
| Real GPU frame rate | No | Yes | No |
| NVDA, Obsidian | No | Yes | No |

- Windows notes: use Node 24 LTS or 22.19+, set `* text=auto eol=lf` in `.gitattributes`, keep paths short, add `node_modules` to antivirus exclusions only if the user agrees, plug the laptop in for performance tests, and run Chrome on the discrete GPU if there is one.
- Rejected: Chromatic, Argos, Percy, Lost Pixel, BackstopJS, reg-suit, Storybook, Histoire, r3f-perf, source-map-explorer, Pa11y, Socket, TruffleHog, BrowserStack, TestMu AI, PageSpeed API, LHCI server, Obsidian Sync, Obsidian Publish, and the Kanban, Dataview, Datacore, Calendar and Periodic Notes plugins.
- No recommended item needs a payment method, trial or auto-renewing plan. The only account involved is the existing GitHub account.

### Gaps
- Lighthouse was not run in the cloud session, so `CHROME_PATH` with sandbox flags still needs a first test.
- Changing the repository to private would need this audit redone.
