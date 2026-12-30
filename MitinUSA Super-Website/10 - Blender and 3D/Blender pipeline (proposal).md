---
type: proposal
status: awaiting-approval
updated: 2026-12-30
---

# Blender pipeline (proposal)

Director's proposal — awaiting owner approval. Source: [[3D Pipeline and Tech Stack (research)]]. Blender is not installed in the cloud machine, and the laptop has not been checked. None of these steps has been run.

## Tools

| Tool | Version | Cost |
|---|---|---|
| Blender | 5.2 LTS (5.2.6 at the time of checking); supported until July 2028 | Free, no account |
| glTF-Transform | 4.5.1 | Free, no account |

## Steps

1. **Check the references** against [[Reference material request]]. Stop if something is missing.
2. **Model in Blender** at real size. Keep the `.blend` file as the editable master.
3. **Export a GLB** without compression.
4. **Inspect and optimize** with glTF-Transform: remove duplicates, simplify only if needed, compress shapes with Meshopt.
5. **Compress images:** WebP when one model is on screen; KTX2 when several are.
6. **Compare with the real product photo.** Color, lettering and proportions must match.
7. **Place it on the site** with a still image that appears first.

## Delivery

| Situation | What the visitor gets |
|---|---|
| First view of any page | A still image (poster) |
| Can the visitor wants to inspect | Real-time 3D viewer, loaded on demand |
| Bags and multipacks | Pre-rendered sequence or stills |
| Reduced motion, no 3D support, or slow device | Stills with the same information |

## Working size targets

| Item | Target file |
|---|---|
| Can | 0.6-1.2 MB |
| Bag | 1-1.5 MB |
| Multipack | 1.5-2 MB |

Engineering judgement, to be checked on real phones.

## Installing Blender on Windows, if the owner approves

1. Download the 5.2 LTS Windows installer from blender.org only.
2. Compare its checksum with the one published beside the download: `certutil -hashfile <file>.msi SHA256`.
3. Install, then confirm with `blender --version`.
4. Render one test frame to learn how fast the laptop is.

## Not proposed

- **AI 3D generators** (Meshy and similar): they invent unseen sides and lettering.
- **Blender MCP** is optional. It is free at its core, but it runs code on the laptop and steers toward paid generators. If used later: separate approval, paid features off, telemetry off, work on copies.

## Open points

- Whether MITIN's cans are standard or sleek is unknown. Measure them (Q-D2).
- The laptop's graphics hardware is unknown (Q-A5).
- Git file size: keep files below GitHub's limits; do not use Git LFS ([[Free Hosting and Form Delivery (research)]]).
