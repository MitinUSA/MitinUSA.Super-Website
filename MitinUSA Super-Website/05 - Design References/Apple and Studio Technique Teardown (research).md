---
type: research
phase: 2
date: 2026-12-30
updated: 2026-12-30
status: source copy, do not edit
evidence: see note
source_file: apple_and_studio_technique_teardown.md
---

# Apple and studio technique teardown (research date: 30 December 2026)

**Read this first: access and evidence limits**

- The session's network policy blocked page fetches to `www.apple.com`, `css-tricks.com` and `tarachandi.framer.website` (DNS refusal). Per the tool's instruction I then stopped trying other public sites. **No Apple product page, studio homepage or Awwwards/Codrops article was opened.**
- Those references were read only as **search extracts**: the text and quotations a search tool returned from the named page. They can omit context. Nothing here is a first-hand visual observation.
- Evidence labels used on every entry:
  - **DIRECT**: page text fetched, then extracted by a small model (Apple developer pages, GitHub READMEs/docs).
  - **SECONDARY**: search extract of the owner's own page, a case study, or a credible write-up. The page itself was not opened.
  - **UNVERIFIED**: nothing usable was found, or only hearsay.
- Sentences marked **[Rec]** are my design recommendations for MITIN, not sourced facts. **[Calc]** marks my own arithmetic.

---

## 1. How does Apple build product storytelling, motion and media?

### Takeaway
The best-evidenced lessons are structural (highlights, then "Take a closer look", then deep sections) and behavioural (Apple's published motion rules: purposeful, brief, interruptible, optional, no bounce by default). How the late-2026 pages are coded could not be verified. The well-known canvas-sequence teardown describes a page from about 2020.

### Cited Findings

**Apple product pages (SECONDARY; visuals and code UNVERIFIED)**
- Accessed: search extracts of the AirPods Pro 3, iPhone Duo and Vision Pro pages. No homepage content, and nothing for MacBook or Apple Watch pages.
- AirPods Pro 3 opens with "Get the highlights", then "Take a closer look", where "View in your space" appears as a feature label. It then covers sound, fit, water resistance and battery. Regional versions repeat the structure — [Apple AirPods Pro](https://www.apple.com/airpods-pro/)
- iPhone Duo also has "Take a closer look" with "View in your space" as its first item, and ends with "Keep exploring iPhone" — [Apple iPhone Duo](https://www.apple.com/iphone-duo/). A second search did not return the "Take a closer look" label, so confirm it on the live page.
- Vision Pro also uses the "Take a closer look" heading — [Apple Vision Pro](https://www.apple.com/apple-vision-pro/)

**The canvas image-sequence technique (SECONDARY; dated, about 2020)**
- CSS-Tricks rebuilt the AirPods Pro effect: scroll progress x frame count, floored and capped, gives a frame index. The frame is drawn to a canvas inside `requestAnimationFrame`, and all frames are preloaded to avoid lag — [CSS-Tricks](https://css-tricks.com/lets-make-one-of-those-fancy-scrolling-animations-used-on-apple-product-pages/)
- Caution: the extract says the article credits rAF with enabling WebGL hardware acceleration. That is wrong; rAF only schedules callbacks.
- Later practitioner guidance:
  - 60-150 WebP frames, with a smaller set for phones — [Scrollytelling.ai](https://scrollytelling.ai/apple-style-scroll-animation/), [LearnWithHasan](https://learnwithhasan.com/guide/ai-video-scroll-animation-page/) (the extract did not say which of these results gave which figure)
  - Load the first frame, then every 8th, then the rest; draw the nearest loaded frame so the canvas never blanks; draw only when the index changes — [DEV: scroll-synced sequences](https://dev.to/zeuslab/scroll-synced-image-sequences-on-a-canvas-request-order-nearest-frame-fallback-and-drawing-only-3j25)
  - iPhone Safari's main risk is memory: each decoded frame costs width x height x 4 bytes. Cap canvas DPR at about 1.5-2 — [DEV: iPhone Safari crashes](https://dev.to/alki/iphone-safari-crashes-or-reloads-on-my-scroll-animation-why-and-how-to-fix-it-3l6b)
- Sequence versus scrubbed video is **disputed**:
  - One author's test found the sequence 4.7x heavier and slower to become drawable (585 ms vs 117 ms, CPU-throttled) — [LearnWithHasan](https://learnwithhasan.com/guide/ai-video-scroll-animation-page/)
  - Others report frozen or jumping frames when scrubbing on iOS Safari and prefer a light image sequence — [Scrollsequence: 9 fixes](https://beta.scrollsequence.com/blog/image-sequence-lagging-on-mobile-9-fixes)
  - Several of these are vendor or single-author posts.
- Video scrubs badly unless encoded with very frequent keyframes, because seeking decodes forward from the previous keyframe — [DEV: scrub a video without the stutter](https://dev.to/xodiaai/how-to-scrub-a-video-on-scroll-without-the-stutter-g5)

**Apple's published motion rules (DIRECT)**
- "Don't add motion for the sake of adding motion." Never make motion the only way to communicate important information — [Apple HIG: Motion](https://developer.apple.com/design/human-interface-guidelines/motion.md)
- Aim for brevity and precision in feedback; generally avoid added motion on frequent interactions; let people cancel motion rather than wait for it — [Apple HIG: Motion](https://developer.apple.com/design/human-interface-guidelines/motion.md)
- visionOS guidance in the same page: avoid sustained oscillation, especially near 0.2 Hz; avoid motion at the edge of view; give a stationary frame of reference; fade rather than move an object when the movement means nothing — [Apple HIG: Motion](https://developer.apple.com/design/human-interface-guidelines/motion.md)
- Reduced-motion triggers: parallax, animated blur, depth of field, multi-axis and multi-speed motion, spinning, auto-advancing carousels. Decorative motion should stop. Meaningful motion should become a dissolve, highlight fade or colour shift — [Apple: Reduced Motion criteria](https://developer.apple.com/help/app-store-connect/manage-app-accessibility/reduced-motion-evaluation-criteria/)
- Springs: start with no overshoot and add bounce only when the gesture has momentum. In Music, a tap uses 100% damping and a swipe-dismiss 80%. Project the release velocity to choose the resting point; resist softly at limits; keep everything interruptible — [WWDC18 Designing Fluid Interfaces](https://developer.apple.com/videos/play/wwdc2018/803/)
- Bounce 0 is the general-purpose default; about 15% feels brisker, about 30% noticeably bouncy; be cautious above 0.4 — [WWDC23 Animate with Springs](https://developer.apple.com/videos/play/wwdc2023/10158/)

### Inferences
- **What works:** a two-speed page. A buyer can stop after the highlights; a curious visitor can go deeper.
- **Would not suit MITIN:** a long pinned film per product. Apple sells a few hero products; MITIN has about 100 SKUs and task-driven buyers. Large monochrome staging would also fight loud licensed artwork.
- **Adapt [Rec]:**
  - One cinematic pinned scene on the homepage only. Series pages follow: highlights strip, closer-look viewer, case-pack facts, inquiry, "keep exploring" siblings.
  - Local sticky bar on series pages: series name, "Specs", "Add to inquiry".
  - Mobile gets its own portrait crop and short frame set, not a scaled desktop scene.
- **Sequence budget [Calc/Rec]:** decoded in full, 120 frames at 1920x1080 is about 995 MB; 60 at 828x1100 about 219 MB; 48 at 720x960 about 133 MB. Mobile should therefore use 48 frames or fewer, or keep only a sliding window decoded.
- **Real-time 3D vs sequence [Rec]:** use real-time 3D for cans (a simple shape with swappable labels) and a Blender-rendered sequence or still for KitKat bags and ramen, where soft film and folds are harder to do well live.

### Gaps
- Current Apple easing values, media formats, reduced-motion behaviour, nav construction, type scale and responsive swaps: **not verified**. A blog attributes `cubic-bezier(0.2, 0.8, 0.2, 1)` to Apple without evidence ([source](https://one-page-orpin.vercel.app/blog/apple)); do not call it "Apple's curve".
- A post titled as a MacBook Neo-style scroll build exists ([ddingpy](https://ddingpy.github.io/mynote/posts/building-an-apple-style-scroll-experience-like-the-macbook-neo-page)) but was not read. No credible teardown of a 2025-2026 Apple page was found.

---

## 2. What do the leading studios do, and what should MITIN take?

### Takeaway
The most useful references are not the most spectacular. La Revoltosa, Dialed and More Nutrition solve MITIN's actual problem (colourful drinks, several flavours), and Trionn, Emotion Agency, Noho and Shopify Editions document how to keep such sites fast. Most of the named studio homepages could not be assessed visually.

### Cited Findings

#### A. Closest product matches

**La Revoltosa, by Waka (SECONDARY: extract of studio's Awwwards case study, July 2026)**
- Product and colour: each flavour changes the 3D bottle, background illustration, palette and copy together on scroll. A **grid view** is offered as an alternate mode.
- Type: the headline sits inside the 3D scene as geometry so it refracts behind the bottle.
- Built with: custom WordPress, Three.js, Lenis, GSAP. It was the studio's first WebGL project.
- Mobile: fewer polygons, one shared base geometry with swapped labels, and only the active bottle in memory — [Awwwards](https://www.awwwards.com/la-revoltosa-rebooting-a-70-year-old-spanish-soda-brand-for-the-scroll-generation.html)
- *Not for MITIN:* critical headlines as 3D geometry; keep them as HTML text.
- *Adapt:* one can mesh, swapped labels, synchronized palette, and a permanent "Grid" toggle.

**Dialed, by OFF+BRAND (SECONDARY: extract of studio write-up, plus a newsletter summary)**
- Each flavour changes the interface's colours, type and graphics while a 3D can floats among 3D ingredients. The hard part was letting page elements sit both above and below the canvas — [Webflow blog](https://webflow.com/blog/behind-the-can-dialed)
- Reported method: one renderer, with a frame copied to a second canvas by `drawImage()` — [Art Direction Daily](https://artdirectiondaily.com/issues/2026-10-17-firefox-calc-hands-back-number.html) (not confirmed against the original)
- *Not for MITIN:* floating ingredients around licensed-character cans may imply flavour claims or alter licensed presentation; check first.
- *Adapt:* large HTML series name behind the can, facts in front, one transparent canvas between.

**More Nutrition (SECONDARY: extract of Awwwards case study; Site of the Day 3 Nov 2025)**
- Rendered frames tied to scroll with GSAP. Swapping the image source lagged on fast scroll, so they moved to the Canvas API. Also Lenis and Swiper — [Awwwards](https://www.awwwards.com/more-nutrition-you-deserve-more.html)
- *Adapt:* proof that a pre-rendered sequence can win awards without live 3D. Suits a Blender-rendered KitKat or ramen moment.

**Slosh Seltzer, by Active Theory (SECONDARY)**
- In-house "maximalist design exploration", Site of the Day 5 June 2024, with a mouse-fluid cursor and carbonation bubbles — [Awwwards](https://www.awwwards.com/the-story-of-slosh.html)
- *Not for MITIN:* fluid cursor (GPU cost, no touch equivalent). *Adapt:* bubbles as a brief, purposeful cue in one sparkling-water scene.

**Other drinks references**
- Wallop concept: a single real-time can falls through the whole homepage — [Contra](https://contra.com/p/AmrWM2Xs-wallop-website-for-a-drinks-brand) (SECONDARY; concept, not a shipped brand)
- Coca-Cola/Fanta, Poppi, Olipop, Liquid Death brand sites: UNVERIFIED. Search returned mainly fan projects and marketplace listings.
- PeachWeb: a no-code WebGL site builder used for a product page called Surge — [Contra](https://contra.com/p/bFcYFABb-surge-an-immersive-3-d-product-experience-for-modern-brands) (SECONDARY, vendor-linked). *Not for MITIN:* platform dependency and possible cost.

#### B. Studios named in the brief

| Studio | Evidence and what was accessed | Strongest documented idea | Known build | Not for MITIN | Adapt |
|---|---|---|---|---|---|
| Active Theory | SECONDARY: studio posts, [Webby page](https://www.webbyawards.com/crafted-with-code/active-theory) | Site as multiple 3D environments | In-house Hydra framework ([Medium](https://medium.com/active-theory/the-story-of-technology-built-at-active-theory-5d17ae0e3fb4)) | World-as-navigation; hides information from buyers | One consistent light and "set" across every scene |
| Bruno Simon | SECONDARY: [his Awwwards case study](https://www.awwwards.com/brunos-portfolio-case-study.html), March 2026 | Playful world plus an explicit phone preset: no water blur or depth of field, smaller shadow maps | Three.js TSL, WebGPU with WebGL fallback | Driving game as navigation | Written quality presets from day one |
| Resn | SECONDARY: [Codrops profile](https://tympanus.net/codrops/2026/09/14/inside-resns-digital-experiences/), Sept 2026 | Squarespace Foundations split into chapters, each with its own interactions and motion | Not found | Different motion per chapter across a catalog | Give each product family one signature gesture, sharing the same easing |
| Immersive Garden | SECONDARY: [own Awwwards case study](https://www.awwwards.com/case-study-immersive-gardens-new-website.html), March 2025 | Minimal but atmospheric; bas-relief 3D; one-click navigation goal | Three.js, Nuxt, GSAP, Lenis, Blender/Houdini/ZBrush, KTX textures | 3D Roman-numeral menu | Calm base with one tactile 3D material; KTX2 textures |
| Dogstudio / DEPT | SECONDARY: [developer thread](https://threadreaderapp.com/thread/1113161040265666560.html) (2019) | One iconic object lit by tuned matcaps with fresnel rim | WebGL/three.js; later DEPT work used OGL | Persistent mascot (license issues, distraction) | Cheap matcap/baked lighting on low-tier devices |
| Locomotive | SECONDARY: [scroll docs](https://scroll.locomotive.ca/docs/), [press](https://www.newswire.ca/news-releases/locomotive-crowned-awwwards-agency-of-the-year-for-the-7th-year-in-a-row-and-wins-a-second-webby-award-832281317.html) | Scroll craft as shared infrastructure; v5 is a thin wrapper on Lenis (9.4 kB gzip) | Locomotive Scroll v5 / Lenis | Parallax on everything | Use Lenis directly; no need for both |
| Cuberto | SECONDARY: [mouse-follower repo](https://github.com/Cuberto/mouse-follower) | Cursor that carries text, image or video | GSAP 3; own site's effects not confirmed | Custom cursor as an affordance: absent on touch | Small "Drag" hint near the viewer on fine pointers, with a visible label too |
| Obys | SECONDARY: [Codrops, May 2026](https://tympanus.net/codrops/2026/05/14/designing-ourselves-the-new-obys-identity-and-website/) | Redesign began with typography; type, motion and structure as one system | Custom rAF + Web Animations API, plain CSS, React server-side only | Commissioned typeface (budget) | Choose type first; keep client JS light |
| Build in Amsterdam | SECONDARY: [Vercel partner page](https://vercel.com/partners/solution-partners/build-in-amsterdam), [Awwwards interview](https://www.awwwards.com/interview-build-in-amsterdam-wins-ecommerce-site-of-the-year-at-awwwards-london.html) | Emotional "digital flagship stores"; ecommerce awards for Protest, Mammut | Own site's build not confirmed | Editorial mood ahead of buyer facts | Merge brand story and catalog rather than separating them |

For every row, typography, colour, navigation and mobile behaviour of the studio's **own homepage** are UNVERIFIED unless stated.

#### C. Additional studios and product experiences

- **Lusion** (SECONDARY): custom assets for every visual, per its 2019 case study — [Awwwards](https://awwwards.com/case-study-for-lusion-by-lusion-winner-of-site-of-the-month-may.html). *Adapt:* no stock 3D models.
- **Igloo Inc** (SECONDARY): 2024 Awwwards Site of the Year; a juror praised pairing immersion with easy scroll navigation — [Awwwards SOTY](https://www.awwwards.com/annual-awards-2024/site-of-the-year). Three.js, three-mesh-bvh (spelled "bhv" in the extract), Svelte, GSAP, Vite — [case study](https://awwwards.com/igloo-inc-case-study.html). *Adapt:* plain scroll as the only required control.
- **Unseen Studio** (SECONDARY, 2023): contact and home scenes load together and the camera follows a Blender-made curve between them; troika text, KTX2, Draco — [Awwwards](https://www.awwwards.com/unseen-studio-by-unseen-studio-wins-sotm-february-2023.html). *Adapt:* author camera paths in Blender and export them.
- **14islands** (DIRECT for README): one persistent canvas outside the router, HTML first with WebGL tracking DOM placeholders, on-demand rendering, and "consider disabling" smooth scroll and scrolling WebGL on mobile — [r3f-scroll-rig](https://raw.githubusercontent.com/14islands/r3f-scroll-rig/master/README.md). *Adapt:* this is the recommended architecture.
- **Trionn** (SECONDARY, July 2026): Lenis driven from `gsap.ticker`; one 0-1 progress value drives a whole sequence; a gallery's ticker subscribes only near the viewport — [Codrops](https://tympanus.net/codrops/2026/07/15/the-architecture-behind-trionn-coordinating-gsap-three-js-lenis-and-web-audio/)
- **Emotion Agency** (SECONDARY, Dec 2026): `gsap.ticker` is the only clock and one renderer serves every scene — [Codrops](https://tympanus.net/codrops/2026/12/18/emotion-agency/)
- **Shopify Editions Spring '26** (SECONDARY): DOM for content and interaction, WebGL for atmosphere; three quality tiers — [Codrops](https://tympanus.net/codrops/2026/06/26/engineering-the-web-experience-behind-shopifys-spring-26-edition-everywhere/)
- **Noho** (SECONDARY, Oct 2026): "knowing when to do less"; offscreen 3D cards pause, the site idles when inactive, and a four-question quiz leads to one product configuration — [Codrops](https://tympanus.net/codrops/2026/10/15/noho-redesign/). *Adapt:* a short "build my assortment" helper for retailers.
- **basement.studio** (SECONDARY): 2025 site is Three.js and React and is open source — [repo listing](https://relatedrepos.com/gh/basementstudio/website-2k25). Useful for study; check its licence before reusing code.
- **Rivian / Polestar** (SECONDARY): Rivian added an in-house "View in 3D" mode to its configurator — [RivianTrackr](https://riviantrackr.com/news/rivians-new-3d-configurator-is-genuinely-impressive/). An audit says Polestar 3 uses pre-rendered image stacks, not live 3D — [audit](https://chuug-research.pages.dev/) (weak source). *Adapt:* premium does not require live 3D.
- **Linear** (SECONDARY, 2024 capture of careers page): whitespace, sharp alignment, restrained colour, never-distracting animation — [SaaSFrame](https://www.saasframe.io/examples/linear-careers-page)
- **Hello Monday, Akaru, Aristide Benoist, darkroom (Studio Freight) sites:** not researched beyond darkroom's Lenis library.

#### D. Case study: Project Immerse (UNVERIFIED)
- The page was blocked and search found no trace of it. Nothing about its interaction is claimed here. Use section 5 for viewer behaviour instead.

### Inferences
- **Shared pattern:** native-feeling scroll, one canvas, one clock, HTML for words, 3D for one object.
- **Page transitions [Rec]:** use the View Transitions API as an enhancement.
  - Cross-document support exists in Chrome 126 and Safari 18.2; Firefox status is inconsistent between sources ([Web Features Explorer](https://web-platform-dx.github.io/web-features-explorer/features/cross-document-view-transitions), [Can I use](https://caniuse.com/cross-document-view-transitions)).
  - Unsupported browsers simply navigate. Barba/Taxi add routing complexity MITIN does not need.
- **CSS scroll-driven animation** is now viable for simple reveals: Firefox 159 enabled it, with Baseline "newly available" dated 27 Oct 2026 — [InfoQ](https://infoq.com/news/2026/12/firefox-159-scroll-animations). Older browsers need the static state as default.

### Gaps
- First-hand look, feel, timing, sound and mobile behaviour of every studio site. A browser pass is essential before quoting any as a visual reference.

---

## 3. What creates the perception of "expensive" craft?

### Takeaway
No source measures "expensive" directly. The recurring evidence points to restraint, one motion system, custom assets, and stable performance. The rules below turn that into checkable requirements.

### Cited Findings
- Restraint: gratuitous animation distracts and disconnects — [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/motion.md)
- Consistency: choose a motion character for the product (serious or playful, relaxed or fast) — [WWDC23](https://developer.apple.com/videos/play/wwdc2023/10158/)
- Latency: people are very sensitive to lag; look for delays everywhere — [WWDC18](https://developer.apple.com/videos/play/wwdc2018/803/)
- Type first, with type, motion and structure as one system — [Codrops: Obys](https://tympanus.net/codrops/2026/05/14/designing-ourselves-the-new-obys-identity-and-website/)
- Tightly controlled palette with 3D and motion as the storytelling tools — [Awwwards: More Nutrition](https://www.awwwards.com/more-nutrition-you-deserve-more.html)

### Inferences
All **[Rec]**, for MITIN:
1. **One star per screen.** One product or one claim moves; everything else holds still.
2. **Neutral stage, loud product.** UI stays neutral; saturation comes from packaging. Sample one background tint per series, and check text contrast at 4.5:1.
3. **Five type sizes at most per page.** Display `clamp(3rem, 8vw, 8rem)`, line-height 0.95-1.05, tracking -0.02 to -0.04em; body 17-19px, line-height 1.5, 60-70 characters.
4. **Spacing on an 8px grid**, section padding `clamp(6rem, 14vw, 14rem)`. Equal gaps for equal relationships.
5. **One light rig** (key, fill, rim, same environment map) in Blender and on the web. Same lens and same contact shadow for all products.
6. **Label truth.** Colour-manage textures (sRGB); never bloom or tone-map licensed artwork into a different colour.
7. **Alternate loud and quiet sections.** No two pinned scenes in a row.
8. **Same action, same motion.** Four easing tokens only (section 4).
9. **Zero layout shift, and the first view is complete before 3D loads.** The poster matches the first 3D frame exactly.
10. **Finish the edges:** focus rings, empty states, form errors, 404, favicon and print spec sheet at the same standard as the hero.
11. **No sound by default.** Feedback is visual: 1-3% scale, light change or underline.

### Gaps
- No controlled research was found linking these traits to perceived price or B2B conversion.

---

## 4. Motion-language specification

### Takeaway
Use long-tailed ease-out for arrivals, symmetric ease-in-out for camera moves, critically damped springs for touch, and linear mapping for scrubbed scenes. Keep interface motion at 100-500 ms and reserve longer times for cinematic scenes.

### Cited Findings
- UI animations: about 100-500 ms, simple feedback near 100 ms, 400 ms reserved for large movements; exits shorter than entrances (e.g. 300 ms in, 200-250 ms out) — [NN/g: Animation duration](https://www.nngroup.com/articles/animation-duration/) (SECONDARY)
- Scroll fades work best at 100-400 ms; over 500 ms feels slow — [NN/g: Scroll Fading 101](https://www.nngroup.com/articles/scroll-fading-101/) (SECONDARY)
- Curve values: easeOutQuart `(0.25,1,0.5,1)`, easeOutQuint `(0.22,1,0.36,1)`, easeOutExpo `(0.16,1,0.3,1)`, easeInOutCubic `(0.65,0,0.35,1)`, easeInOutQuart `(0.76,0,0.24,1)`, easeInCubic `(0.32,0,0.67,0)` — [easings.net source](https://raw.githubusercontent.com/ai/easings.net/master/src/easings.yml) (DIRECT)
- Spring maths: mass 1, stiffness = (2π/duration)² — [WWDC23](https://developer.apple.com/videos/play/wwdc2023/10158/) (DIRECT)
- Lenis defaults: `lerp` 0.1, `syncTouch` false; respects reduced motion by forcing lerp to 1 — [Lenis README](https://raw.githubusercontent.com/darkroomengineering/lenis/main/README.md) (DIRECT)
- GSAP numeric `scrub` is smoothing time in seconds, `scrub: 1` being common — [third-party GSAP guide](https://unpkg.com/tribunal-kit@9.2.8/.agent/skills/gsap-scrolltrigger/SKILL.md) (SECONDARY). `anticipatePin` applies the pin slightly early to avoid a flash — [GSAP docs](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) (SECONDARY)
- Scrolljacking harmed control, discoverability and task success in NN/g's study. It was better tolerated when it revealed relevant content in few scroll actions, and task-oriented users were least patient — [NN/g: Scrolljacking 101](https://www.nngroup.com/articles/scrolljacking-101/) (SECONDARY)
- Reduced-motion branch: drop pin and scrub, keep content visible by default, use `gsap.matchMedia()` — [OpenReplay](https://blog.openreplay.com/accessible-animations-gsap/) (SECONDARY)
- Auto-moving content over five seconds needs a pause control for everyone, not only reduced-motion users — [Pope Tech](https://blog.pope.tech/2025/12/08/design-accessible-animation-and-movement/), [CSS-Tricks on WCAG animation](https://css-tricks.com/accessible-web-animation-the-wcag-on-animation-explained/) (SECONDARY)

### Inferences

All values below are **[Rec]** starting points to tune in a prototype. They are not measured from Apple or any studio.

**Easing tokens**

| Token | CSS | Nearest GSAP | Use |
|---|---|---|---|
| `--ease-enter` | `cubic-bezier(0.22, 1, 0.36, 1)` | `power4.out` | Text, cards, panels arriving |
| `--ease-hero` | `cubic-bezier(0.16, 1, 0.3, 1)` | `expo.out` | One hero reveal per page |
| `--ease-move` | `cubic-bezier(0.65, 0, 0.35, 1)` | `power2.inOut` | Camera moves, page transitions, colour change |
| `--ease-exit` | `cubic-bezier(0.32, 0, 0.67, 0)` | `power2.in` | Things leaving |

No elastic, bounce or back eases in the interface.

**Springs (direct manipulation only)**

| Use | Duration / bounce | Stiffness / damping (mass 1) [Calc] |
|---|---|---|
| Press, toggle | 0.3 s / 0 | 439 / 41.9 |
| Viewer return, drawer | 0.5 s / 0 | 158 / 25.1 |
| After a flick | 0.5 s / 0.15 | 158 / 21.4 |

Damping computed as 4π(1 - bounce)/duration, which is critical damping at bounce 0. The WWDC extract printed this formula in a dimensionally inconsistent form, so I derived it.

**Durations and distance**

| Element | Time | Travel |
|---|---|---|
| Hover in / out | 160 / 120 ms | up to 4px or scale 1.02 |
| Press | 80-100 ms down, spring back | scale 0.98 |
| Menu, tooltip | 200 in / 150 out | 8px |
| Card or text reveal | 400 ms | 16-24px |
| Drawer, large panel | 400 in / 280 out | full panel |
| Hero headline | 700-900 ms, once | line mask |
| Unscrubbed camera move | 900-1200 ms, interruptible | one move |
| Series colour change | 500 ms, all layers together | none |

**Stagger:** words 30 ms, lines 80 ms, cards 50 ms. Total stagger 300 ms or less; animate only the first row or first six cards.

**Scroll rules**
1. Lenis `lerp: 0.1` on desktop; native scroll on touch. [Calc] At 60 fps that covers 90% of the distance in about 364 ms (0.075: 492 ms; 0.15: 236 ms).
2. **Smooth once.** With Lenis running, use `scrub: true`; without it, `scrub: 0.5`. Stacking both feels laggy.
3. One clock: `gsap.ticker` drives Lenis, ScrollTrigger and rendering. Do not also set `autoRaf: true`.
4. Scrubbed timelines use `ease: "none"` overall. Put easing in the keyframes, with a 10-15% hold at each end.
5. Pins: homepage two at most, 150-250vh each (mobile one, 120-150vh or none). Never pin product lists, specs or forms.
6. Each pinned scene has at most three beats, each stating a buyer-relevant fact, and a visible "Skip" link.
7. Never change scroll direction, trap the wheel or force snapping.
8. Continuity: the can leaving scene A enters scene B at the same position, scale and light. If it cannot, crossfade.
9. Reveal once, when 15-20% visible; do not replay on scroll up.
10. Animate only transform and opacity in the DOM.

**Idle motion:** avoid a bobbing can on a 5-second loop: that is 0.2 Hz, the frequency Apple's visionOS guidance flags. Prefer stillness, or a single settle of 3 seconds or less.

**Loading**
- HTML headline and poster paint first; no percentage counter or full-screen gate.
- Load 3D after first paint and near the viewport; crossfade poster to canvas over 300 ms only once the first frame has rendered.
- On failure or timeout (about 6 s), keep the poster silently and hide the drag hint.

**Reduced motion**

| Default | Replacement |
|---|---|
| Pinned, scrubbed scene | Unpinned sequence of 2-3 stills with the same copy |
| Slide or mask reveal | Visible at once, or 150 ms fade |
| Camera move, spin | 200 ms dissolve between angles |
| Smooth scroll, parallax | Native scroll, none |
| Auto-rotate | Off; buttons still work |
| Page transition | Instant or 150 ms crossfade |

Also provide an on-page "Pause motion" control.

### Gaps
- All tuned values need testing on a real mid-range Android, an iPhone and the Windows laptop.
- Exact GSAP scrub semantics came from a third party; confirm in official docs.

---

## 5. What makes a good product viewer?

### Takeaway
Poster first, horizontal drag with vertical page scroll preserved, tight limits, inertia, and visible buttons that do everything dragging does. Treat 360 viewing as a supplement: many shoppers never use it.

### Cited Findings
- `<model-viewer>` defaults: `touch-action: pan-y` (vertical swipes scroll the page); auto-rotate starts after 3000 ms at π/32 rad/s; `interpolation-decay` 50 ms; poster until loaded; lazy loading; orbit min/max limits; hotspots positioned by surface point; `alt` and translatable `a11y` strings; AR via WebXR, Scene Viewer and Quick Look, with USDZ generated on the fly if no `ios-src` — [model-viewer docs](https://raw.githubusercontent.com/google/model-viewer/master/packages/modelviewer.dev/data/docs.json) (DIRECT)
- drei `PresentationControls` offers snap, speed, zoom, polar/azimuth limits and damping (example value 0.25) — [drei docs](https://raw.githubusercontent.com/pmndrs/drei/master/docs/controls/presentation-controls.mdx) (DIRECT)
- WCAG 2.5.7 (AA) requires a simple pointer alternative to dragging; keyboard access is judged separately — [W3C](https://www.w3.org/WAI/WCAG22/Understanding/dragging.html) (SECONDARY)
- Keyboard users must be able to focus and manipulate the model; arrow keys are a useful shortcut; controls need roles and accessible names — [TetraLogical](https://tetralogical.com/blog/2023/01/20/inclusive-xr-accessible-3d-experiences/) (SECONDARY)
- Cloudinary's gallery shows rotate buttons by default at about 15° per press — [Cloudinary](https://cloudinary.com/documentation/accessible_media_interactive_controls) (SECONDARY)
- Baymard: visitors value rich visuals, yet most shoppers inspecting images never tried the 360 feature — [Baymard](https://baymard.com/product-page/benchmark/page-designs/video-and-360-views/) (SECONDARY; the extract did not tie the second point to one exact page)

### Inferences
**[Rec] MITIN viewer spec**
- **Drag:** horizontal = full rotation; vertical tilt limited to about ±12°, springing back to level. Start after about 8px of mainly horizontal movement.
- **Inertia:** project release velocity, decay over about 0.6-0.9 s, stop facing wherever it lands. Snap to the front only from the "Front" button.
- **Zoom:** 1x-2.5x by buttons, pinch or double-tap; never by plain mouse wheel, which must scroll the page. At maximum zoom, swap to a high-resolution flat label image so ingredients are legible.
- **Hotspots:** 3-4 at most (licensed artwork, flavour, nutrition panel, barcode/case pack). Each is a real button that moves the camera over 900 ms and opens HTML text. List the same facts below.
- **Auto-rotate:** one slow introductory turn of 90° or less, under 5 s, then stop. Any input cancels it at once and it does not resume. The library's default continuous spin (about 5.6°/s [Calc]) would need a pause control.
- **Keyboard:** left/right 15°, +/- zoom, Home = front, Esc leaves close-up; never trap Tab. Announce "Front", "Back", "Nutrition panel" politely on settle, not every degree.
- **Fallback ladder:** live 3D, then 24-36 frame turntable, then front/back/side stills. Choose by WebGL support, Save-Data and measured frame rate.
- **AR:** defer. Low value for a buyer; reconsider as "see this on your shelf" with a full case or display.
- **Build:** `<model-viewer>` for product pages (accessibility and AR included, little code); custom Three.js only for the homepage scene.

### Gaps
- No complete, user-tested accessible 3D viewer pattern was found; test with NVDA on Windows and VoiceOver on iOS.

---

## 6. How should many SKUs be presented?

### Takeaway
Show about 20 series rather than 80 cans, put the four designs inside each series card, and keep a dense, filterable buyer view one tap away.

### Cited Findings
- Baymard recommends combining variations into one list item, usually with swatches under the thumbnail — [Baymard](https://baymard.com/blog/combine-variations-one-list-item) (SECONDARY). Its stated failure rates conflict (12% vs 42%), so do not quote either.
- On mobile, hiding variants behind "+10" fails to show what exists; an expandable swatch row suits small sets — [Baymard mobile swatches](https://baymard.com/blog/mobile-interactive-color-swatches) (SECONDARY)
- NN/g also places variants under a single listing — [NN/g](https://www.nngroup.com/articles/products-with-multiple-variants/) (SECONDARY)
- La Revoltosa pairs an immersive flavour scroll with a grid mode — [Awwwards](https://www.awwwards.com/la-revoltosa-rebooting-a-70-year-old-spanish-soda-brand-for-the-scroll-generation.html) (SECONDARY)

### Inferences
**[Rec]**
- **Cans (about 20 x 4):** series card with one large can and four visible thumbnails, no "+N". Hover or tap swaps the can in 200 ms. A series page shows all four in a line-up; selecting one brings it forward while the others recede.
- **KitKat (13):** a flavour wall. All 13 visible on desktop; two columns on mobile. Colour tint follows the selected bag.
- **Ramen:** grouped by brand, then format and heat or flavour. Appetite photography or renders before 3D.
- **Two modes, same URL state:** "Explore" (visual) and "Buyer list" (table with SKU, UPC, unit size, case pack, availability, add to inquiry). Remember the choice.
- **Filters:** family, brand/license, flavour, format, new/seasonal. Real links and shareable URLs.
- **3D limits:** no live canvas per card. Use uniform Blender-rendered stills, with one shared live canvas for the selected product.
- **Memory [Calc]:** a 1024x2048 uncompressed label with mipmaps is about 11 MB, so 80 is about 895 MB. Load only the active series, KTX2-compressed.

### Gaps
- No verified best-in-class snack or drink collection page was examined. SKU counts come from the brief, not checked here.

---

## 7. Which wholesale sites have credible inquiry flows?

### Takeaway
Evidence for polished independent wholesale sites was thin. Category leaders win trust with clear process and paperwork; their flows suggest what to say, not how to look.

### Cited Findings
- **Wismettac Asian Foods** (SECONDARY): "Become a Customer" page with online credit application; resale certificate requested; accounts usually take a few days; eCatalog access follows approval — [Become a Customer](https://wismettacusa.com/customer-application/), [FAQ](https://wismettacusa.com/faq/)
- **KeHE** (SECONDARY): separate paths for retailers ("Become a KeHE Retailer Today") and brands — [KeHE](https://www.kehe.com/?p=75), [brands](https://www.kehe.com/brands/)
- **UNFI** (SECONDARY): distinct "Become a UNFI Supplier" path — [UNFI](https://unfi.com/suppliers)
- **Poppi** (SECONDARY; official status unconfirmed): a setup form asks for sales channel, such as Broadline, Club or Convenience — [Jotform](https://form.jotform.com/240464632656055)
- **Faire** listings make minimums explicit: Olipop $173, Poppi $100, Fishwife $150 — [Faire](https://www.faire.com/) (SECONDARY; read from several listings, some by resellers, and may have changed)
- Baymard's 2026 B2B research: pricing 26%, availability 23% and site experience 21% were primary reasons buyers left a supplier — [Baymard](https://baymard.com/research-articles/b2b-quantitative-ux-insights-2026) (SECONDARY)
- Older Velocify survey: a third of interested buyers never got a reply — [SlideShare](https://de.slideshare.net/Velocify/buyer-expectations) (SECONDARY, dated)

### Inferences
**[Rec] Flow:** persistent inquiry list ("Add to inquiry" on every SKU), then one short form, then a clear next step.
- Required: name, business, email, state, business type. Optional: phone, number of locations, volume, message. Selected SKUs are pre-filled.
- Show before the form: who MITIN sells to, minimum order, case packs, regions, reply time and required documents. **Every value needs MITIN's confirmation.** If pricing is private, say "Pricing sent with your quote".
- Confirmation page repeats the selected items and names the reply window. Email and phone stay visible as alternatives.
- Separate consumer path: "Looking for a store?"
- No scroll effects on the form; motion limited to error and success feedback.

### Gaps
- Form fields on the live Wismettac page, and any award-level importer or distributor site, were not verified. JFC and other importers were not found.

---

## 8. What should a browser pass capture?

### Takeaway
A real-browser pass is needed before any visual claim is made. Capture 1440x900 and 390x844, normal and reduced motion, plus a slow-scroll recording.

### Cited Findings
- URLs below come from the brief or the searches above; none has been confirmed live by me — see sections 1-7 for sources.

**Priority 1**
- https://www.apple.com/
- https://www.apple.com/airpods-pro/
- https://www.apple.com/iphone-duo/
- https://www.apple.com/apple-vision-pro/
- https://www.apple.com/iphone/ , https://www.apple.com/mac/ , https://www.apple.com/watch/ (find current product pages from these)
- https://www.awwwards.com/la-revoltosa-rebooting-a-70-year-old-spanish-soda-brand-for-the-scroll-generation.html (follow to live site)
- https://webflow.com/blog/behind-the-can-dialed (follow to live site)
- https://www.awwwards.com/sites/more-nutrition
- https://tarachandi.framer.website/project-immerse

**Priority 2**
- https://activetheory.net/ , https://bruno-simon.com/ , https://www.resn.co.nz/ , https://www.immersive-g.com/ , https://www.dogstudio.co/ , https://locomotive.ca/ , https://www.cuberto.com/ , https://obys.agency/ , https://www.buildinamsterdam.com/
- https://www.awwwards.com/sites/slosh-seltzer , https://www.awwwards.com/sites/igloo-inc
- https://tympanus.net/codrops/2026/10/15/noho-redesign/
- https://tympanus.net/codrops/2026/06/26/engineering-the-web-experience-behind-shopifys-spring-26-edition-everywhere/

**Priority 3**
- https://wismettacusa.com/customer-application/ , https://wismettacusa.com/our-products/ , https://www.kehe.com/ , https://unfi.com/suppliers

### Inferences
- For each Apple page record: computed `transition-timing-function` and duration values, `<canvas>`/`<video>` use, network media types and weights, `prefers-reduced-motion` rules, sticky elements, and what changes at 390px. This would close most gaps in section 1.

### Gaps
- Requires either a browser on the user's laptop or the user allowing these hosts in the cloud environment's network settings. I changed no settings.
