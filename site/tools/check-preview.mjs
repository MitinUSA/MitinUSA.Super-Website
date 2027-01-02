// Checks that the preview build opens in the private page viewer: names it accepts, no symlinks,
// no AVIF, and only relative addresses that name a real file, also in style sheets and in the JSON a page
// hands its scripts. And every page asks search engines to stay out.
// Usage: node tools/check-preview.mjs [folder]   (default: dist/preview)
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { addressesIn, baseOf, elements } from './page-links.mjs';

const root = path.resolve(process.argv[2] ?? fileURLToPath(new URL('../dist/preview', import.meta.url)));
const FAIRE = 'https://mitin.faire.com';
// A stand-in for the viewer's unknown folder. An address that climbs out of it is a fault.
const TOP = 'http://preview.invalid/some/folder/';

// The mark tools/pack_preview_for_viewer.py leaves at the top of the copy it makes: MARKER in tools/made_folder.py, in
// the top folder of the repository. The viewer never gets it.
const MARK = '.made-by-a-mitin-tool';

const files = new Set();
const problems = [];
const problem = (file, text) => problems.push(`${file}: ${text}`);

/** Lists every file, by its path from the top folder, and checks the names. */
async function walk(folder) {
  for (const entry of await readdir(path.join(root, folder), { withFileTypes: true })) {
    const name = path.posix.join(folder, entry.name);
    if (name === MARK) continue;
    if (/^[_.]/.test(entry.name)) problem(name, `name starts with "${entry.name[0]}"`);
    if (entry.isSymbolicLink()) problem(name, 'is a symlink');
    else if (entry.isDirectory()) await walk(name);
    else {
      files.add(name);
      if (/\.avif$/i.test(name)) problem(name, 'is an AVIF picture');
    }
  }
}

const SITE_FILE = /\.(?:webp|png|jpe?g|svg|json|js|css|woff2)$/i;

/** The attributes and the text of every script or style element. */
const blocks = (html, tag) =>
  [...html.replace(/<!--[\s\S]*?-->/g, '').matchAll(new RegExp(`<${tag}\\b((?:"[^"]*"|'[^']*'|[^'">])*)>([\\s\\S]*?)</${tag}\\s*>`, 'gi'))]
    .map(([, attributes, text]) => ({ attributes, text }));

/** The texts of every <script type="application/json">. */
const islands = html => blocks(html, 'script')
  .filter(({ attributes }) => /\stype\s*=\s*["']?application\/json\b/i.test(attributes)).map(({ text }) => text);

/** The addresses in a style sheet, each with what names it. "#name" alone is a part of the page itself. */
const cssAddresses = css =>
  [...css.replace(/\/\*[\s\S]*?\*\//g, '')
    .matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)"']*?))\s*\)|@import\s+(?:"([^"]*)"|'([^']*)')/gi)]
    .map(([, double, single, bare, ...imported]) => {
      const address = double ?? single ?? bare;
      return address === undefined ? ['@import', imported[0] ?? imported[1]] : ['url', address];
    })
    .filter(([, address]) => !address.startsWith('#'));

/** Every string in a parsed JSON value that looks like the address of a site file. */
function fileAddresses(value) {
  if (typeof value === 'string') return SITE_FILE.test(value) ? [value] : [];
  return value && typeof value === 'object' ? Object.values(value).flatMap(fileAddresses) : [];
}

/** Says what is wrong with an address, or returns undefined when it is fine. */
function fault(address, base) {
  if (address.startsWith('/')) return 'starts with "/"';
  if (!URL.canParse(address, base)) return 'is not a valid address';
  const url = new URL(address, base);
  if (url.protocol === 'mailto:' || url.protocol === 'data:' || url.origin === FAIRE) return;
  if (url.origin !== new URL(TOP).origin) return 'leads to another site';
  if (url.pathname.endsWith('/')) return 'ends in "/"';
  if (!url.pathname.startsWith(TOP.slice(url.origin.length))) return 'leads outside the preview';
  let file = url.pathname.slice(new URL(TOP).pathname.length);
  try { file = decodeURIComponent(file); } catch { return 'is not a valid address'; }
  if (!files.has(file)) return 'does not name a file';
}

const urlOf = file => new URL(file.split('/').map(encodeURIComponent).join('/'), TOP).href;

function checkAddresses(file, addresses, base) {
  for (const [name, address] of addresses) {
    const text = fault(address, base);
    if (text) problem(file, `${name} "${address}" ${text}`);
  }
}

function checkPage(page, html) {
  const all = elements(html);
  const base = baseOf(all, urlOf(page));

  const robots = all.filter(({ tag, attributes }) => tag === 'meta' && attributes.get('name')?.toLowerCase() === 'robots');
  if (!robots.some(({ attributes }) => attributes.get('content') === 'noindex, nofollow')) problem(page, 'does not ask search engines to stay out (<meta name="robots" content="noindex, nofollow">)');

  for (const { tag, attributes } of all) {
    if (tag === 'base') {
      // A <base> names a folder, so only its form is checked. The links below prove it is right.
      const href = attributes.get('href') ?? '';
      if (href.startsWith('/') || /^[a-z][a-z\d+.-]*:/i.test(href)) problem(page, `<base href="${href}"> is not relative`);
      continue;
    }
    checkAddresses(page, [...addressesIn(attributes), ...cssAddresses(attributes.get('style') ?? '')], base);
  }
  for (const { text } of blocks(html, 'style')) checkAddresses(page, cssAddresses(text), base);

  for (const island of islands(html)) {
    let data;
    try { data = JSON.parse(island); } catch { problem(page, 'holds JSON that cannot be read'); continue; }
    checkAddresses(page, fileAddresses(data).map(address => ['JSON address', address]), base);
  }
}

if (!existsSync(root)) {
  console.error(`${root}: no such folder. Run "npm run build:preview" first.`);
  process.exit(1);
}
await walk('');
if (!files.has('index.html')) problem('index.html', 'is missing');
for (const file of files) {
  if (/\.html?$/i.test(file)) checkPage(file, await readFile(path.join(root, file), 'utf8'));
  // A style sheet's addresses start from its own place, not from the page's.
  if (/\.css$/i.test(file)) checkAddresses(file, cssAddresses(await readFile(path.join(root, file), 'utf8')), urlOf(file));
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`preview ok: ${files.size} files`);
