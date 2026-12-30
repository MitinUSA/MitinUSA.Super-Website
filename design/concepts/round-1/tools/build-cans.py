#!/usr/bin/env python3
"""Measure can cutouts and write the cans.json that shared/can.js reads.

    python3 build-cans.py <dir with *.webp cutouts> <output cans.json> [--strict]

Each cutout is ONE front view of a can on a transparent background. For every file
this script measures the alpha silhouette and stores a radius profile, so the 3D can
is a surface of revolution with the outline of the photographed can.

Nothing about the artwork is altered or generated. A file that does not look like an
intact can (see `check`) is listed under "rejected" with the reasons, and is left out
of "cans". Softer problems are kept as "warnings" on the can. With --strict the exit
code is 2 when anything was rejected.

Needs Python 3.9+, Pillow and NumPy.
"""
import argparse
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

PROFILE_SAMPLES = 96
SOLID = 127  # alpha above this counts as "can"


def crossing(alpha_row, outside, inside):
    """Sub-pixel x where alpha crosses the threshold between two neighbouring pixels."""
    a0, a1 = float(alpha_row[outside]), float(alpha_row[inside])
    t = 0.5 if a1 == a0 else (SOLID + 0.5 - a0) / (a1 - a0)
    return outside + (inside - outside) * min(max(t, 0.0), 1.0)


def silhouette(alpha):
    """Left and right edge (pixel-centre coordinates) for each row; NaN where empty."""
    h, w = alpha.shape
    left, right = np.full(h, np.nan), np.full(h, np.nan)
    for y in range(h):
        solid = np.flatnonzero(alpha[y] > SOLID)
        if len(solid) < 4:
            continue
        lo, hi = solid[0], solid[-1]
        left[y] = crossing(alpha[y], lo - 1, lo) if lo > 0 else 0.0
        right[y] = crossing(alpha[y], hi + 1, hi) if hi < w - 1 else w - 1.0
    return left, right


def smooth(values, passes=2):
    """Light binomial (1-2-1) smoothing. The end samples are kept."""
    v = values.astype(float).copy()
    for _ in range(passes):
        v[1:-1] = (v[:-2] + 2 * v[1:-1] + v[2:]) / 4
    return v


def hexcolor(rgb):
    return "#%02x%02x%02x" % tuple(int(round(min(max(c, 0), 255))) for c in rgb)


def check(alpha, left, right, cx, half, top, bottom):
    """Return (reasons to reject, warnings)."""
    reject, warn = [], []
    height, width = bottom - top + 1, 2 * np.nanmax(half)
    if height < 200:
        reject.append(f"too small: the can is only {height}px tall")
    ratio = width / height
    if not 0.3 <= ratio <= 0.8:
        reject.append(f"width/height {ratio:.2f} is not can-like (expected 0.30 to 0.80)")
    if np.isnan(left[top:bottom + 1]).any():
        reject.append("silhouette is split by empty rows")

    # Holes: pixels well inside the outline must be opaque. The colour stored under a
    # half-transparent pixel usually survives (can.js uses it), but under a nearly
    # transparent one it is lost, and we do not repaint artwork.
    total = faint = lost = 0
    for y in range(top, bottom + 1):
        if np.isnan(left[y]):
            continue
        inner = alpha[y, int(left[y]) + 5:int(right[y]) - 4]
        total += inner.size
        faint += int((inner < 230).sum())
        lost += int((inner < 128).sum())
    lost_pct, faint_pct = 100 * lost / max(total, 1), 100 * faint / max(total, 1)
    if lost_pct > 0.5:
        reject.append(f"holes: {lost_pct:.1f}% of the label is transparent, so its artwork is lost")
    elif faint_pct > 1:
        warn.append(f"{faint_pct:.1f}% of the label is semi-transparent (drawn opaque from the stored colour)")

    # A can is symmetric about its axis: the middle of each row must stay near cx.
    drift = np.abs((left + right) / 2 - cx)[top:bottom + 1] / np.nanmax(half)
    off = float(np.nanmean(drift > 0.06))
    if off > 0.10:
        reject.append(f"asymmetric outline on {100 * off:.0f}% of rows")
    elif np.nanmax(drift[int(height * .1):int(height * .9)]) > 0.02:
        warn.append("slightly asymmetric outline (leftover cutout halo); the narrower side was used")
    return reject, warn


def measure(path):
    image = Image.open(path).convert("RGBA")
    px = np.asarray(image)
    alpha, rgb = px[:, :, 3], px[:, :, :3]
    left, right = silhouette(alpha)
    rows = np.flatnonzero(~np.isnan(left))
    if len(rows) < 50:
        return None, ["no usable silhouette"]
    top, bottom = int(rows[0]), int(rows[-1])
    height = bottom - top + 1

    # Axis: the median row centre over the rim, neck and shoulder, where the outline is
    # cleanest (leftover cutout halos sit lower down). The half-width is the smaller of
    # the two sides, so a stray halo on one side does not fatten the can.
    upper = slice(top + int(height * .04), top + int(height * .25))
    cx = float(np.nanmedian((left + right)[upper]) / 2)
    half = np.fmin(cx - left, right - cx)
    reject, warnings = check(alpha, left, right, cx, half, top, bottom)
    if reject:
        return None, reject

    # The photo has slight perspective, so the rim's near edge arcs up above the point
    # where the rim is widest. That arc is a circle seen edge-on, not a dome. The
    # geometry therefore starts at `body_top` (the rim's widest row) and `bulge` keeps
    # the arc height, which can.js uses to sample the curved rim correctly. The camera
    # was level with the middle of the can, so the same arc height applies at the base.
    # The widest row is the first one where the outline stops growing outwards.
    limit = top + max(int(height * .06), 8)
    body_top = next((y for y in range(top, limit) if half[y + 3] - half[y] < .01 * half[y]), top)
    bulge = body_top - top
    body_bottom = bottom - bulge

    radius = np.interp(np.linspace(body_top, body_bottom, PROFILE_SAMPLES),
                       np.arange(body_top, body_bottom + 1), half[body_top:body_bottom + 1])
    radius = smooth(radius)
    max_radius = float(radius.max())

    # Colours, for page theming only.
    ys = np.arange(top + int(height * .15), top + int(height * .85))
    edges = [rgb[y, int(round(cx + s * half[y] * .97))] for y in ys for s in (-1, 1)]
    r = int(max_radius * .9)
    label = Image.fromarray(rgb[ys[0]:ys[-1], int(cx) - r:int(cx) + r])
    quant = label.quantize(colors=6, method=Image.Quantize.MEDIANCUT)
    palette = quant.getpalette()
    counts = sorted(quant.getcolors(), reverse=True)
    n = sum(c for c, _ in counts)
    dominant = [{"color": hexcolor(palette[i * 3:i * 3 + 3]), "share": round(c / n, 3)} for c, i in counts]

    can = {
        "id": path.stem, "file": path.name, "width": image.width, "height": image.height,
        "cx": round(cx, 2),
        "top_row": top, "bottom_row": bottom,
        "body_top": body_top, "body_bottom": body_bottom, "bulge": bulge,
        "max_radius_px": round(max_radius, 2),
        "profile": [round(float(v), 4) for v in radius / max_radius],
        "edge_color": hexcolor(np.median(edges, axis=0)),
        "dominant_colors": dominant,
    }
    if warnings:
        can["warnings"] = warnings
    return can, warnings


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("input", type=Path)
    ap.add_argument("output", type=Path)
    ap.add_argument("--strict", action="store_true", help="exit with code 2 if a file was rejected")
    args = ap.parse_args()
    if not args.input.is_dir():
        ap.error(f"{args.input} is not a directory")
    files = sorted(args.input.glob("*.webp"))
    if not files:
        ap.error(f"no .webp files in {args.input}")

    cans, rejected = [], []
    for path in files:
        try:
            can, notes = measure(path)
        except OSError as err:
            can, notes = None, [f"unreadable image: {err}"]
        if can:
            cans.append(can)
            print(f"ok      {path.name}" + (f"  (warning: {'; '.join(notes)})" if notes else ""))
        else:
            rejected.append({"file": path.name, "reasons": notes})
            print(f"REJECT  {path.name}  ({'; '.join(notes)})", file=sys.stderr)

    args.output.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps({"version": 1, "cans": cans, "rejected": rejected}, ensure_ascii=False, separators=(",", ":"))
    args.output.write_text(text.replace('{"id"', '\n{"id"') + "\n", encoding="utf-8")
    print(f"{len(cans)} cans, {len(rejected)} rejected -> {args.output}")
    return 2 if rejected and args.strict else 0


if __name__ == "__main__":
    sys.exit(main())
