// Checks that the public build shows nothing that waits for the owner: no picture on hold, no record on
// hold by name or id, no text on hold, no "to confirm", and nothing of the style guide. And that no page asks
// search engines to stay out, as the preview's pages do. And that every address in a page that stays on the site
// leads to a file of the build, and its "#" part to a part of that page. Two uses of a held name or id are let
// through: in the tags of a confirmed series' family on the High Up page ("withoutFamilies" below), and as the
// first of two lines that together are a name of a record ("joinedNames" below). Each says what it cannot see. Both
// work on the raw page, so they also apply where those tags stand in a comment, an inline script or an attribute value.
// A trial build, which says so itself with a file at its top (host-files.mjs), is refused at once.
// A build without a Privacy page passes, with a warning.
// Runs at the end of "npm run build".
// Usage: node tools/check-public.mjs [folder] [records folder]   (default: dist/site, src/content)
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { groupId } from '../src/lib/catalog.ts';
import { ADDRESS } from '../src/lib/site-pages.ts';
import { DO_NOT_UPLOAD } from './host-files.mjs';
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
else if (existsSync(path.join(root, DO_NOT_UPLOAD.name))) problem(DO_NOT_UPLOAD.name, 'this folder is a trial build and must never be put on a web host. The public build is made by "npm run build"');
finish();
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

/** The High Up page, where each family of series has its heading. */
const FAMILIES_PAGE = `${ADDRESS['sparkling-water'].slice(1)}index.html`;
/** What the tags of a family's group say: its id, its heading's id and its name. Only of families with a confirmed series. */
const familyWords = new Set(records.filter(({ family, status }) => family && status === 'confirmed')
  .flatMap(({ family }) => [groupId(family), `group-${groupId(family)}`, family]));
/** The tags of a group as CatalogPage.astro writes them, letter for letter: its section, its heading, its table. */
const GROUP_TAGS = new RegExp([
  '<section class="group" id="([^"]*)" aria-label(?:ledby)?="([^"]*)">',
  '<h2 id="(group-[^"]*)">([^<]*)</h2>',
  '<table class="buyers(?: with-origin)?" role="table" aria-label(?:ledby)?="([^"]*)" data-view="rows">',
].join('|'), 'g');
/**
 * The High Up page without the headings of its families. "Transformers" and "Line Friends" are each the name of a
 * family and of a series in it. Once another series of the family is confirmed, its family is too, and the heading
 * is right while the series of that name still waits.
 * What the check cannot see because of this, on this one page: any held name or id that is, or is part of, the name
 * or id of a family with a confirmed series, where it stands exactly in these tags. That is the series with its
 * family's name, and also a held brand or product with that name, a held series of another family with that name, a
 * held id equal to the family's id, and a held name that is part of the family's name. The check looks at the tags
 * alone: not at what is in the group, nor how often the tags are there. It looks at the raw page, so the same holds
 * where these tags stand in a comment, an inline script or an attribute value. Everywhere else on the page such a
 * name or id is found: in a card, a row, a link, a button or an address. So is everything if the tags change:
 * the check then stops a build that is right. What takes their place keeps the words before and after them apart.
 */
const withoutFamilies = html => html.replace(GROUP_TAGS, (tag, ...groups) =>
  groups.slice(0, 5).every(word => word === undefined || familyWords.has(plain(word))) ? '<>' : tag);

/**
 * A name that stands in two lines, each in its span, is one name: "Transformers" above "Ukiyoe" is not "Transformers".
 * Only for spans without attributes, as the lettering has them, and only where the two together are exactly a name
 * of a record. If that one is held, it is found here. The second line is looked at once more, alone.
 * What the check cannot see because of this, on any page: a held name in the first of two such neighbours that
 * together spell another record's confirmed name, also where they were not meant as one. That can be a series
 * ("Transformers", "Ukiyoe") or a brand ("Paldo", "Kokomen"). It looks at the raw page, so the same holds where such
 * spans stand in a comment, an inline script or an attribute value, for example
 * title="<span>Tide</span><span>Pool</span>".
 */
const joinedNames = html => html.replace(/<span>([^<]*)<\/span>(?=\s*<span>([^<]*)<\/span>)/g, (span, above, below) =>
  names.includes(plain(`${above} ${below}`)) ? `<>${above} ${below}<>` : span);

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
  const written = await readFile(path.join(root, file), 'utf8');
  const text = plain(written);
  let named = text;
  if (/\.html?$/i.test(file)) {
    named = plain(joinedNames(file === FAMILIES_PAGE ? withoutFamilies(written) : written));
    for (const word of WORDS) if (text.includes(word)) problem(file, `contains "${word}"`);
    if (STAY_OUT.test(text)) problem(file, 'asks search engines to stay out, which only the preview may');
    checkLinks(file);
  }
  for (const name of new Set(named.match(anyName))) if (held.has(name)) problem(file, `names "${name}", which is on hold`);
  const line = inOneLine(text);
  for (const { id, body } of heldTexts) {
    if (line.includes(body)) problem(file, `holds the text "${id}", which is on hold`);
  }
}
if (!files.length) problem(root, 'has no files');

finish();
console.log(`public ok: ${files.length} files`);
// Right for a build to look at, and not for one that visitors write to: the notice has to be there on the first day.
if (!isFile.has('privacy/index.html')) console.log('warning: this build has no Privacy page, because no privacy text is confirmed. Do not put it on a public address like this.');
