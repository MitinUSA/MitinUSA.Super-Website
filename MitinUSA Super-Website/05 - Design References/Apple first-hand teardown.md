---
type: research
status: current
updated: 2026-12-30
---

# Apple first-hand teardown

Six live Apple pages, opened in a real browser at 1440 × 900 and 390 × 844. The purpose is to learn principles and starting numbers, **not** to copy Apple's look, layout, wording or assets.

**How to read the labels**

- **[M]** measured in the browser (computed styles, bounding boxes, network log, or the media file itself).
- **[S]** seen in a screenshot.
- **[I]** inferred. My reading or recommendation, not a fact about Apple.

A "vh" is one screen height. "Changed per step" means how many page elements had a different opacity, position, size or color after scrolling a quarter of a screen.

**Pages opened:** `/airpods-pro/` (AirPods Pro 3), `/iphone/` (family page), `/iphone-18-pro/` (current flagship, linked from it), `/watch/` (family page; `/apple-watch/` redirects there), `/apple-watch-series-12/`, `/macbook-air/`.

Screenshots: `apple-screenshots/`, named `page_size_position`. Full-page desktop images are stored at half size.

---

## (a) Ten principles that transfer

### 1. Two page types: a quiet index and a rich story

- The two **family pages** have no video, no 3D and no pinned scenes. `/iphone/` weighs 2.5 MB and `/watch/` 3.7 MB on desktop. [M]
- The four **product pages** weigh roughly 7 to 43 MB on desktop, with video on all four and 3D on one. [M]
- **For MITIN:** the catalog and series lists should be the family page: fast, still, well photographed. Save cinematic treatment for the homepage and a few hero series. [I]

### 2. At most two pinned scenes per page, and sometimes none

- Pinned scenes: AirPods 1, iPhone 18 Pro 1, Watch Series 12 2, MacBook Air **0**. [M]
- Track height is 2.0 to 2.5 vh, so the screen is actually held for only about 1.0 to 1.5 vh. Phones use the same track lengths. [M]
- **For MITIN:** a page can feel premium without any pinning. If we pin, keep the track at 250 vh or less. [I]

### 3. Very little moves at once

- Median elements changed per scroll step: 0 to 2 on desktop, 0 to 4 on phones. Busy moments (90th percentile) reach 3 to 11. [M]
- Never more than one video was playing in view at any sampled stop. [M]
- Large spikes are one component acting as a group, such as a card row arriving or the closer-look controls assembling. [M]
- **For MITIN:** the draft rule "one thing moves at a time" is right. Count a staggered row as one thing. [I]

### 4. One reveal, used everywhere, played once

- On the three newest-style product pages and `/iphone/`, headings, text and cards all rise **30 px** while fading in. [M]
- Timed on AirPods and iPhone 18 Pro: the fade takes about **800 ms**, the movement about **600 ms**, both with a symmetric ease-in-out shape. It starts when the element reaches the bottom of the screen. [M]
- After scrolling back so the heading was off-screen again, it stayed visible. It does not replay. [M]
- MacBook Air mostly skips reveals; its median change per step is 0. [M]

### 5. Highlights first, then "closer look", then depth

- All four product pages follow hero → highlights → detail. AirPods and Watch use "Take a closer look"; iPhone puts the same viewer under "Design"; MacBook Air has a design chapter instead. [M]
- The page then runs through feature chapters → upgrade or buying help → comparison → environment and values → index. [M]
- **For MITIN:** hero → highlights → pack viewer → flavors and case facts → related series → inquiry. A buyer can stop after the second section. [I]

### 6. The product name and one action never leave

- A slim local bar sticks to the top of every product page: 52 px on desktop and 48 px on phones. iPhone 18 Pro uses a newer floating version inside a 72 px strip. [M]
- It holds the product name, a few links and one blue Buy button. [S]
- Buy sits inside the first screen on every phone page and on three of four desktop pages. On MacBook Air it starts at 882 px of 900, so it is cut off. [M]
- In the chapters between hero and comparison, calls to action are mostly quiet text links. [S]
- **For MITIN:** series name + "Specs" + "Add to inquiry", always visible. [I]

### 7. One accent for action; other colors carry meaning

- Every filled action button measured is the same blue, `rgb(0,113,227)`. Text links are a darker blue on light and a lighter blue on dark. [M]
- The rest is near-black, two or three greys, white and off-white. [M]
- Extra colors appear only as signals: green for battery, a trio on environment cards, or a gradient headline on MacBook Air. [S]
- **For MITIN:** our packaging is already loud, so the interface should be quieter than Apple's. One MITIN action color, neutrals, and a per-series tint on backgrounds only. [I]
  - **Overruled in part on 2026-12-31 (D-020).** The owner found the pale walls built from this line "a bit bland and less colorful". What still holds: one action color and quiet controls. What no longer holds: "a tint on backgrounds only". Walls are now full, vivid colors chosen so the product stands out against them. See `design/concepts/round-3/BRIEF.md`.

### 8. Moving pictures are short, silent clips with a still behind them

- Clips run about 2 to 10 seconds, muted, inline, with no browser controls. Most do not loop. [M]
- `autoplay` is never set and `preload` is `none` on nearly all of them. Scripts start them on arrival. [M]
- Start-frame and end-frame stills exist for the main clips, so there is something to see before, after and instead of the video. [M]

### 9. Phones get their own art, not a scaled desktop

- Images and videos have separate small, medium and large files (switching at 734 px and 1068 px). [M]
- AirPods' hero is 1800 × 1050 (6.05 MB) on desktop and a portrait-friendly 734 × 800 (2.86 MB) on phones. [M]
- iPhone's hero is recomposed: horizontal lettering on desktop, stacked vertically on the phone. [S]
- Highlight cards change from 1260 × 680 landscape to 321 × 480 portrait. [M]
- Section order and text volume stay practically identical. [M]

### 10. Reduced motion is a designed version

- Pinned tracks disappear, reveals are off (median and 90th percentile changes drop to 0 on desktop), the auto-advancing gallery does not run, and videos wait behind a play button. [M]
- iPhone 18 Pro does not load its 3D at all: 96 3D-related requests become 0. Logged weight falls from 29.6 MB to 8.3 MB. [M]
- Heavier scenes become stacked stills with the same copy. AirPods' audio section becomes *taller* on desktop (2854 → 3238 px) for this reason. [M] / [I] for the reason.
- **For MITIN:** build this version first. It doubles as the fallback for slow devices. [I]

---

## (b) Starting numbers for our design system

"Suggested" values are recommendations **[I]** to tune in a prototype. Apple values are **[M]** unless noted. We should use our own typefaces, so letter spacing must be re-tuned by eye.

### Type scale

| Role | Suggested desktop / phone | Apple desktop / phone |
|---|---|---|
| Chapter headline | 80 / 44 px, line height 1.05 | 80-96 / 40-48 px, weight 600, line height 1.04-1.05 (phone 1.08-1.10) |
| Hero headline | 64-80 / 36-40 px | 64-80 / 32-40 px |
| Section headline | 48 / 32 px, line height 1.1 | 48-56 / 28-32 px, line height 1.07-1.14 |
| Card headline | 28 / 21 px | 28 / 21 px, line height 1.14-1.19 |
| Lead text | 21 / 19 px, line height 1.4 | 21 / 19 px, weight 600, line height 29 / 23-27 px |
| Body and captions | 17 / 16 px, line height 1.45 | 17 / 14-17 px, line height 21-25 px |
| Fine print | 13 / 13 px | 12 / 12 px, line height 16 px |
| Letter spacing | Tighten above 48 px; none at body | -1.44 px at 96, -1.2 at 80, -0.28 at 56, +0.2 at 28, -0.37 at 17 |

Two weights do almost all the work: 600 and 400. Phone body text at 14 px is **not** worth copying; stay at 16 px. [I]

### Text width

| Item | Suggested | Apple |
|---|---|---|
| Lead paragraph | 60-70 characters, max 720 px | 67-86 characters in 817-840 px |
| Card text | 35-50 characters | About 28-53 characters |
| Phone | Natural, 24 px margins | About 23-44 characters |

### Space and shape

| Item | Suggested desktop / phone | Apple desktop / phone |
|---|---|---|
| Section padding, top and bottom | 144 / 96 px | 160 / 96 (AirPods), 144 / 112 (iPhone, Watch), 110-160 / 72-96 (MacBook Air) |
| Content width at 1440 / 390 | 1260 / 342 px | 1260 (MacBook chapters 980) / 341 px |
| Page margin | 90 / 24 px | 90 / 24 px |
| Card gap | 20 / 16 px | 20 / 20 px |
| Card radius | 24 / 20 px | 28 px at both; 15 px on one small phone tile |
| Button | 48 px tall at both, pill | 44 desktop, **36 phone**, pill |
| Icon button | 44 px | 36 px; main gallery control 56 px |
| Local bar | 56 / 52 px | 52 / 48 px |
| Spacing scale | 4, 8, 12, 16, 20, 24, 32, 48, 64, 96, 144 | Gaps seen: 6, 12, 16, 18, 20, 24, 34, 48, 80 |

### Motion

| Item | Suggested | Apple |
|---|---|---|
| Reveal | 24 px, 600 ms, once | 30 px, about 600 ms move + 800 ms fade, once |
| Reveal curve | Prototype ours against `cubic-bezier(0.45,0,0.55,1)` | Symmetric ease-in-out; that curve is my closest match **[I]** |
| General interface curve | `cubic-bezier(0.4,0,0.6,1)` | The most common custom curve in all four product stylesheets |
| Hover, press, small fades | 100-200 ms | 100-200 ms |
| Menu and bar changes | 240 ms | 230-240 ms |
| Tab indicator | 300 ms | 320 ms |
| Closer-look panel | 400 ms move, 400 ms fade | Desktop 400 ms move, 600 ms fade after 250 ms. Phone 420 + 420 ms after 200 ms |
| Gallery slide | 700-800 ms | About 1000-1080 ms, symmetric |
| Gallery dwell | Do not auto-advance by default | 6150 ms, with a pause button |
| Slow image settle | 1000 ms, rare | 1100-1500 ms, rare |

### Pinned and scrubbed scenes

| Item | Suggested | Apple |
|---|---|---|
| Pinned scenes per page | 1; never on catalog or forms | 0, 1, 1, 2 |
| Track length | 200-220 vh | 2.0, 2.2, 2.5, 2.5 vh |
| Clip length for scrubbing | 3-5 s | 2.0-5.0 s |
| Scroll mapping | Direct, linear, no smoothing | Clip reached its new position within the 150 ms check and did not drift |
| Distance per second of clip | About 330-400 px | About 330 px (AirPods, desktop), 400 px (iPhone, desktop) |

### Media weight

| Item | Suggested desktop / phone | Apple desktop / phone |
|---|---|---|
| Hero clip | 1.5 / 0.6 MB, up to 5 s | 0.86-6.05 / 0.51-2.86 MB |
| Scrubbed clip | 2.5 / 1 MB | 1.70-7.95 / 0.31-3.73 MB |
| Small card clip | 0.5 / 0.25 MB | Mostly 0.3-2.2 / 0.1-1.4 MB; one outlier 11.2 / 4.2 MB |
| Typical image | 40 / 20 KB, AVIF | Median 12 KB (AVIF, Watch 12); 26-35 KB (mostly JPEG and PNG) |
| Before scrolling | 2.0 / 1.2 MB | Product pages 2.4-8.3 / 2.2-4.7 MB logged |
| Whole catalog page | 2.5 / 1.5 MB | Family pages 2.5-3.7 / 2.0-3.4 MB |
| Whole story page | 8 / 4 MB | See section (c) |

---

## (c) Findings per page

### Weight and motion at a glance [M]

"Logged" is what the browser recorded while scrolling through once. It under-counts streamed video, so the second figure adds the **full size** of every video file requested. The truth for a normal visit lies between them.

| Page | Size | Logged → with full videos | Requests | Height without footnotes | Changed per step, median / 90th |
|---|---|---|---|---|---|
| AirPods Pro 3 | Desktop | 25.0 → 42.6 MB | 160 | 29.7 vh | 1 / 8 |
| | Phone | 11.0 → 18.6 MB | 160 | 25.8 vh | 2 / 8 |
| iPhone 18 Pro | Desktop | 29.6 → 33.9 MB | 302 | 32.2 vh | 2 / 8 |
| | Phone | 13.6 → 15.4 MB | 291 | 29.7 vh | 3 / 11 |
| Watch Series 12 | Desktop | 7.2 → 7.7 MB | 171 | 29.4 vh | 2 / 8 |
| | Phone | 4.3 → 4.6 MB | 172 | 27.3 vh | 3 / 10 |
| MacBook Air | Desktop | 10.7 → 14.6 MB | 185 | 31.7 vh | 0 / 3 |
| | Phone | 5.5 → 7.2 MB | 182 | 31.3 vh | 0 / 3 |
| iPhone family | Desktop | 2.5 MB, no video | 78 | 7.6 vh | 2 / 8 |
| | Phone | 2.0 MB, no video | 75 | 7.4 vh | 4 / 11 |
| Watch family | Desktop | 3.7 MB, no video | 130 | 6.4 vh | 0 / 3 |
| | Phone | 3.4 MB, no video | 129 | 6.5 vh | 0 / 3 |

Logged weight with reduced motion, desktop: AirPods 13.7, iPhone 18 Pro 8.3, Watch 4.3, MacBook Air 7.7 MB. [M]

Loaded before any scrolling, desktop: AirPods 8.3 MB (6.05 of it the hero clip), iPhone 18 Pro 5.0, Watch 2.4, MacBook Air 5.6, iPhone family 1.9, Watch family 3.3 MB. Almost everything else is fetched as you scroll. [M]

### AirPods Pro 3

- **Order:** hero, highlights, closer look, noise control, audio, personalized listening, fitness, hearing health, experience, battery, why buy here, keep exploring (comparison), environment, values, index. [M]
- **Look:** off-white `rgb(245,245,247)` and white bands, near-black headlines, very large product cut-outs, and one dark image chapter. [S]
- **Pinned scene:** audio performance, 2.5 vh. A 4.9 s clip follows the scroll. It starts while the section is still entering and finishes a little over halfway through the pin; more copy appears near the end. [M]
- **How it is built:** an ordinary `<video>`, not a frame sequence on a canvas. The file is VP9 WebM, 1274 × 1110, 30 frames a second, 147 frames, **49 of them keyframes (one in three)**, 2.38 MB. That is what lets it seek smoothly. [M] for the file, [I] for the reason.
- **Hero:** a 7.5 s silent H.264 loop with a visible pause button at top right. [M] [S]
- **Closer look:** six pill buttons, 56 px tall. Each opens a short text panel and swaps the picture; previous, next and close buttons appear. [S]
- **Highlights:** six wide cards, auto-advancing, with progress dots and a 56 px pause button. [M] [S]

### iPhone 18 Pro

- **Order:** hero, highlights, "ultimate upgrade" summary, design viewer, camera, video, battery, performance, upgrade comparison, shared features (four sections), accessories, why buy here, comparison, environment, values, index. [M]
- **Look:** black and very dark grey until the buying sections, then off-white. [S]
- **Pinned scene:** the camera opening, 2.2 vh. The clip runs from just before the pin to its end. VP9 WebM, 1440 × 1080, 60 frames a second, 299 frames, 100 keyframes, 7.95 MB (phone 734 × 804, 3.73 MB). The headline fades out early in the scene. [M]
- **Live 3D:** the design viewer uses one WebGL canvas (1440 × 760) with compressed textures: about 7.35 MB on desktop and 3.7 MB on the phone, fetched only after scrolling began. [M]
- **3D is only for the viewer.** The other scenes I measured are video or stills. [M]
- **Newer navigation:** a floating bar with "Explore" and "Buy". Explore opens a panel with the sibling models, the current model and price, chapter links and Tech Specs. [S]
- **Alternate sections** for people switching from Android exist in the page but were hidden for my visit. [M]

### Apple Watch Series 12

- **Order:** hero, highlights, closer look, health tracking, heart rate, readiness, workouts, insights, health app, Siri, privacy, on the go, upgrade, why buy here, comparison, environment, values, index. [M]
- **Pinned scenes:** workouts (2.5 vh) and Siri (2.0 vh). The Siri one uses a small 630 × 630 clip, 1.70 MB. [M]
- **The best efficiency model:** images are AVIF, 87 of them for 2.2 MB in total. It reaches a similar length and richness to AirPods at under a third of the logged weight. [M]
- **Tone shift:** dark for health chapters, white for Siri and everyday use. [S]

### MacBook Air

- **Order:** hero, highlights, design, performance, AI, macOS, continuity, new to Mac, display, camera and audio, ports, security, upgrade, which laptop, offers, environment, values. [M]
- **No pinned scenes, almost no reveals.** Movement is limited to a short hero clip, a few card clips and callout pins (about 500 ms fades and 1500 ms moves). [M]
- It still looks premium. The craft is in photography, spacing and type. [S] / [I]
- Navy gradient headlines tie the text to the product color. [S]

### iPhone and Watch family pages

- **Order:** page name, a row of small product thumbnails, featured cards (iPhone only), "Explore the lineup", why buy here, essentials, a (RED) promotion, works-together accordion, index. [M]
- **Product tile:** image, color dots, name, one-line promise, price, a blue "Learn more" and a quiet "Buy" link. 372 px wide on desktop, 260 px on the phone, in a sideways row. [M] [S]
- This is the closest Apple equivalent to a MITIN series list. It handles only three to six products, so it is **not** a model for browsing 100 SKUs. [I]
- More than half of `/iphone/` on desktop, and about four fifths on the phone, is legal text. [M]

### Shared accessibility observations

- **Focus:** a visible 2 px solid blue ring on everything reached in the first 30 Tab stops of each page (most of those stops are in the global menu, so deeper sections are less tested). Usually offset 1-3 px outward; inset in the global bar. [M]
- **Pause controls:** present on looping and auto-advancing media I saw, 36 px on clips and 56 px on galleries. The iPhone hero plays once for 5 s and showed no button. [M] [S]
- **Alt text:** literal description of what is visible ("rear exterior… burgundy…"). Decorative images use empty alt. Nearly every image has the attribute; MacBook Air had 8 without. Main animated clips often carry a text label too. [M]
- **Headings:** one H1, the product name, which is set *smaller* than the slogan. Chapter labels are H2 and big slogans often H3 or plain text. Order is mostly sound. About 33 menu H2s sit before the H1 in the code. [M]
- **Weak spots, do not copy:** phone buttons 36 px tall, arrows 36 px, local-bar Buy 24-28 px tall on desktop, gallery dots 8 px, dense footnote links. I measured visible boxes, not any enlarged invisible tap area. [M]
- **Contrast (calculated from measured colors):** main grey on off-white 4.66:1, white on the action blue 4.70:1, both passing. The lighter grey on white is 3.62:1, too weak for normal-size text. [M]

---

## (d) Desktop versus phone

| Topic | Desktop | Phone |
|---|---|---|
| Global menu | 44 px bar with text links | 48 px bar with three icons; full-screen list, 28 px text, 53 px rows [M] |
| Local bar | Name, links, Buy | Name, a chevron that drops the links down over a blurred page, Buy [S] |
| Hero price and Buy | Small pill at lower right | Full-width strip under the picture [S] |
| Hero art | Wide | Recomposed for portrait [S] |
| Chapter headline | 80-96 px | 40-48 px, about half [M] |
| Section padding | 144-160 px | 96-112 px, about two thirds [M] |
| Card rows | About three visible | One and a slice of the next, still swiped sideways [S] |
| Closer look | Pills in a column beside the product | Pills in a sideways row over the product; text opens as a bottom card with side arrows [S] |
| Comparison | Two columns | Still two columns, about 161 px each [M] |
| Footer | Five columns | Accordion list [S] |
| Pinned scenes | Kept | Kept, same length [M] |
| 3D viewer | Yes | Yes, about half the data [M] |
| Logged weight, product pages | 7-30 MB | 4-14 MB, about 44-60% of desktop [M] |

**Dropped or reordered:** nothing at section level. All six pages had the same sections, in the same order, on both sizes. [M] The phone version changes crops, sizes and control layout, not the content.

---

## (e) What the earlier second-hand notes got right and wrong

Compared with [[Apple and Studio Technique Teardown (research)]].

**Right**

- Highlights → closer look → deep sections. Confirmed on AirPods and Watch; varied slightly elsewhere. [M]
- "Keep exploring" near the end, before environment and values. [M]
- Portrait art for phones. [S]
- Reduced motion should replace pinned scenes with stills and the same copy. Apple does this. [M]
- Restraint, short motion, no bounce as the norm. One springy curve was logged on the phone 3D viewer. [M]
- Refusing to call `cubic-bezier(0.2,0.8,0.2,1)` "Apple's curve". It did not appear among the common curves I tallied. The common custom one is `cubic-bezier(0.4,0,0.6,1)`. [M]
- Scrubbed video needs frequent keyframes. Apple's have one in three. [M]

**Wrong or out of date**

- **Canvas image sequences are not what these pages use.** No 2D canvas drawing happened on any of the six pages. Scroll scenes use one scrubbed video file. The "60-150 WebP frames" advice describes an older technique. [M]
- **"Long pinned film per product" overstates it.** Pins are 2.0-2.5 vh and one page has none. [M]
- **Real-time 3D is not avoided.** The iPhone viewer is live WebGL on desktop and phone. [M]
- **Auto-advancing galleries.** Apple's accessibility criteria list them as a reduced-motion trigger, yet its product pages use them, with a pause button and no auto-advance under reduced motion. [M]

**Changes to consider in [[Motion language (draft)]]** [I]

- Card and text reveal is 400 ms with a fast-start curve. Apple's is slower and softer. Test 600 ms with a gentler curve on the homepage; keep 400 ms or less in the catalog.
- "At most two pinned scenes" is confirmed as an upper limit. One is safer.
- Prefer a scrubbed, keyframe-dense video over a frame sequence for any pre-rendered scene, then test on a real iPhone.

**Still unconfirmed:** the "View in your space" wording did not appear in what I captured, though the pages contain augmented-reality links. iPhone Duo and Vision Pro were not opened.

---

## (f) Limits of this evidence

- **Blocked host:** only `securemetrics.apple.com` (Apple's analytics) was refused. All page media, fonts and scripts came from `www.apple.com` and loaded. Some `www.apple.com` requests show as aborted; I read these as the page cancelling and re-requesting video. [M] / [I]
- **Software rendering.** The browser had no graphics hardware. Smoothness, frame rate and battery cost were **not** measured. Reveal and slide times were read frame by frame at reduced frame rate; treat them as accurate to roughly ±50 ms.
- **Not Safari, not a real phone.** This was Chromium with an iPhone identity and touch. Real iPhones may receive different video formats or behavior. Pixel density was 1, so sharp-screen visitors download larger images than reported here.
- **Scripted scrolling**, once through, at a steady pace. Media behind buttons was mostly not opened, so its weight is excluded.
- **Video bytes were under-logged**, hence the two weight figures in section (c).
- **"Changed per step"** counts elements, not visual impact, and cannot see movement inside a video or 3D canvas.
- **Not observed:** the desktop global menu when opened (two attempts failed), page behavior with sound, screen-reader output, invisible tap-area padding, forced-contrast mode, tablet sizes, slow connections.
- **Not verified:** a few stylesheet rules mention scroll-driven CSS animation, but I did not see one running.
- **One visit, one region** (US English), 30-31 December 2026. Apple changes these pages often.
- About 30 page loads in total. Five video files were briefly downloaded outside the project to count frames, then deleted. No Apple asset was saved here apart from screenshots.
