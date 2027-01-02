#!/usr/bin/env python3
"""Collect one concept direction into a flat, self-contained folder for publishing.

Usage: python3 tools/bundle.py <direction-folder> <output-folder>

The direction folder reaches the common files through two symlinks, `shared`
and `assets`. This script copies the direction's own files plus only the
shared and asset files the page actually needs, as real files, and writes
`files.json`: the list of {as, path} pairs for the publisher.

What "needs" means:
- every file in the direction folder itself (except notes and screenshots);
- shared/can.js and shared/vendor/* (the 3D viewer);
- every `assets/...` or `shared/...` path written literally in the
  direction's HTML, CSS or JS;
- if the page reads assets/manifest.json, every image the trimmed manifest
  lists (the manifest is trimmed to the fields a page can use).

The output folder is emptied first. So it must be missing, empty, or made by an
earlier run: those hold the file .made-by-a-mitin-tool, which is not in
`files.json`. Any other is refused, and so is the source or the repository.
"""
import json
import re
import shutil
import sys
from pathlib import Path

ROUND = Path(__file__).resolve().parent.parent
SKIP_DIRS = {"screenshots", "shared", "assets", "node_modules"}
SKIP_FILES = {"NOTES.md"}
MANIFEST_FIELDS = (
    "id", "file", "width", "height", "kind", "series", "title",
    "flavor", "dominant_colors", "edge_color",
)
# In every folder this tool makes, and the same in tools/pack_preview_for_viewer.py.
MARKER = ".made-by-a-mitin-tool"
PATH_RE = re.compile(r"""(?:assets|shared)/[A-Za-z0-9_./-]+\.[A-Za-z0-9]+""")


def refuse_wrong_target(target, sources, repository):
    """Stops, before anything is deleted, unless the target is missing, empty, or made by this tool or its sister."""
    def holds(outer, inner):
        return outer.exists() and any(p.exists() and p.samefile(outer) for p in (inner, *inner.parents))
    why = None
    for source in sources:
        if holds(target, source) or holds(source, target):
            why = f"it is the source {source}, holds it, or lies inside it"
            break
    if why is None and holds(target, repository):
        why = f"it is the repository {repository}, or holds it"
    if why is None and target.exists():
        if not target.is_dir():
            why = "it is a file"
        elif any(target.iterdir()) and not (target / MARKER).is_file():
            why = f"it is not empty, and no tool made it: it has no file {MARKER}. Name a new folder"
    if why is not None:
        sys.exit(f"Nothing was done. {target} cannot be the target: {why}.")


def main() -> None:
    direction = (ROUND / sys.argv[1]).resolve()
    out = Path(sys.argv[2]).resolve()
    refuse_wrong_target(out, [direction, ROUND / "shared", ROUND / "assets"], ROUND.parents[2])
    if out.exists():
        shutil.rmtree(out)
    out.mkdir(parents=True)
    (out / MARKER).touch()

    wanted: dict[str, Path] = {}

    # 1. The direction's own files.
    text_blobs = []
    for p in sorted(direction.rglob("*")):
        rel = p.relative_to(direction)
        if any(part in SKIP_DIRS for part in rel.parts) or p.name in SKIP_FILES:
            continue
        if p.is_file() and not p.is_symlink():
            wanted[rel.as_posix()] = p
            if p.suffix in {".html", ".css", ".js", ".mjs", ".json"}:
                text_blobs.append(p.read_text(encoding="utf-8", errors="ignore"))

    # 2. The 3D viewer.
    wanted["shared/can.js"] = ROUND / "shared" / "can.js"
    for p in sorted((ROUND / "shared" / "vendor").glob("*")):
        if p.is_file():
            wanted[f"shared/vendor/{p.name}"] = p
    text_blobs.append((ROUND / "shared" / "can.js").read_text(encoding="utf-8"))

    # 3. Literal paths.
    literal = set()
    for blob in text_blobs:
        literal.update(PATH_RE.findall(blob))
    uses_manifest = "assets/manifest.json" in literal
    for rel in sorted(literal):
        src = ROUND / rel
        if src.is_file():
            wanted.setdefault(rel, src)

    # 3b. Can photos named by the can data file the page loads.
    for rel in sorted(literal):
        if rel.endswith("cans.json") and (ROUND / rel).is_file():
            data = json.loads((ROUND / rel).read_text(encoding="utf-8"))
            base = Path(rel).parent if rel.startswith("assets/") else Path("assets/cans")
            for can in data.get("cans", []):
                src = ROUND / base / can["file"]
                if src.is_file():
                    wanted.setdefault((base / can["file"]).as_posix(), src)

    # 4. Manifest-driven images.
    manifest_out = None
    if uses_manifest:
        manifest = json.loads((ROUND / "assets" / "manifest.json").read_text(encoding="utf-8"))
        trimmed = []
        for item in manifest:
            src = ROUND / "assets" / item["file"]
            if not src.is_file():
                continue
            wanted.setdefault(f"assets/{item['file']}", src)
            trimmed.append({k: item[k] for k in MANIFEST_FIELDS if k in item})
        manifest_out = trimmed

    # Copy.
    files = []
    total = 0
    for rel, src in sorted(wanted.items()):
        dst = out / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        if rel == "assets/manifest.json" and manifest_out is not None:
            dst.write_text(
                "[\n" + ",\n".join(json.dumps(r, ensure_ascii=False) for r in manifest_out) + "\n]\n",
                encoding="utf-8",
            )
        else:
            shutil.copyfile(src, dst)
        total += dst.stat().st_size
        files.append({"as": rel, "path": str(dst)})

    (out / "files.json").write_text(json.dumps(files, indent=1), encoding="utf-8")
    bad = [f["as"] for f in files if f["as"].lower().endswith((".avif", ".heic"))]
    print(f"{len(files)} files, {total/1e6:.2f} MB -> {out}")
    if "index.html" not in wanted:
        print("ERROR: no index.html")
    if bad:
        print("ERROR: unsupported image formats:", bad)


if __name__ == "__main__":
    main()
