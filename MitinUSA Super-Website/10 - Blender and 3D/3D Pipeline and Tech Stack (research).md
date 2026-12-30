---
type: research
phase: 2
date: 2026-12-30
updated: 2026-12-30
status: source copy, do not edit
evidence: see note
source_file: 3d_pipeline_and_tech_stack.md
---

# 3D pipeline and technology stack (checked 30 December 2026)

**How to read the evidence.** Package versions, dates, licences and peer ranges come straight from the npm, PyPI and Node registries. GitHub docs and source were read directly. `[excerpt]` marks a source seen only through a search-result excerpt, because this session's network blocks direct reading of gsap.com, blender.org and most other non-GitHub sites; re-check those in a browser before relying on them legally or commercially. Nothing was installed, built or benchmarked, so compatibility here means "declared ranges agree", not "tested together".

## 1. Web stack: latest stable versions and compatibility

### Takeaway
Do not install "latest" for everything. Pin **three 0.187.0** (not 0.188.0) and **TypeScript 6.0.3** (not 7.1.2); every other recommended package can be its current stable release.

### Cited Findings

**Recommended pins**

| Package | Pin | Released | Latest stable | Licence | Declared constraint that matters | Source |
|---|---|---|---|---|---|---|
| Node.js | 24.24.0 LTS | 2026-12-07 | 26.15.1 LTS | - | 24 is in maintenance LTS to 2028-04-30; 26 is active LTS to 2029-04-30 | [releases](https://nodejs.org/dist/index.json), [schedule](https://raw.githubusercontent.com/nodejs/Release/main/schedule.json) |
| next | 16.5.3 | 2026-12-17 | same | MIT | Node >=20.9; React ^18.2 or ^19 | [npm](https://registry.npmjs.org/next/latest) |
| react / react-dom | 19.3.1 | 2026-10-14 | same | MIT | both must match | [npm](https://registry.npmjs.org/react-dom/latest) |
| typescript | **6.0.3** | 2026-04-16 | 7.1.2 | Apache-2.0 | see conflict 2 | [npm](https://registry.npmjs.org/typescript) |
| three | **0.187.0** | 2026-10-30 | 0.188.0 (2026-12-21) | MIT | see conflict 1 | [npm](https://registry.npmjs.org/three) |
| @types/three | 0.187.0 | 2026-10-30 | 0.188.0 | MIT | match three | [npm](https://registry.npmjs.org/@types/three) |
| @react-three/fiber | 9.8.2 | 2026-10-14 | same | MIT | React >=19 <19.4; three >=0.156 | [npm](https://registry.npmjs.org/@react-three/fiber/latest) |
| @react-three/drei | 10.7.9 | 2026-09-25 | same | MIT | React ^19; fiber ^9; three >=0.159 | [npm](https://registry.npmjs.org/@react-three/drei/latest) |
| @react-three/postprocessing | 3.2.4 | 2026-12-29 | same | MIT | fiber >=9.7; postprocessing ^6.36 | [npm](https://registry.npmjs.org/@react-three/postprocessing/latest) |
| postprocessing | 6.39.6 | 2026-11-01 | same | Zlib | **three >=0.168 <0.188** | [npm](https://registry.npmjs.org/postprocessing/latest) |
| gsap (all plugins) | 3.15.1 | 2026-11-04 | same | GSAP "no charge" | none | [npm](https://registry.npmjs.org/gsap/latest) |
| @gsap/react | 2.1.2 | 2025-01-15 | same | GSAP "no charge" | gsap ^3.12.5; React >=17 | [npm](https://registry.npmjs.org/@gsap/react/latest) |
| lenis | 1.3.32 | 2026-12-18 | same | MIT | React >=17 | [npm](https://registry.npmjs.org/lenis/latest) |
| tailwindcss (optional) | 4.3.5 | 2026-11-06 | same | MIT | none | [npm](https://registry.npmjs.org/tailwindcss/latest) |
| sharp | 0.35.6 | 2026-11-28 | same | Apache-2.0 | Node >=20.9 | [npm](https://registry.npmjs.org/sharp/latest) |
| @gltf-transform/cli | 4.5.1 | 2026-09-28 | same | MIT | Node >=20 | [npm](https://registry.npmjs.org/@gltf-transform/cli/latest) |
| gltfpack / meshoptimizer | 1.3.0 | 2026-09-25 | same | MIT | Node >=18 | [npm](https://registry.npmjs.org/gltfpack/latest) |

Alternatives, not in the default stack: motion 15.0.4 (published 2026-12-30, the day of this check; React ^18 or ^19) — [npm](https://registry.npmjs.org/motion/latest); astro 7.5.5 (2026-12-29; Node >=22.23.4) — [npm](https://registry.npmjs.org/astro/latest); @astrojs/react 7.1.11 — [npm](https://registry.npmjs.org/@astrojs/react/latest); @google/model-viewer 4.4.0 — [npm](https://registry.npmjs.org/@google/model-viewer/latest).

**Conflicts found**
1. **three 0.188.0 vs postprocessing 6.39.6.** The peer range excludes 0.188 — [npm](https://registry.npmjs.org/postprocessing/latest). r188 also changed how materials look (ambient occlusion, ambient-light specular, environment irradiance) and removed several addons — [three.js migration guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide).
2. **TypeScript 7 vs linting.** `eslint-config-next` 16.5.3 declares TypeScript >=4.8.4 <6.1.0 — [npm](https://registry.npmjs.org/eslint-config-next/latest). Next's docs say installing TypeScript 7 directly makes ESLint configuration loading fail, and give a side-by-side alias workaround — [Next.js ESLint docs](https://github.com/vercel/next.js/blob/canary/docs/01-app/03-api-reference/05-config/03-eslint.mdx). `next build` itself supports TypeScript 7 — [Next.js TypeScript docs](https://github.com/vercel/next.js/blob/canary/docs/01-app/03-api-reference/05-config/02-typescript.mdx).
3. **model-viewer vs three.** model-viewer 4.4.0 wants three ^0.183.0, which excludes 0.187 — [npm](https://registry.npmjs.org/@google/model-viewer/latest).
4. **React upper bound.** Fiber 9.8.2 excludes React 19.4 and later, so pin React rather than using a caret range — [npm](https://registry.npmjs.org/@react-three/fiber/latest).

**React Three Fiber majors.** Version 9 pairs with React 19. Version 10 exists only as alpha, beta and canary tags; drei 11 only as alpha — [fiber tags](https://registry.npmjs.org/@react-three/fiber), [drei tags](https://registry.npmjs.org/@react-three/drei).

**Next.js static export**
- `output: 'export'` emits an HTML file per route and can be hosted on any static server — [Next.js static export docs](https://github.com/vercel/next.js/blob/canary/docs/01-app/02-guides/static-exports.mdx).
- Not supported: default image optimization, redirects, rewrites, headers, cookies, Proxy, ISR, Server Actions, intercepting routes, Draft Mode, dynamic routes without `generateStaticParams()`, and Cache Components — [same](https://github.com/vercel/next.js/blob/canary/docs/01-app/02-guides/static-exports.mdx).
- View transitions work in the App Router with no configuration through React 19.3's `<ViewTransition>` — [Next.js guide](https://github.com/vercel/next.js/blob/canary/docs/01-app/02-guides/view-transitions.mdx).

**GSAP licence**
- The README shipped in 3.15.1 says the whole toolset, including SplitText and all former Club plugins, is free "even for commercial use" — [GSAP repo](https://github.com/greensock/GSAP). ScrollTrigger, ScrollSmoother and SplitText files are all in the npm package — [npm](https://registry.npmjs.org/gsap/latest).
- Licence text (effective 30 April 2025): permitted on "any website, web application, or digital interface by any person or entity". Prohibited: use in no-code tools for building visual animations that compete with Webflow; reverse engineering to build competing products; removing proprietary notices — [ScanCode LicenseDB copy](https://github.com/aboutcode-org/scancode-licensedb/blob/main/docs/gsap-standard-no-charge-2025.LICENSE).
- Webflow may amend it, but commits that changes will not materially degrade use, and earlier versions stay usable under earlier terms — [same](https://github.com/aboutcode-org/scancode-licensedb/blob/main/docs/gsap-standard-no-charge-2025.LICENSE).
- It is not an OSI open-source licence; LicenseDB classes it "Proprietary Free" — [same](https://github.com/aboutcode-org/scancode-licensedb/blob/main/docs/gsap-standard-no-charge-2025.LICENSE).
- Older GreenSock guidance about paid licences where end users are charged still appears in search results — [greensock.com licensing](https://greensock.com/licensing) `[excerpt]`. The 2025 text contains no such clause.

**Lenis**
- Runs on native scroll, documents ScrollTrigger sync, and by default honours `prefers-reduced-motion` — [Lenis README](https://github.com/darkroomengineering/lenis).
- Limits: no CSS scroll-snap, 60 fps cap on Safari and 30 fps in low power mode, stops over iframes — [same](https://github.com/darkroomengineering/lenis#limitations).

**Measured library sizes** (gzip of the published minified files): gsap 28.4 KB, ScrollTrigger 18.0 KB, ScrollSmoother 5.5 KB, SplitText 3.7 KB, lenis 7.0 KB — own measurement of [gsap 3.15.1](https://registry.npmjs.org/gsap/latest) and [lenis 1.3.32](https://registry.npmjs.org/lenis/latest).

### Inferences
- GSAP is safe for a company catalog site: that is squarely a Permitted Use, and MITIN is not building an animation tool.
- Use GSAP + ScrollTrigger for scroll choreography. Use Lenis *or* ScrollSmoother, never both; Lenis is the better default because it keeps native scroll. Adding Motion as well would duplicate GSAP.
- Styling: plain CSS/CSS Modules with custom-property design tokens suits a bespoke art direction. Tailwind 4 is an equally free, workable choice; this is preference, not a compatibility issue.
- Next's default image optimizer is unavailable in a static export, so generate AVIF/WebP sizes in a sharp build script.
- Move to three 0.188+ only after postprocessing widens its range, then re-check product colors.

### Gaps
- No install or build was run, so runtime compatibility of the pinned set still needs a proof-of-concept build.
- drei 10.7.9 predates three r187; its open-ended peer range does not prove it was tested there.
- gsap.com could not be opened; confirm the live licence matches the 2025 copy.

## 2. Astro versus Next.js

### Takeaway
Astro is a serious alternative and the better fit on payload and built-in image handling. Next.js static export remains a sound choice if the owner's preference holds and most of the experience is React/R3F.

### Cited Findings

| Criterion | Next.js 16.5.3 static export | Astro 7.5.5 |
|---|---|---|
| JavaScript | React client runtime on pages; react-dom client production file is about 112 KB gzip before bundler minification (own measurement of [react-dom](https://registry.npmjs.org/react-dom/latest)) | Components render to HTML/CSS with client JS stripped by default; islands hydrate individually — [Astro islands](https://github.com/withastro/docs/blob/main/src/content/docs/en/concepts/islands.mdx) |
| R3F | Native React tree | Works through `@astrojs/react`, which accepts React 19 — [npm](https://registry.npmjs.org/@astrojs/react/latest). Islands run in isolation but can share state — [docs](https://github.com/withastro/docs/blob/main/src/content/docs/en/concepts/islands.mdx) |
| Page transitions | React `<ViewTransition>` — [docs](https://github.com/vercel/next.js/blob/canary/docs/01-app/02-guides/view-transitions.mdx) | Native cross-document transitions or `<ClientRouter />`, with persistent elements, fallbacks and automatic reduced-motion support; scripts or state may need re-initialising after navigation — [docs](https://github.com/withastro/docs/blob/main/src/content/docs/en/guides/view-transitions.mdx) |
| Images | Default optimizer unsupported in export — [docs](https://github.com/vercel/next.js/blob/canary/docs/01-app/02-guides/static-exports.mdx) | Built-in `<Image />` and `<Picture />` process local images — [docs](https://github.com/withastro/docs/blob/main/src/content/docs/en/guides/images.mdx) |
| Hosting | Any static host | Any static host |
| Governance | MIT, Vercel | MIT; team joined Cloudflare in January 2026, project stated to remain open source — [Astro](https://astro.build/blog/joining-cloudflare/) `[excerpt]` |

### Inferences
- On pages with a 3D canvas, three.js plus React dominates either way, so Astro's payload advantage shrinks there. It is largest on About, Contact and plain catalog pages.
- Recommendation: **Next.js static export**, because the owner suggested it and the site's signature parts are React/R3F. Switch to Astro if the information architecture ends up mostly static with only a few 3D islands. This is a judgement, not a benchmark result.

### Gaps
- No like-for-like bundle comparison was found or built.
- The licence and commercial-use terms of specific free hosts were not checked here. Check them before choosing a host, including Vercel's free tier.

## 3. WebGPU or WebGL2

### Takeaway
Ship on `WebGLRenderer` (WebGL2) now. WebGPU reaches much of the audience, but this project's effects library and the stable React layer are built around WebGL.

### Cited Findings
- web.dev lists WebGPU in Chrome, Edge, Firefox 141+ on Windows, Firefox 145+ on Apple-silicon macOS 26, and Safari 26; Firefox on Linux, Android and Intel Macs was listed as in progress — [web.dev](https://web.dev/blog/webgpu-supported-major-browsers) `[excerpt]`.
- `WebGPURenderer` tries WebGPU first and falls back to a WebGL2 backend — [three.js r187 docs](https://github.com/mrdoob/three.js/blob/r187/docs/pages/WebGPURenderer.html.md).
- The three.js migration guide shows WebGPU/TSL APIs still changing in each of r185 to r188 — [migration guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide).
- r188 removed the WebGL passes GTAOPass, SAOPass and SSAOPass, pointing to WebGPU nodes instead — [migration guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide).

### Inferences
- A few cans or bags with image-based lighting gain little visible quality from WebGPU, so it adds migration risk without clear benefit.
- Fallback ladder: WebGL2 viewer → static pre-rendered poster when WebGL2 is missing, the context is lost, or the user asks for reduced motion or data. Product information must never depend on the canvas.
- three.js investment is moving toward WebGPU, so keep custom GLSL minimal and revisit when fiber 10 is stable.

### Gaps
- No official three.js statement calling WebGPURenderer production-ready (or not) was found, and no usage-share figure was reliable enough to cite.

## 4. Blender

### Takeaway
Use **Blender 5.2.6 LTS** on the Windows laptop. Use 5.3.1 only if its built-in KTX2 export is wanted; glTF-Transform covers that need anyway.

### Cited Findings
- Current releases: 5.3.1 (bpy published 2026-12-08), 5.2.6 LTS (2026-12-15), 4.5.18 LTS (2026-12-15) — [PyPI bpy](https://pypi.org/pypi/bpy/json), [Blender tags](https://github.com/blender/blender/tags). Source marks 5.2.6 as "LTS" — [version header](https://github.com/blender/blender/blob/v5.2.6/source/blender/blenkernel/BKE_blender_version.h).
- 5.2 LTS: released 14 July 2026, supported until July 2028 — [Blender 5.2](https://www.blender.org/releases/5-2/) `[excerpt]`.
- Windows MSI files are served from `download.blender.org/release/Blender5.2/` — [Chocolatey package](https://community.chocolatey.org/packages/blender/5.2.1) `[excerpt]`.
- Minimum reported by third parties: 64-bit quad-core with SSE4.2, 8 GB RAM, 2 GB VRAM, OpenGL 4.3 — [Super Renders Farm](https://superrendersfarm.com/article/blender-system-requirements) `[excerpt]`. In 5.3 Vulkan became the Windows default (except ARM) — [Phoronix](https://phoronix.com/news/Blender-5.3-Released) `[excerpt]`.

**Built-in glTF exporter, by version** (read from exporter source)

| Blender | Draco | Meshopt | KTX2 |
|---|---|---|---|
| [4.5.18](https://github.com/blender/blender/blob/v4.5.18/scripts/addons_core/io_scene_gltf2/__init__.py) | Yes | No | No |
| [5.2.6 LTS](https://github.com/blender/blender/blob/v5.2.6/scripts/addons_core/io_scene_gltf2/__init__.py) | Yes | Yes | No |
| [5.3.1](https://github.com/blender/blender/blob/v5.3.1/scripts/addons_core/io_scene_gltf2/__init__.py) | Yes | Yes | Yes |

- The exporter also has WebP output and a material-variants UI — [glTF-Blender-IO](https://github.com/KhronosGroup/glTF-Blender-IO/blob/main/addons/io_scene_gltf2/__init__.py).

**Headless use**
- `blender -b file.blend -E CYCLES -a` renders an animation without the UI. Arguments run in order, so `-f`/`-a` go last; Cycles options follow a double dash, e.g. `-- --cycles-device CPU` — [Blender manual](https://docs.blender.org/manual/en/4.0/advanced/command_line/render.html) `[excerpt, 4.0 edition]`.
- The official `bpy` module: 5.3.1 and 5.2.6 need exactly Python 3.13; wheels exist for Linux x86_64 (glibc 2.28+), Windows x64/ARM64 and macOS ARM64. The 5.3.1 Linux wheel is about 427 MB. Licence GPL-3.0 — [PyPI](https://pypi.org/pypi/bpy/json).

### Inferences
- **Windows steps:** (1) download the 5.2 LTS x64 MSI from blender.org only; (2) compare `certutil -hashfile <file>.msi SHA256` with the checksum published in the same release folder; (3) install; (4) confirm with `blender --version`; (5) set Cycles to the available GPU in Preferences > System, or CPU if none.
- **Linux container:** this session's container has Python 3.13, 4 CPU cores, 15 GB RAM and no GPU. bpy should be usable there for scripted modeling, baking, GLB export and Cycles CPU stills; long sequences would be slow. EEVEE normally needs a graphics context, so do not plan on it there. Untested.
- **Cycles vs EEVEE:** use Cycles for baking and final hero renders (path-traced reflections suit metal and foil). Use EEVEE for previews, animatics and motion timing.
- Blender's GPL covers the software; artwork made with it belongs to its maker.

### Gaps
- The laptop's GPU is unknown, so no render-time estimate is given. Run one test frame first.
- Official requirements and checksum pages could not be opened.

## 5. Blender MCP

### Takeaway
Useful and free at its core, but optional. It runs arbitrary Python on the laptop and now steers toward paid generators, so install it only with approval, with those integrations off.

### Cited Findings
- The project is now **mcp-for-blender** (2.7.1, 2026-12-29); `blender-mcp` 2.0.0 is a wrapper depending on it — [PyPI](https://pypi.org/pypi/mcp-for-blender/json), [blender-mcp](https://pypi.org/pypi/blender-mcp/json).
- It links an AI client to Blender through a socket-server add-on plus an MCP server, for scene editing, materials, renders and running Blender Python. Third-party, not made by Blender. GPLv3 badge — [README](https://github.com/ahujasid/blender-mcp).
- Needs Blender 3.0+, Python 3.10+ and uv — [README](https://github.com/ahujasid/blender-mcp).
- Windows route without a piped script: `winget install --id=astral-sh.uv -e`, then `uvx mcp-for-blender install-addon`, enable the add-on, and `claude mcp add blender uvx mcp-for-blender` — [README](https://github.com/ahujasid/blender-mcp).
- The README warns that `execute_blender_code` runs arbitrary Python and says to always save first — [README](https://github.com/ahujasid/blender-mcp).
- Telemetry: a minimal anonymous record is on by default; prompts, code and screenshots are opt-in. `DISABLE_TELEMETRY=true` turns everything off — [README](https://github.com/ahujasid/blender-mcp).
- A paid "Premium" tier covers Meshy, Tripo, Hunyuan3D, Hyper3D Rodin, World Labs, image and video generation, and `generate_3d` prefers premium generators automatically — [README](https://github.com/ahujasid/blender-mcp).

### Inferences
- Avoid: `generate_3d`, Premium, cloud rendering, and any Meshy, Tripo, Rodin, World Labs, fal.ai or Sketchfab key. Poly Haven is the only integration worth enabling.
- Prefer version-controlled Blender Python scripts for cans and packs: they are reviewable and repeatable, which ad-hoc MCP edits are not.
- If used: pin the version, disable telemetry, keep the socket on localhost, work on copies, and review code before it runs.

### Gaps
- Its source was not security-audited.

## 6. Meshy and other AI 3D generators

### Takeaway
Reject for product models. The free tier is legally usable with attribution, but generated packaging cannot be guaranteed to match the real product.

### Cited Findings
- Free-plan output is licensed CC BY 4.0: commercial use is allowed with credit to Meshy; paid plans remove attribution — [Meshy help](https://intercom.help/meshy/en/articles/16102098-can-i-use-meshy-assets-commercially), [Meshy pricing docs](https://docs.meshy.ai/webapp/pricing) `[excerpts]`.
- Free plan: about 100 credits a month, no rollover, 10 downloads a month limited to certain models, web app only (no API) — [Meshy help](https://intercom.help/meshy/en/articles/15696428-what-is-included-on-the-free-plan) `[excerpt]`. Older Meshy pages give 200 credits and different model names, so these terms move.

### Inferences
- Generators infer unseen sides and re-synthesise lettering, so logos, Japanese/Korean text, nutrition panels and barcodes would be invented. That breaks the authenticity requirement.
- A can is a simple revolved shape that takes little time to model exactly, so generation solves no real problem here.
- Attribution on client product pages and sending a brand's packaging to a third party are further drawbacks.

### Gaps
- Tripo, Rodin and Hunyuan3D terms were not researched; the accuracy objection applies regardless.

## 7. Modeling each package accurately

### Takeaway
Cans can be dimensionally accurate from published specs plus flat label art. Bags and multipacks need several photographs of the real item. One front photo supports only a front-facing presentation.

### Cited Findings

**330 ml can dimensions**

| Dimension | Standard | Sleek |
|---|---|---|
| Body diameter | 66 mm ("211") — [Crown](https://www.crowncork.com/beverage-packaging/products/beverage-cans/113oz-330ml-standard) `[excerpt]` | 58 mm — [Crown](https://www.crowncork.com/beverage-packaging/products/beverage-cans/113oz-330ml-crownsleek); 58.1 mm — [Visy](https://www.visy.com/sites/default/files/2025-09/VISY%20BevCan%20Brochure.pdf) `[excerpts]` |
| Height | 115.2 mm — [Crown](https://www.crowncork.com/beverage-packaging/products/beverage-cans/113oz-330ml-standard) `[excerpt]` | 145.4 mm — [Crown](https://www.crowncork.com/beverage-packaging/products/beverage-cans/113oz-330ml-crownsleek) `[excerpt]`; ±0.3 mm — [Nomoq](https://help.nomoq.com/hubfs/Product%20Specifications/04_5_1_58_330_1_05_en.pdf) `[excerpt]` |
| Neck/end | 202 | 202 — [Visy](https://www.visy.com/sites/default/files/2025-09/VISY%20BevCan%20Brochure.pdf) `[excerpt]`; some supply uses 200 ends — [Nomoq](https://help.nomoq.com/transition-330ml-sleek-cans-with-cdl-200-ends) `[excerpt]` |
| Print design area | 208 mm around × 107.5 mm high — [Ball Europe](https://printguides.ball.com/whats-available/Europe) `[excerpt]` | 181 mm around × 139 mm high — [Ardagh](https://www.ardaghmetalpackaging.com/metal/europe/graphics-portal/can-templates) `[excerpt; the search tool labelled 139 mm "overlap", so confirm]` |

- "202" nominally means 2 2/16 in, about 54 mm; one supplier lists the 202 opening at 52.4 ±0.25 mm — [Sencon](https://www.sencon.com/en/support/techtips/Canmaking_dimensions_DWI.php), [Kimeco](https://www.kimecopak.ca/products/aluminum-beer-cans-wholesale-sleek-slim-330ml) `[excerpts]`.
- Cloth pressure, available since Blender 2.82, can inflate a sealed mesh — found only in [secondary tutorials](https://www.blendernation.com/2020/10/03/5-easy-cloth-sim-tutorials-in-blender-2-9/) `[excerpt]`. No flow-wrap-specific tutorial was found.

### Inferences

**Can.** Draw the half-profile (dome base, body, shoulder, neck, seam) and revolve it 360°. Unwrap the wall as one rectangle with the seam at the back. Model lid and tab separately. Use a metallic base with a printed-label mask where ink is absent. Cross-check: 66 mm × π = 207.3 mm and 58 mm × π = 182.2 mm, matching the published print widths. A 4096 px label width gives about 20 px/mm on a standard can; 2048 px gives about 10 px/mm.

**KitKat flow-wrap bag.** Build front and back panels at measured flat size, apply UVs while flat, add end seals and the back fin seal, then inflate with cloth pressure and pinned seals. Sculpt crimps and wrinkles to match photos, bake them to a normal map, and decimate. Film is a thin printed plastic: low metalness, moderate roughness, clearcoat.

**Noodle multipack.** Model one pack the same way, arrange the real count, then add the outer film as a separate shrink-fitted mesh. If the outer film is clear, avoid heavy real-time transmission on mobile and use alpha or pre-rendering.

**Reference required per product**

| Reference | Can | Bag | Multipack |
|---|---|---|---|
| Brand-supplied flat label art or dieline (best) | Required for full accuracy | Strongly preferred | Strongly preferred |
| Straight-on front and back, long lens, even light | If no dieline | Required | Required |
| Sides, top, bottom | Lid, tab, base | Seals, gussets | All sides |
| 8-12 overlapping rotation shots (every 30-45°) | Substitute for dieline | Helpful | Helpful |
| Caliper/ruler measurements | Diameter, height | Width, height, thickness | All three axes |
| Gray card or color chart in frame | Required | Required | Required |
| Raking-light close-up | Finish | Foil texture, crimp | Film texture |

**From a single front photo**
- *Legitimate:* a 2D or 2.5D presentation; a correct can shape showing only the photographed arc, with rotation limited to that arc; a bag seen from the front with small parallax.
- *Fabrication:* invented back panels, ingredients, nutrition facts, barcodes or side art; mirrored front art presented as the back; an assumed can format; full 360° rotation of any of these. If a plain back is ever shown, label it "illustrative".

Using brand artwork and logos in 3D should be covered by the brand's or distributor's permission; confirm with the owner.

### Gaps
- Whether MITIN's cans are standard or sleek is unknown. Measure them.
- Lid, tab and base-dome geometry needs manufacturer drawings or calipers.
- KitKat Japan bag dimensions were not found.

## 8. Web delivery: optimization, color and lighting

### Takeaway
Export uncompressed from Blender, optimize with glTF-Transform, compress geometry with Meshopt, and aim for 1-1.5 MB per product (3 MB hard cap). Choose texture format by how many models are on screen.

### Cited Findings

**Budgets.** Khronos 3D Commerce guidance (v1.0, October 2020) — [Publishing Targets](https://github.com/mlimper/3DC-Asset-Creation/blob/main/asset-creation-guidelines/full-version/sec99_PublishingTargets/PublishingTargets.md):

| Target | File | Triangles | Draw calls: target (max) | Texture |
|---|---|---|---|---|
| Single item, mobile AR / web catalogue | 3 MB | 150,000 | <20 (500) | 2K |
| Single item, desktop web | 3 MB | 250,000 | <100 (800) | 2K |
| Banner view | 500 KB | 30,000 | <5 (100) | 512 |

This was read from a contributor's fork; the document contradicts itself on banner limits (500 KB vs 1 MB).

**Tools**
- glTF-Transform 4.5 has `inspect`, `validate`, `optimize`, `dedup`, `prune`, `weld`, `simplify`, `resize`, `draco`, `meshopt`, `etc1s`, `uastc`, `webp`, `avif`, among others. `optimize` defaults to Meshopt and a 2048 px maximum. KTX2 commands need the separate free KTX-Software install — [CLI source](https://github.com/donmccurdy/glTF-Transform/blob/main/packages/cli/src/cli.ts).
- KTX-Software 4.4.2 is documented as current; 5.0.0 is only at rc2 — [KTX tools reference](https://github.khronos.org/KTX-Software/ktxtools/ktx_create.html) `[excerpt]`, [tags](https://github.com/KhronosGroup/KTX-Software/tags).
- gltfpack does similar work in one step, but merges meshes and drops names unless told otherwise (`-kn`, `-km`), and does not support Draco. Its native binary is recommended over npm and is required for texture compression — [gltfpack README](https://github.com/zeux/meshoptimizer/blob/master/gltf/README.md).
- three r187's GLTFLoader supports EXT/KHR meshopt, KTX2/Basis, WebP and AVIF; material variants need an extra plugin — [GLTFLoader](https://github.com/mrdoob/three.js/blob/r187/examples/jsm/loaders/GLTFLoader.js).
- KTX2Loader needs a Basis transcoder, shipped in the three package (527 KB WASM + 58 KB JS, uncompressed), and warns against multiple loader instances — [KTX2Loader](https://github.com/mrdoob/three.js/blob/r187/examples/jsm/loaders/KTX2Loader.js).

**Texture format** — [Khronos KTX Artist Guide](https://github.com/KhronosGroup/3D-Formats-Guidelines/blob/main/KTXArtistGuide.md)
- KTX2 stays compressed in GPU memory; JPEG, PNG and WebP are fully decompressed there.
- For a single displayed model, WebP or JPEG may be preferable for smaller downloads.
- ETC1S compresses more but performs poorly on complex textures and adjacent saturated colors. UASTC gives higher quality for high-contrast detail, normal maps and packed maps.

**Color and lighting**
- `NeutralToneMapping` is based on the Khronos 3D Commerce standard; AgX is also built in — [three constants](https://github.com/mrdoob/three.js/blob/r187/src/constants.js).
- With postprocessing, keep the renderer at `NoToneMapping`, use HalfFloat buffers, and put a ToneMappingEffect last — [postprocessing README](https://github.com/pmndrs/postprocessing#tone-mapping).
- drei `Environment` presets are not meant for production because they rely on CDNs — [drei docs](https://github.com/pmndrs/drei/blob/master/docs/staging/environment.mdx).
- ContactShadows is "rather expensive"; `frames={1}` renders it once for static objects — [drei docs](https://github.com/pmndrs/drei/blob/master/docs/staging/contact-shadows.mdx). AccumulativeShadows costs nothing once accumulated — [drei docs](https://github.com/pmndrs/drei/blob/master/docs/staging/accumulative-shadows.mdx).

### Inferences

**Recommended pipeline**
1. Blender 5.2 LTS: real-world scale, applied transforms, one or two materials, baked normal/AO/roughness. Save the `.blend` as master.
2. Export GLB with no compression and PNG textures.
3. `gltf-transform inspect` and `validate`.
4. `dedup` → `prune` → `weld` → `simplify` (only if over budget; check the silhouette).
5. Textures: label at 2048 (4096 for a desktop close-up only), normal/ORM at 1024.
   - One model on screen: WebP, high quality, checking small lettering.
   - Several models on screen: KTX2 with UASTC for labels and normals. Avoid ETC1S for labels.
6. `meshopt` last. Skip Draco: one decoder is simpler, and texture data dominates these models.
7. Visual check against the reference photo, then commit with a hashed filename.

**Working budgets (proposed, stricter than Khronos)**

| Asset | Triangles | GLB |
|---|---|---|
| Can | 8-15k | 0.6-1.2 MB |
| Bag | 15-30k | 1-1.5 MB |
| Multipack | 30-50k | 1.5-2 MB |

GPU memory arithmetic: a 2048² RGBA texture with mipmaps takes about 22 MB uncompressed versus about 5.6 MB at 8 bits per pixel (UASTC-class). A 4096² one takes about 89 MB uncompressed, too much for phones.

**Brand color.** Tag label textures sRGB and data maps non-color; use Neutral tone mapping, neutral-white lighting and no color-grading on products. Compare against a color-charted photo. Exact Pantone matching cannot be promised on uncalibrated screens. In Blender, use the Standard or Khronos Neutral view transform for product renders, not AgX, so stills match the live viewer.

**Self-host** the Basis transcoder, decoders and a small (1K) HDRI. Check drei's default Draco decoder path, which can point to an external CDN.

### Gaps
- Budgets above are engineering judgement. Validate them on a real mid-range Android phone and an older iPhone.

## 9. Real-time 3D, image sequence or video

### Takeaway
Use a hybrid: **poster image first everywhere, one pre-rendered canvas sequence for the cinematic hero, and a real-time R3F viewer loaded on demand for rotate/zoom.** Use video only for ambient, non-scrubbed loops.

### Cited Findings
- Apple-style effects are commonly rebuilt by preloading numbered frames and drawing the frame matching scroll progress to a canvas. These are third-party reconstructions, not Apple's own documentation — [GSAP forum](https://gsap.com/community/forums/topic/25188-airpods-image-sequence-animation-using-scrolltrigger/) `[excerpt]`.
- Reported payloads vary widely: 9.5 MB in one rebuild with 30-140 KB JPEGs — [GSAP forum](https://gsap.com/community/forums/topic/25188-airpods-image-sequence-animation-using-scrolltrigger/page/2/) `[excerpt]`; about 67 KiB per 1280×720 WebP frame over 260 frames — [DEV write-up](https://dev.to/smart_minds_fables/scroll-scrubbing-a-building-260-webp-frames-on-a-canvas-driven-by-gsap-scrolltrigger-44j5) `[excerpt]`.
- A production case study moved from HTML5 video to frame sequences for better control — [Codrops, OPTIKKA](https://tympanus.net/codrops/2025/10/16/creating-smooth-scroll-synchronized-animation-for-optikka-from-html5-video-to-frame-sequences/) `[excerpt]`.
- Smooth video seeking generally needs every frame to be a keyframe, increasing size or reducing quality; one library reports scrubbing fails in iOS Low Power Mode — [scrolly-video](https://www.npmjs.com/package/scrolly-video) `[excerpt]`.
- `frameloop="demand"` renders only when something changes, saving battery; mutations outside React need `invalidate()` — [R3F docs](https://github.com/pmndrs/react-three-fiber/blob/master/docs/advanced/scaling-performance.mdx).
- PerformanceMonitor reports when average fps crosses set bounds so quality can be lowered — [drei docs](https://github.com/pmndrs/drei/blob/master/docs/performances/performance-monitor.mdx).
- `@react-three/offscreen` 0.0.8 describes itself as experimental — [repo](https://github.com/pmndrs/react-three-offscreen).
- `<model-viewer>` 4.4.0 bundled with three measures 290 KB gzip; its module build without three is 143 KB — own measurement of the [npm package](https://registry.npmjs.org/@google/model-viewer/latest).

### Inferences

| Use case | Recommendation | Why |
|---|---|---|
| Home hero reveal | Pre-rendered Cycles sequence, 60-90 frames, separate mobile set | Best realism on foil and metal; predictable on weak GPUs |
| Hero on phones | 30-48 smaller frames, or a poster with a CSS move | Limits payload and memory |
| Product rotate/zoom | R3F viewer, loaded on tap or near viewport | Only option with real interaction |
| Scroll-linked product story | R3F, one persistent canvas, 1-3 models | Reuses the same GLB; smooth at any scroll speed |
| Ambient loop | Short muted video with poster and pause control | Smallest payload when no scrubbing is needed |
| Catalog grid | Static AVIF/WebP | Many canvases would hurt performance |
| Products with only a front photo | Static or 2.5D | Avoids fabrication |

- **Trade-offs:** sequences give the best quality but fixed camera paths, large payloads and high memory. Real-time gives interactivity and small assets but costs JavaScript, GPU and battery.
- **Payload arithmetic:** 90 frames at 67 KiB is about 5.9 MB; 40 frames at 35 KiB is about 1.4 MB. Suggested caps: 4 MB desktop, 1.5 MB mobile, loaded progressively after the poster.
- **Memory arithmetic:** a decoded 1280×720 frame is about 3.7 MB, so holding 90 decoded frames takes about 330 MB. Keep a sliding window on mobile.
- **WebP or AVIF frames:** start with WebP; AVIF may be smaller but its decode cost during fast scrubbing must be tested.
- **model-viewer:** skip it. With R3F already present it adds a second three.js copy.
- **Runtime rules:** cap DPR at about 1.5 on mobile and 2 on desktop, pause off-screen canvases, use `frameloop="demand"` at rest, disable postprocessing on low tiers, dispose on unmount.
- **Accessibility:** under `prefers-reduced-motion`, show the poster and normal page flow. Give the viewer keyboard-operable rotate/zoom/reset buttons, a text alternative, and do not trap page scroll or touch.

### Gaps
- No controlled benchmark comparing these approaches on phones, and no reliable AVIF-vs-WebP scrubbing data, was found.
- Apple's actual frame counts and encodings were not confirmed.

## 10. Free assets, image tools and fonts

### Takeaway
Poly Haven, ambientCG and OFL fonts from Google Fonts are safe choices. Treat Fontshare as conditional until its licence is read directly.

### Cited Findings
- **Poly Haven:** CC0, commercial use allowed — [licence](https://polyhaven.com/license), [FAQ](https://docs.polyhaven.com/en/faq) `[excerpts]`.
- **ambientCG:** CC0 1.0, credit optional — [licence](https://docs.ambientcg.com/license) `[excerpt]`.
- **Khronos sample assets:** licences vary per model (some CC BY 4.0), so read each model's README — [repo](https://github.com/KhronosGroup/glTF-Sample-Assets).
- **sharp:** Apache-2.0 — [npm](https://registry.npmjs.org/sharp/latest). **Squoosh CLI:** last published January 2023 and declares support only for Node 12-16, so do not use it — [npm](https://registry.npmjs.org/@squoosh/cli/latest).
- **Fontshare:** secondary sources report free commercial and web use under the ITF Free Font License, but no redistribution or modification of font files — [LicenseOrg](https://licenseorg.com/guide/fonts/fontshare), [Freetier](https://freetier.co/directory/products/fontshare) `[excerpts]`.

### Inferences
- Prefer OFL variable fonts, self-hosted as WOFF2; check each family's licence file, because Google Fonts carries a few non-OFL families.
- Fontshare caveat: committing its files to a public repository could count as redistribution, and subsetting could count as modification. OFL avoids both questions.
- Use sample assets for loader testing only, never on the live site.

### Gaps
- The Fontshare licence text itself was not seen. Specific OFL families were left to the design research.

## 11. Zero-cost audit

### Takeaway
The whole recommended stack costs $0.00 with no account, API key or payment method. The cost risks sit in Blender MCP's premium features and AI generators.

### Cited Findings

Licence sources are linked in the sections above. "No" in the account column reflects that the item is obtained as a public package or download.

| Tool | Free for this use? | Account / API key / card | Limits or caveats | Auto-upgrade risk | Verdict |
|---|---|---|---|---|---|
| Node, Next.js, React, TypeScript | Yes, open source | No | Hosting is separate | None | Use |
| three, R3F, drei, postprocessing | Yes, MIT/Zlib | No | Version pins (section 1) | None | Use |
| GSAP + all plugins | Yes, proprietary-free | No | No Webflow-competing builder; terms can change | None | Use |
| Lenis | Yes, MIT | No | None | None | Use |
| Motion | Yes, MIT core package | No | Overlaps GSAP | None | Not needed |
| Tailwind CSS | Yes, MIT core package | No | None | None | Optional |
| Astro | Yes, MIT | No | None | None | Alternative |
| Blender, bpy | Yes, GPL | No | None | None | Use |
| glTF-Transform, gltfpack, KTX-Software | Yes | No | None | None | Use |
| sharp | Yes, Apache-2.0 | No | None | None | Use |
| Poly Haven, ambientCG | Yes, CC0 | No for downloads | None | None | Use |
| Google Fonts (OFL) | Yes | No if self-hosted | Keep licence file | None | Use |
| Fontshare | Reportedly | Not verified | No redistribution or modification | None known | Conditional |
| Blender MCP (core) | Yes | No | Runs arbitrary code; telemetry default | Premium tools preferred by `generate_3d` | Optional, with approval |
| Blender MCP Premium, Tripo, Rodin, World Labs, fal.ai | **No** or trial | Key or subscription | Paid | **Yes** | Reject |
| Meshy free plan | Limited | Account; API is paid | ~100 credits and 10 downloads/month; attribution | Upgrade prompts | Reject |
| `<model-viewer>` | Yes, Apache-2.0 | No | Needs three 0.183 or its own bundle | None | Not needed |
| @react-three/offscreen | Yes, MIT | No | Experimental | None | Reject |
| Squoosh CLI | Yes | No | Unmaintained | None | Reject |
| Gestaltor, RapidCompact | Free tier non-commercial only — [Khronos guide](https://github.com/KhronosGroup/3D-Formats-Guidelines/blob/main/KTXArtistGuide.md) | Not checked | Commercial use needs payment | Yes | Reject |

### Inferences
- Commit a lockfile with exact versions so an update cannot silently change licence terms or rendering.

### Gaps
- Free-host limits (bandwidth, commercial use) were out of scope here and are the main remaining zero-cost question, since image sequences consume bandwidth.
