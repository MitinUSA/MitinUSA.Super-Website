"""Copies a preview build for the private page viewer, which holds at most 512 files a page.

Usage: python3 tools/pack_preview_for_viewer.py <preview folder> <target folder> <manifest folder> [most pictures]

The director's helper for showing a preview build as a private page. It is not part of the site and the site's
build does not use it. Needs Python 3 with Pillow. After it, run `node site/tools/check-preview.mjs <target folder>`.

Without the last argument it keeps as many pictures as there is room for: 509 files, three fewer than the
viewer takes, less the files that are not pictures.

The build keeps every picture in several sizes. This copy keeps fewer sizes:
where two sizes of one picture are close, the smaller file goes and every mention of it names the next
larger one instead, so nothing gets less sharp. Rules:
  - a picture file that is named anywhere but in an <img>/<source> src or srcset stays (scripts use those);
  - a file is only ever replaced by one of the same picture, at least as wide, with the same shape (1 px);
  - in a srcset with widths ("300w") the width written is the true width of the file now named;
  - the largest size of every picture stays.
Kept pictures are renamed p001.webp ... in name order. index.html gets the viewer's search line.
Writes batches of at most 256 files to <manifest folder>/batch-N.json.

The target folder is emptied first. So it must be missing, empty, or a copy an earlier run made: those hold the file
.made-by-a-mitin-tool, which is in no batch. Any other target is refused, and so is the source or the repository.
"""
import json, os, re, shutil, sys
from pathlib import Path
from PIL import Image

# In every folder this tool makes, and the same in design/concepts/round-1/tools/bundle.py.
MARKER = '.made-by-a-mitin-tool'

def refuse_wrong_target(target, sources, repository):
    """Stops, before anything is deleted, unless the target is missing, empty, or made by this tool or its sister."""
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

src, dst, man = (os.path.realpath(p) for p in sys.argv[1:4])
MOST_FILES = 509
refuse_wrong_target(Path(dst), [Path(src)], Path(__file__).resolve().parent.parent)
if os.path.exists(dst):
    shutil.rmtree(dst)
os.makedirs(dst)
marker = os.path.join(dst, MARKER)
open(marker, 'w').close()
shutil.copytree(src, dst, symlinks=False, dirs_exist_ok=True)
os.makedirs(man, exist_ok=True)
A = os.path.join(dst, 'assets')

pictures = sorted(n for n in os.listdir(A) if n.endswith('.webp'))
assert all(re.fullmatch(r'[A-Za-z0-9._-]+', n) for n in pictures)
others = sum(len(found) for _, _, found in os.walk(dst)) - len(pictures) - 1   # without the marker
MOST = int(sys.argv[4]) if len(sys.argv) > 4 else MOST_FILES - others
GROUP = re.compile(r'(.+?\.[A-Za-z0-9_-]{8})(?:_[A-Za-z0-9_-]+)?\.webp$')
group = {p: GROUP.match(p).group(1) for p in pictures}
size = {p: Image.open(os.path.join(A, p)).size for p in pictures}
weight = {p: os.path.getsize(os.path.join(A, p)) for p in pictures}

TOKEN = re.compile(r'[A-Za-z0-9._-]+\.webp')
TAG = re.compile(r'<(?:img|source)\b(?:"[^"]*"|\'[^\']*\'|[^\'">])*>', re.I)
ATTR = re.compile(r'\s(src|srcset)="([^"]*)"', re.I)

pages = []
for folder, _, found in os.walk(dst):
    for name in found:
        full = os.path.join(folder, name)
        if name.endswith('.html'):
            pages.append(full)
        elif name.endswith(('.css', '.js', '.mjs', '.json', '.svg')):
            with open(full, encoding='utf-8') as f:
                assert not TOKEN.search(f.read()), f'{full} names a picture: not handled'

# Which files are named outside src and srcset of pictures: those stay as they are.
elsewhere = set()
for page in pages:
    with open(page, encoding='utf-8', newline='') as f:
        text = f.read()
    assert "srcset='" not in text and "src='" not in text
    rest = TAG.sub(lambda tag: ATTR.sub(' ', tag.group(0)), text)
    elsewhere.update(w for w in TOKEN.findall(rest) if w in size)

def fits(small, large):
    """`large` can stand in for `small`: same picture, at least as wide, same shape to the pixel."""
    (w, h), (W, H) = size[small], size[large]
    return group[small] == group[large] and W >= w and abs(H * w / W - h) <= 1.0

def choose(ratio):
    kept, stand_in = [], {}
    order = sorted(pictures, key=lambda p: (group[p], -size[p][0], p not in elsewhere, '_' in p[len(group[p]):], -weight[p]))
    for p in order:
        near = [k for k in kept if fits(p, k) and size[k][0] <= ratio * size[p][0]]
        if p in elsewhere or not near:
            kept.append(p)
            stand_in[p] = p
        else:
            stand_in[p] = min(near, key=lambda k: (size[k][0], k))
    return kept, stand_in

ratio = 1.0
while True:
    kept, stand_in = choose(ratio)
    if len(kept) <= MOST:
        break
    ratio = round(ratio + 0.02, 2)
    assert ratio < 4, 'cannot fit'

names = {old: f'p{i:03d}.webp' for i, old in enumerate(sorted(kept), 1)}
final = {p: names[stand_in[p]] for p in pictures}
changed_width = 0

def address(old_address):
    head, _, word = old_address.rpartition('/')
    assert word in final, old_address
    return (head + '/' if head else '') + final[word], word

def new_srcset(value):
    global changed_width
    out, seen = [], set()
    for part in [c.strip() for c in value.split(',') if c.strip()]:
        bits = part.split()
        assert 1 <= len(bits) <= 2, value
        new, word = address(bits[0])
        mark = bits[1] if len(bits) == 2 else ''
        if mark.endswith('w'):
            true = f'{size[stand_in[word]][0]}w'
            changed_width += true != mark
            mark = true
        entry = (new + ' ' + mark).strip()
        key = (new, mark) if not mark.endswith('w') else mark
        if key in seen:
            continue
        seen.add(key)
        out.append(entry)
    return ', '.join(out)

def new_tag(tag):
    def attribute(m):
        name, value = m.group(1), m.group(2)
        if not TOKEN.search(value):
            return m.group(0)
        return f' {name}="{new_srcset(value) if name.lower() == "srcset" else address(value.strip())[0]}"'
    return ATTR.sub(attribute, tag.group(0))

for page in pages:
    with open(page, encoding='utf-8', newline='') as f:
        text = f.read()
    marks = []
    def hold(tag):
        marks.append(new_tag(tag))
        return f'\x00{len(marks) - 1}\x00'
    text = TAG.sub(hold, text)
    text = TOKEN.sub(lambda m: final[m.group(0)] if m.group(0) in final else m.group(0), text)
    text = re.sub('\x00(\\d+)\x00', lambda m: marks[int(m.group(1))], text)
    if page == os.path.join(dst, 'index.html'):
        line = '<meta name="claude:search" content="Private preview of the new MITIN website: Home, the product catalog with its category and series pages, Wholesale, Contact, Brands, About and Privacy. Wording and product facts are drafts.">'
        assert text.count('</title>') == 1 and 'claude:search' not in text
        text = text.replace('</title>', '</title>' + line, 1)
    with open(page, 'w', encoding='utf-8', newline='') as f:
        f.write(text)

for p in pictures:
    full = os.path.join(A, p)
    if p in names:
        os.rename(full, os.path.join(A, names[p]))
    else:
        os.remove(full)

files = []
for folder, _, found in os.walk(dst):
    for name in found:
        full = os.path.join(folder, name)
        if full == marker:
            continue
        files.append({'as': os.path.relpath(full, dst).replace(os.sep, '/'), 'path': full})
is_picture = lambda f: f['as'].startswith('assets/p') and f['as'].endswith('.webp')
files.sort(key=lambda f: (f['as'] != 'index.html', not f['as'].endswith('.html'), is_picture(f), f['as']))
for old in os.listdir(man):
    if old.startswith('batch-'):
        os.remove(os.path.join(man, old))
batches = [files[i:i + 256] for i in range(0, len(files), 256)]
for n, batch in enumerate(batches, 1):
    with open(os.path.join(man, f'batch-{n}.json'), 'w') as f:
        json.dump(batch, f)
grow = [size[stand_in[p]][0] / size[p][0] for p in pictures if stand_in[p] != p]
print(json.dumps({'files': len(files), 'not pictures': others, 'pictures kept': len(kept), 'of': len(pictures), 'named elsewhere (kept as is)': len(elsewhere),
                  'closeness used': ratio, 'largest step up in width': round(max(grow), 2) if grow else 1,
                  'srcset widths corrected': changed_width, 'batches': [len(b) for b in batches],
                  'bytes': sum(os.path.getsize(f['path']) for f in files)}))
