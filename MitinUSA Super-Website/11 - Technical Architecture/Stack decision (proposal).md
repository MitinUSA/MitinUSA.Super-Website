---
type: proposal
status: decided
updated: 2026-12-31
---

# Stack decision (proposal)

> **Update 2026-12-31.** The written design (`docs/superpowers/specs/2026-12-31-mitin-site-design.md` in the repository) narrows this proposal for direction B, Daylight Gallery. It keeps Next.js (static export), React, TypeScript, three and GSAP at the versions below. It **drops Lenis**: the design uses the browser's own scrolling. It **defers React Three Fiber and drei** until the first Blender model needs a full-turn viewer; the front-photo can viewer is plain three.js. GSAP is used only for the one scroll-locked scene. All of this still waits for the owner's approval of the written design.
>
> **Later on 2026-12-31 (D-016).** The owner chose to test Next.js and Astro side by side before choosing. The test brief is `spikes/tool-test/SPEC.md` in the project folder. Versions under test: Next.js 16.5.3 with React 19.3.1, and Astro 7.5.5, both with three 0.187.0. The result will be recorded here.
>
> **Result, 2026-12-31 (D-019): Astro 7.5.5.** Everything below this box about Next.js, React Three Fiber, drei and Lenis is now history.
>
> | Measure | Next.js 16.5.3 | Astro 7.5.5 |
> |---|---|---|
> | Opens as a private preview page | Refused as built: the viewer takes no file or folder whose name starts with `_`. Works only after three layers of unsupported changes | Yes, as built, with one documented option, a small middleware and one experimental build setting |
> | Room color carries between pages | Yes | Yes |
> | Products page, script (compressed) | 141 KB | 5.8 KB |
> | Products page, total | 700 KB | 233 KB |
> | Home page, total | 1.45 MB | 942 KB |
> | Picture preparation | None in a static export | Built in (AVIF and WebP) |
> | Packages installed | 35 (421 MB) | 199 (216 MB) |
> | Package audit | 0 findings | 2 high, 3 moderate, all in one build-time SVG tool chain |
>
> Not checked: Safari, Firefox, real phones, the owner's own viewer. The test code is in `spikes/tool-test/` on the working machine and is kept out of git.

Director's proposal — awaiting owner approval. Source: [[3D Pipeline and Tech Stack (research)]]. Nothing has been installed or built. "Compatible" means the packages' declared requirements agree, not that they were tested together.

## Pinned versions

| Part | Version | Job |
|---|---|---|
| Node.js | 24 LTS (24.24.0) | Runs the build tools |
| Next.js, static export | 16.5.3 | Builds the site as plain files any host can serve |
| React | 19.3.x pinned (19.3.1) | User interface |
| TypeScript | 6.0.x (6.0.3) | Safer code |
| three | 0.187.0 | 3D |
| React Three Fiber | 9 (9.8.2) | 3D inside React |
| drei | 10 (10.7.9) | 3D helpers |
| GSAP with ScrollTrigger | 3.15 (3.15.1) | Choreographed motion |
| Lenis | 1.3.32 | Smooth scrolling |
| CSS Modules | Built in | Styling |

All are free with no account or key. GSAP uses its own free "no charge" licence, which covers company websites.

## Why not simply the newest of everything

- **three 0.188.0:** the effects library (postprocessing 6.39.6) does not accept it, and it changed how materials look.
- **TypeScript 7:** the Next.js code-checking setup does not support it yet.
- **React 19.4 or later:** React Three Fiber 9 excludes it.

## Why Next.js rather than Astro

- One 3D canvas can stay alive while visitors move between pages, with animated page transitions.
- The build centers on React Three Fiber.
- Next.js is the owner's stated preference in the brief.

**Astro remains a valid alternative.** The research rates it better on page weight and image handling, and worth switching to if the site ends up mostly static with a few 3D moments.

## Consequences

- Static export has no server, so the inquiry form needs a separate free service: [[Hosting and forms (proposal)]].
- Next.js image optimization does not work in a static export; images are prepared during the build.
- Ship on WebGL2, not WebGPU.
- The cloud machine has Node 22.24.0, not 24. Check before the first build.

## Where the researchers differ

The technique researcher suggested Google's `<model-viewer>` for product pages. The 3D researcher advised against it, because it conflicts with three 0.187 and adds a second copy of the 3D library. The proposal uses React Three Fiber throughout; the accessibility features of `<model-viewer>` should still be matched. See [[Apple and Studio Technique Teardown (research)]].

## First step after approval

A small proof-of-concept build with exactly these versions, before any real page.
