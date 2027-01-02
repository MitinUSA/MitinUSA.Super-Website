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
earlier run: those hold the marker of tools/made_folder.py in the top folder,
which is not in `files.json`. Any other is refused, and so is the source or the repository.
What is wrong with the source is said before the output folder is emptied.
"""
import json
import re
import shutil
import sys
from pathlib import Path

ROUND = Path(__file__).resolve().parent.parent
REPOSITORY = ROUND.parents[2]
sys.dont_write_bytecode = True  # no __pycache__ in the repository
sys.path.insert(0, str(REPOSITORY / "tools"))
from made_folder import MARKER, refuse, refuse_wrong_target

SKIP_DIRS = {"screenshots", "shared", "assets", "node_modules"}
SKIP_FILES = {"NOTES.md"}
MANIFEST_FIELDS = (
    "id", "file", "width", "height", "kind", "series", "title",
    "flavor", "dominant_colors", "edge_color",
)
PATH_RE = re.compile(r"""(?:assets|shared)/[A-Za-z0-9_./-]+\.[A-Za-z0-9]+""")


def main() -> None:
    direction = (ROUND / sys.argv[1]).resolve()
    out = Path(sys.argv[2]).resolve()
    refuse_wrong_target(out, [direction, ROUND / "shared", ROUND / "assets"], REPOSITORY,
                        needs=[direction / "index.html", ROUND / "shared" / "can.js"])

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
        if not (ROUND / "assets" / "manifest.json").is_file():
            refuse(f"The page reads {ROUND / 'assets' / 'manifest.json'}, which does not exist")
        manifest = json.loads((ROUND / "assets" / "manifest.json").read_text(encoding="utf-8"))
        trimmed = []
        for item in manifest:
            src = ROUND / "assets" / item["file"]
            if not src.is_file():
                continue
            wanted.setdefault(f"assets/{item['file']}", src)
            trimmed.append({k: item[k] for k in MANIFEST_FIELDS if k in item})
        manifest_out = trimmed

    bad = [rel for rel in sorted(wanted) if rel.lower().endswith((".avif", ".heic"))]
    if bad:
        refuse(f"Unsupported image formats: {', '.join(bad)}")

    # Copy. Until here nothing was deleted or written.
    if out.exists():
        shutil.rmtree(out)
    out.mkdir(parents=True)
    (out / MARKER).touch()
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
    print(f"{len(files)} files, {total/1e6:.2f} MB -> {out}")


if __name__ == "__main__":
    main()
