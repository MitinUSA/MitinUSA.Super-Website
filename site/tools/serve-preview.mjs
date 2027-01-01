// Imitates the private page viewer: serves files under an unknown folder address, has no folder
// index, and refuses names that start with "_" or ".". Like any web host it does not send a file again that
// the browser still has. With --compress it also sends text files packed with gzip, as a web host does.
// With --host-files it is a web host instead: it serves folder addresses, applies the folder's _redirects and
// _headers, and answers an address that does not exist with 404.html. Only for a build that is served at "/".
// Usage: node tools/serve-preview.mjs <dir> <port> <prefix> [--compress] [--host-files]
import { createHash } from 'node:crypto';
import http from 'node:http';
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { gzip } from 'node:zlib';

const [dir, port, prefixArgument, ...flags] = process.argv.slice(2);
const compress = flags.includes('--compress'), hostFiles = flags.includes('--host-files');
if (!dir || !port || !prefixArgument || flags.some(flag => !['--compress', '--host-files'].includes(flag)) || (hostFiles && prefixArgument !== '/')) {
  console.error('Usage: node tools/serve-preview.mjs <dir> <port> <prefix> [--compress] [--host-files], with --host-files only at "/"');
  process.exit(1);
}
const root = path.resolve(dir);
const prefix = `/${prefixArgument}/`.replace(/\/+/g, '/');
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

/** What a web host packs. Pictures and fonts are packed already. */
const TEXT = new Set(['.html', '.css', '.js', '.mjs', '.json', '.svg', '.xml', '.txt']);
const pack = promisify(gzip);
const takesGzip = ({ headers }) => (headers['accept-encoding'] ?? '').split(',').some(one => {
  const [name, quality = 'q=1'] = one.split(';');
  return name.trim() === 'gzip' && Number(quality.split('=')[1]) > 0;
});

/** The lines of a host file that say something. */
const hostLines = name => hostFiles ? readFileSync(path.join(root, name), 'utf8').split('\n').filter(line => line.trim() && !line.trim().startsWith('#')) : [];
const bare = pathname => pathname.replace(/\/$/, '');
/** By the old address without its closing slash, because a host takes it with and without one. */
const redirects = new Map(hostLines('_redirects').map(line => line.trim().split(/\s+/)).map(([from, location, code]) => [bare(from), { location, code: Number(code) }]));
/** The blocks of _headers: the addresses each covers ("*" stands for anything), and its headers. */
const blocks = [];
for (const line of hostLines('_headers')) {
  if (!/^\s/.test(line)) blocks.push({ covers: new RegExp(`^${line.trim().split('*').map(part => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*')}$`), headers: {} });
  else {
    const [, name, value] = line.match(/^\s*([^:\s]+):\s*(.*?)\s*$/);
    blocks.at(-1).headers[name.toLowerCase()] = value;
  }
}
const headersFor = pathname => Object.assign({}, ...blocks.filter(({ covers }) => covers.test(pathname)).map(({ headers }) => headers));

async function find(address) {
  let pathname = decodeURIComponent(address.split('?')[0]);
  if (hostFiles && pathname.endsWith('/')) pathname += 'index.html';
  if (!pathname.startsWith(prefix)) return null;
  const parts = pathname.slice(prefix.length).split('/');
  // An empty part is a folder address; the "." rule also stops "..".
  if (parts.some(part => part === '' || /^[_.]/.test(part))) return null;
  const file = path.join(root, ...parts);
  const ending = path.extname(file);
  return { type: TYPES[ending] ?? 'application/octet-stream', text: TEXT.has(ending), body: await readFile(file) };
}

const server = http.createServer(async (request, response) => {
  const pathname = request.url.split('?')[0];
  const redirect = redirects.get(bare(pathname));
  if (redirect) {
    response.writeHead(redirect.code, { location: redirect.location }).end();
    return;
  }
  // A missing file, a folder or a malformed address is simply not found.
  const exact = await find(request.url).catch(() => null);
  const found = exact ?? (hostFiles ? await find('/404.html').catch(() => null) : null);
  if (!found) {
    response.writeHead(404, { 'content-type': 'text/plain' }).end('Not found');
    return;
  }
  const packed = compress && found.text && takesGzip(request);
  const body = packed ? await pack(found.body) : found.body;
  const headers = { ...(compress && found.text && { vary: 'accept-encoding' }), ...(packed && { 'content-encoding': 'gzip' }), ...headersFor(pathname) };
  const etag = `"${createHash('sha1').update(body).digest('hex')}"`;
  const same = exact && request.headers['if-none-match'] === etag;
  response.writeHead(same ? 304 : exact ? 200 : 404, { 'content-type': found.type, 'cache-control': 'no-cache', etag, ...headers }).end(same ? undefined : body);
});

server.listen(Number(port), '127.0.0.1', () => console.log('listening'));
