// Checks that the public build shows nothing that waits for the owner: no picture on hold, no record on
// hold by name or id, no text on hold, no "to confirm", and nothing of the style guide. And that no page asks
// search engines to stay out, as the preview's pages do. And that every address in a page that stays on the site
// leads to a file of the build, and its "#" part to a part of that page. Runs at the end of "npm run build".
// Usage: node tools/check-public.mjs [folder] [records folder]   (default: dist/site, src/content)
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { addressesIn, baseOf, elements } from './page-links.mjs';
import { contentFolder, readRecords } from './records.mjs';

const root = path.resolve(process.argv[2] ?? fileURLToPath(new URL('../dist/site', import.meta.url)));
const content = process.argv[3] ? path.resolve(process.argv[3]) : contentFolder;
const WORDS = ['to confirm', '"hold"', '[case', 'styleguide'];
/** A page's request to search engines to leave it out. */
const STAY_OUT = /<meta\b(?=[^>]*\bname\s*=\s*["']?robots\b)(?=[^>]*\b(?:noindex|nofollow|none)\b)[^>]*>/i;
const ALIKE = .03;   // how far apart two shapes (width to height) may be and still be the same picture

const problems = [];
const problem = (file, text) => problems.push(`${file}: ${text}`);
const finish = () => {
  if (!problems.length) return;
  console.error(problems.join('\n'));
  process.exit(1);
};

if (!existsSync(root)) problem(root, 'no such folder. Run "npm run build" first.');
const records = [];
for (const kind of ['series', 'products', 'brands']) records.push(...(await readRecords(kind, text => problems.push(text), content)).values());
const texts = [...(await readRecords('texts', text => problems.push(text), content)).values()];
finish();

/** Every listed picture, by the name Astro keeps at the start of the names it writes. */
const pictures = Map.groupBy(
  records.flatMap(({ status, pictures = [] }) => pictures.map(picture => ({ ...picture, held: status !== 'confirmed' || picture.status !== 'cleared' }))),
  ({ file }) => path.parse(file).name,
);

/** The held picture this file is made from, if any. */
async function heldSource(file) {
  const [, name] = path.basename(file).match(/^(.+?)\.[^.]+\.\w+$/) ?? [, path.parse(file).name];
  const sources = pictures.get(name) ?? [];
  const held = sources.filter(source => source.held);
  if (!held.length || held.length === sources.length) return held[0];
  // Some series have a lineup photo and a carton of the same name, so the shape has to tell them apart.
  // Unless it is surely the cleared one, it counts as held.
  const { width, height } = await sharp(path.join(root, file)).metadata().catch(() => ({}));
  const fits = source => Math.abs(width / height / (source.width / source.height) - 1) < ALIKE;
  const cleared = sources.some(source => !source.held && fits(source)) && !held.some(fits);
  return cleared ? undefined : held[0];
}

// A category's own name, such as "high-up", is in the scripts of every build. It names no product.
const categories = new Set(records.map(({ category }) => category));
const held = new Set(), shown = new Set();
for (const { id, name, status } of records) {
  for (const word of [id, name]) if (!categories.has(word)) (status === 'confirmed' ? shown : held).add(word);
}
const escape = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// The longest first: "Transformers Ukiyoe" on a page is not the series "Transformers".
const names = [...held, ...shown].sort((a, b) => b.length - a.length);
const anyName = new RegExp(names.map(escape).join('|') || '(?!)', 'g');

/** The text as a reader or a script sees it, without the codes HTML, JSON and scripts may write for a letter. */
const plain = text => text
  .replace(/\\(?:u([0-9a-f]{4})|([^u]))/gi, (_, code, sign) => code ? String.fromCharCode(parseInt(code, 16)) : /[nrt]/.test(sign) ? ' ' : sign)
  .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
  .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
  .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

const inOneLine = text => text.replace(/\s+/g, ' ').trim();
/** Not the headings: they are everyday words, and no page shows one without its text. */
const heldTexts = texts.filter(({ status }) => status !== 'confirmed').map(({ id, body }) => ({ id, body: inOneLine(body) }));

const files = (await readdir(root, { recursive: true, withFileTypes: true })).filter(entry => !entry.isDirectory())
  .map(entry => path.relative(root, path.join(entry.parentPath, entry.name)).split(path.sep).join('/')).sort();

// A stand-in for the site's own address, which is not settled. An address with another start leaves the site.
const SITE = 'http://site.invalid/';
/** The address a host serves this file at: "products/index.html" is the page at "/products/". */
const urlOf = file => SITE + file.replace(/(^|\/)index\.html$/, '$1').split('/').map(encodeURIComponent).join('/');
const isFile = new Set(files);

/** Every page's elements and the ids on it, by its file. */
const pages = new Map();
for (const file of files.filter(file => /\.html?$/i.test(file))) {
  const all = elements(await readFile(path.join(root, file), 'utf8'));
  pages.set(file, { all, ids: new Set(all.flatMap(({ attributes }) => attributes.get('id') ?? [])) });
}

/** Says what is wrong with an address of a page, or returns undefined when it is fine. */
function fault(address, base) {
  if (!URL.canParse(address, base)) return 'is not a valid address';
  const url = new URL(address, base);
  if (url.origin !== new URL(SITE).origin) return;
  let pathname, part;
  try { [pathname, part] = [decodeURIComponent(url.pathname), decodeURIComponent(url.hash.slice(1))]; } catch { return 'is not a valid address'; }
  // An old address that only "_redirects" names is no file, so a link to it is dead too.
  const file = pathname.slice(1).replace(/(^|\/)$/, '$1index.html');
  if (!isFile.has(file)) return 'does not name a file';
  if (part && pages.has(file) && !pages.get(file).ids.has(part)) return `names a part that is not on ${file}`;
}

function checkLinks(page) {
  const { all } = pages.get(page);
  const base = baseOf(all, urlOf(page));
  for (const { tag, attributes } of all) {
    if (tag === 'base') continue;   // it names a folder; the links prove it is right
    for (const [name, address] of addressesIn(attributes)) {
      const text = fault(address, base);
      if (text) problem(page, `${name} "${address}" ${text}`);
    }
  }
}

for (const file of files) {
  if (/\.(webp|avif|png|jpe?g|gif|svg)$/i.test(file)) {
    const source = await heldSource(file);
    if (source) problem(file, `made from ${source.file}, which is on hold`);
  }
  if (/^assets\/previewOnly\..*\.css$/.test(file)) problem(file, "the style guide's style sheet");
  if (!/\.(html?|m?js|css|xml|txt)$/i.test(file)) continue;
  const text = plain(await readFile(path.join(root, file), 'utf8'));
  if (/\.html?$/i.test(file)) {
    for (const word of WORDS) if (text.includes(word)) problem(file, `contains "${word}"`);
    if (STAY_OUT.test(text)) problem(file, 'asks search engines to stay out, which only the preview may');
    checkLinks(file);
  }
  for (const name of new Set(text.match(anyName))) if (held.has(name)) problem(file, `names "${name}", which is on hold`);
  const line = inOneLine(text);
  for (const { id, body } of heldTexts) {
    if (line.includes(body)) problem(file, `holds the text "${id}", which is on hold`);
  }
}
if (!files.length) problem(root, 'has no files');

finish();
console.log(`public ok: ${files.length} files`);
