#!/usr/bin/env python3
"""Turn the written site design (Markdown) into one self-contained reading page.

Usage:
    python3 tools/build-design-page.py

Reads  docs/superpowers/specs/2026-12-31-mitin-site-design.md
Writes design/review/site-design/index.html

Needs pandoc. The Markdown file stays the source of truth: change it, then run this again.
"""
import pathlib
import re
import subprocess

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "docs/superpowers/specs/2026-12-31-mitin-site-design.md"
OUT = ROOT / "design/review/site-design/index.html"

BUILDER_SECTIONS = ("6.", "8.")  # sections written for the builder, not the owner

md = SRC.read_text(encoding="utf-8")

# The title and the status list at the top are drawn by the page header instead.
head, body_md = md.split("\n## ", 1)
body_md = "## " + body_md
status = dict(
    (m.group(1).strip().rstrip(":"), m.group(2).strip())
    for m in re.finditer(r"^- \*\*(.+?)\*\*\s*(.+)$", head, flags=re.M)
)

html = subprocess.run(
    ["pandoc", "-f", "gfm", "-t", "html5", "--no-highlight", "--wrap=none"],
    input=body_md, capture_output=True, text=True, check=True,
).stdout

# Tables scroll sideways inside their own box, never the page.
html = html.replace("<table>", '<div class="table"><table>').replace("</table>", "</table></div>")

# A color chip beside every color value.
html = re.sub(
    r"<code>(#[0-9A-Fa-f]{6})</code>",
    r'<span class="chip"><i style="background:\1"></i><code>\1</code></span>',
    html,
)

# Split into sections at each h2, and collect the contents list.
parts = re.split(r'(?=<h2 id=")', html)
sections, toc = [], []
for part in parts:
    m = re.match(r'<h2 id="([^"]+)">(.*?)</h2>', part, flags=re.S)
    if not m:
        continue
    sid, title = m.group(1), re.sub(r"<[^>]+>", "", m.group(2))
    builder = title.startswith(BUILDER_SECTIONS)
    num, _, name = title.partition(" ")
    label = '<span class="tag">For the builder</span>' if builder else ""
    part = part.replace(
        m.group(0),
        f'<h2><span class="num">{num.rstrip(".")}</span>{name}{label}</h2>',
        1,
    )
    part = re.sub(r'<h3 id="[^"]+">', "<h3>", part)
    sections.append(f'<section id="{sid}"{" class=\"builder\"" if builder else ""}>\n{part}</section>')
    toc.append(
        f'<li{" class=\"builder\"" if builder else ""}><a href="#{sid}"><span>{num.rstrip(".")}</span>{name}</a></li>'
    )

rooms = [
    ("Snoopy Pastel", "#C3D2E3", "#19367B"),
    ("Line Friends", "#F4E291", "#7A3F26"),
    ("Hangyodon", "#B7DADD", "#0D5566"),
    ("Kuromi Goth", "#D3C5DF", "#43264A"),
]
rooms_html = "".join(
    f'<li style="background:{bg};color:{fg}">{name}</li>' for name, bg, fg in rooms
)

page = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>MITIN website design</title>
<meta name="claude:search" content="The written design for the new MITIN company website in the Daylight Gallery direction: what the site is for, its pages, colors, type, motion, 3D product viewer, inquiry path and order of work. A reading page with a contents list, tables and color chips on off-white paper with green links. Also called a design document, site specification or design brief.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..700&family=Hanken+Grotesk:wght@400..600&display=swap">
<style>
/* Layout idea: a gallery wall text. Contents list pinned at the left, one reading column, facts in ruled tables.
   One light world by choice: this page shows the site's own daylight palette. */
:root {{
  color-scheme: light;
  --paper: #F4F1EA;
  --chalk: #FBFAF6;
  --ink: #14130F;
  --graphite: #5B584F;
  --line: #D8D3C6;
  --green: #075543;
  --display: "Bricolage Grotesque", "Helvetica Neue", Arial, sans-serif;
  --text: "Hanken Grotesk", "Helvetica Neue", Arial, sans-serif;
}}
*, *::before, *::after {{ box-sizing: border-box; }}
html {{ scroll-behavior: smooth; scroll-padding-top: 24px; }}
body {{
  margin: 0; background: var(--paper); color: var(--ink);
  font: 400 17px/1.6 var(--text); -webkit-font-smoothing: antialiased;
}}
a {{ color: var(--green); text-underline-offset: 3px; }}
a:focus-visible {{ outline: 2px solid var(--green); outline-offset: 3px; }}

header.top {{ border-bottom: 1px solid var(--line); }}
.top .inner {{ max-width: 1120px; margin: 0 auto; padding: 40px 24px 32px; display: grid; gap: 20px; }}
.kicker {{ font: 600 13px/1 var(--text); letter-spacing: .08em; text-transform: uppercase; color: var(--graphite); margin: 0; }}
h1 {{ font: 600 clamp(34px, 6vw, 60px)/1.02 var(--display); letter-spacing: -.02em; margin: 0; text-wrap: balance; }}
.status {{ display: flex; flex-wrap: wrap; gap: 8px 10px; margin: 0; padding: 0; list-style: none; font-size: 15px; }}
.status li {{ background: var(--chalk); border: 1px solid var(--line); padding: 6px 12px; }}
.status li.wait {{ background: var(--green); border-color: var(--green); color: var(--chalk); font-weight: 600; }}
.status b {{ font-weight: 600; }}
.rooms {{ display: grid; grid-template-columns: repeat(4, 1fr); gap: 0; margin: 4px 0 0; padding: 0; list-style: none; }}
.rooms li {{ padding: 18px 12px 12px; font: 600 clamp(13px, 2.2vw, 20px)/1.1 var(--display); letter-spacing: -.01em; min-width: 0; overflow-wrap: anywhere; }}
.lede {{ max-width: 62ch; margin: 0; color: var(--graphite); }}

.wrap {{ max-width: 1120px; margin: 0 auto; padding: 0 24px 96px; display: grid; gap: 48px; grid-template-columns: minmax(0, 1fr); }}
nav.toc {{ padding-top: 32px; }}
nav.toc p {{ font: 600 13px/1 var(--text); letter-spacing: .08em; text-transform: uppercase; color: var(--graphite); margin: 0 0 12px; }}
nav.toc ol {{ list-style: none; margin: 0; padding: 0; display: grid; gap: 2px; }}
nav.toc a {{ display: flex; gap: 10px; padding: 7px 0; color: var(--ink); text-decoration: none; font-size: 15.5px; line-height: 1.3; }}
nav.toc a:hover {{ color: var(--green); text-decoration: underline; }}
nav.toc a span {{ color: var(--graphite); font-variant-numeric: tabular-nums; min-width: 1.2em; }}
nav.toc li.builder a {{ color: var(--graphite); }}
@media (min-width: 980px) {{
  .wrap {{ grid-template-columns: 230px minmax(0, 1fr); gap: 64px; }}
  nav.toc {{ position: sticky; top: 0; align-self: start; max-height: 100vh; overflow: auto; padding-bottom: 24px; }}
}}

main {{ min-width: 0; }}
section {{ padding-top: 40px; margin-top: 8px; border-top: 1px solid var(--line); }}
section:first-child {{ border-top: 0; margin-top: 0; padding-top: 32px; }}
h2 {{ font: 600 clamp(26px, 3.6vw, 36px)/1.1 var(--display); letter-spacing: -.015em; margin: 0 0 20px; text-wrap: balance; display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 14px; }}
h2 .num {{ font: 600 15px/1 var(--text); color: var(--graphite); font-variant-numeric: tabular-nums; border: 1px solid var(--line); background: var(--chalk); padding: 6px 9px; align-self: center; }}
h2 .tag {{ font: 600 12px/1 var(--text); letter-spacing: .06em; text-transform: uppercase; color: var(--graphite); border: 1px solid var(--line); padding: 6px 9px; align-self: center; }}
h3 {{ font: 600 21px/1.2 var(--display); letter-spacing: -.01em; margin: 36px 0 12px; text-wrap: balance; }}
p, ul, ol {{ max-width: 68ch; margin: 0 0 16px; }}
ul, ol {{ padding-left: 1.25em; }}
li {{ margin: 0 0 6px; }}
li > ul, li > ol {{ margin: 6px 0 0; }}
strong {{ font-weight: 600; }}
code {{ font: 500 .88em/1.3 ui-monospace, "SF Mono", Menlo, Consolas, monospace; background: var(--chalk); border: 1px solid var(--line); padding: 1px 5px; overflow-wrap: anywhere; }}
.chip {{ display: inline-flex; align-items: center; gap: 7px; white-space: nowrap; }}
.chip i {{ width: 18px; height: 18px; border: 1px solid rgba(20, 19, 15, .25); display: inline-block; }}
blockquote {{ margin: 0 0 16px; padding: 12px 16px; background: var(--chalk); border-left: 3px solid var(--green); max-width: 68ch; }}
blockquote p {{ margin: 0; }}

.table {{ overflow-x: auto; margin: 0 0 22px; border: 1px solid var(--line); background: var(--chalk); }}
table {{ border-collapse: collapse; width: 100%; font-size: 15.5px; line-height: 1.45; }}
th, td {{ text-align: left; vertical-align: top; padding: 10px 14px; border-bottom: 1px solid var(--line); min-width: 7.5em; }}
th {{ font-weight: 600; font-size: 13px; letter-spacing: .05em; text-transform: uppercase; color: var(--graphite); background: var(--paper); }}
tr:last-child td {{ border-bottom: 0; }}
td:first-child {{ font-weight: 600; }}

section.builder > :not(h2) {{ color: #33312B; }}
.reply {{ margin-top: 48px; padding: 24px; background: var(--green); color: var(--chalk); }}
.reply h2 {{ margin-bottom: 10px; }}
.reply p {{ margin: 0; max-width: 60ch; }}
@media (max-width: 520px) {{
  body {{ font-size: 16px; }}
  .top .inner {{ padding: 28px 16px 24px; }}
  .wrap {{ padding: 0 16px 64px; }}
  .rooms {{ grid-template-columns: repeat(2, 1fr); }}
}}
@media (prefers-reduced-motion: reduce) {{ html {{ scroll-behavior: auto; }} }}
</style>
</head>
<body>
<header class="top">
  <div class="inner">
    <p class="kicker">Written design</p>
    <h1>MITIN website design</h1>
    <ul class="status">
      <li class="wait">Approved 31 December 2026</li>
      <li><b>Date</b> {status.get("Date", "")}</li>
      <li><b>Direction</b> Daylight Gallery</li>
      <li>Nothing here is built yet</li>
    </ul>
    <p class="lede">Sections 1 to 5 and 7 are written for you. Sections 6 and 8 are technical notes for the builder; you can skip them.</p>
    <ul class="rooms" aria-label="The four room colors chosen so far">{rooms_html}</ul>
  </div>
</header>
<div class="wrap">
  <nav class="toc" aria-label="Contents">
    <p>Contents</p>
    <ol>
      {"".join(toc)}
    </ol>
  </nav>
  <main>
    {"".join(sections)}
    <div class="reply">
      <h2>How to answer</h2>
      <p>You approved this design on 31 December 2026. To change anything, tell me in the chat. This page cannot send anything.</p>
    </div>
  </main>
</div>
</body>
</html>
"""

OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(page, encoding="utf-8")
print(f"wrote {OUT.relative_to(ROOT)}: {len(page):,} bytes, {len(sections)} sections")
