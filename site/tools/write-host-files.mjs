// Writes what a web host and a search engine need into a built folder, from the pages that are in it:
// _redirects, _headers, robots.txt and, when SITE_URL names the site's address, sitemap.xml. Not for the
// portable preview: its viewer refuses names that start with "_".
// --remove takes them out again and ends with an error: a build that fails the public check must not look ready
// to upload.
// --trial is for the trial build, which marks records as confirmed for tests only: its robots.txt shuts every search
// engine out, and DO-NOT-UPLOAD.txt says what the folder is.
// Usage: node tools/write-host-files.mjs <folder> [--remove | --trial]
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { DO_NOT_UPLOAD, headersText, redirectLines, robotsTxt, SHUT_OUT, siteAddress, sitemapXml } from './host-files.mjs';

const NAMES = ['_redirects', '_headers', 'robots.txt', 'sitemap.xml'];

function stop(text) {
  console.error(text);
  process.exit(1);
}
/** What `make` gives, or its error as one sentence. */
function orStop(make) {
  try { return make(); } catch (error) { return stop(error.message); }
}
if (!process.argv[2]) stop('Usage: node tools/write-host-files.mjs <folder> [--remove | --trial]');
// A mistyped --trial would else give the trial build the files of the public one.
const [flag, ...more] = process.argv.slice(3);
if (more.length || ![undefined, '--remove', '--trial'].includes(flag)) {
  stop(`Nothing was written: "${[flag, ...more].join(' ')}" is not known. Usage: node tools/write-host-files.mjs <folder> [--remove | --trial]`);
}
const root = path.resolve(process.argv[2]);
if (!existsSync(root)) stop(`${root}: no such folder. Build the site first.`);
if (flag === '--remove') {
  for (const name of NAMES) await rm(path.join(root, name), { force: true });
  stop(`${root}: the build did not pass the public check, so its files for a web host are removed. Do not upload it.`);
}
const trial = flag === '--trial';
const site = orStop(() => siteAddress(process.env.SITE_URL));

const files = (await readdir(root, { recursive: true })).map(file => file.split(path.sep).join('/')).filter(file => file.endsWith('.html')).sort();
if (!files.length) stop(`${root}: has no pages.`);
/** "products/index.html" is the page at "/products/". "Not found" is a file of its own. */
const addresses = files.map(file => `/${file.replace(/(^|\/)index\.html$/, '$1')}`).sort();

/** A script without a type, or with one of these, runs. Any other is data, such as JSON, and needs no leave. */
const RUNS = /^(?:|module|importmap|speculationrules|(?:text|application)\/(?:java|ecma)script)$/i;
const attribute = (attributes, name) => {
  const found = attributes.match(new RegExp(`(?:^|\\s)${name}(?:\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+)))?(?=\\s|$|/)`, 'i'));
  return found && (found[1] ?? found[2] ?? found[3] ?? '');
};
// One list for all pages, because the client router swaps one page into another under the first one's headers.
// A browser turns every line end into LF before it hashes a script, and so does this.
const hashes = new Set();
for (const file of files) {
  const html = await readFile(path.join(root, file), 'utf8');
  for (const [, attributes, script] of html.matchAll(/<script\b((?:"[^"]*"|'[^']*'|[^'">])*)>([\s\S]*?)<\/script\s*>/gi)) {
    if (attribute(attributes, 'src') !== null || !RUNS.test((attribute(attributes, 'type') ?? '').trim())) continue;
    hashes.add(createHash('sha256').update(script.replace(/\r\n?/g, '\n')).digest('base64'));
  }
}

const made = {
  _redirects: `${redirectLines(addresses).join('\n')}\n`,
  _headers: orStop(() => headersText([...hashes])),
  'robots.txt': trial ? SHUT_OUT : robotsTxt(site),
  'sitemap.xml': sitemapXml(site, addresses),
  ...(trial && { [DO_NOT_UPLOAD.name]: DO_NOT_UPLOAD.text }),
};
for (const [name, text] of Object.entries(made)) {
  if (text === undefined) await rm(path.join(root, name), { force: true });
  else await writeFile(path.join(root, name), text);
}
const longest = Math.max(...made._headers.split('\n').map(line => line.length));
console.log(`host files ok: ${Object.keys(made).filter(name => made[name] !== undefined).join(', ')} (${addresses.length} pages, ${hashes.size} inline script${hashes.size === 1 ? '' : 's'}, longest header line ${longest} characters)`);
