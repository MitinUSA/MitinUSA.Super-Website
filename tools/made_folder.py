"""The guard of the tools that empty their target folder before they fill it, so that no other folder is ever emptied.

Used by tools/pack_preview_for_viewer.py and design/concepts/round-1/tools/bundle.py. Not a tool of its own.
"""
import sys

# In every folder these tools make. site/tools/check-preview.mjs lets this name pass.
MARKER = '.made-by-a-mitin-tool'


def refuse_wrong_target(target, sources, repository):
    """Stops, before anything is deleted, unless the target is missing, empty, or made by one of these tools."""
    def holds(outer, inner):
        return outer.exists() and any(p.exists() and p.samefile(outer) for p in (inner, *inner.parents))
    why = None
    for source in sources:
        if holds(target, source) or holds(source, target):
            why = f'it is the source {source}, holds it, or lies inside it'
            break
    if why is None and holds(target, repository):
        why = f'it is the repository {repository}, or holds it'
    if why is None and target.exists():
        if not target.is_dir():
            why = 'it is a file'
        elif any(target.iterdir()) and not (target / MARKER).is_file():
            why = f'it is not empty, and no tool made it: it has no file {MARKER}. Name a new folder'
    if why is not None:
        sys.exit(f'Nothing was done. {target} cannot be the target: {why}.')
