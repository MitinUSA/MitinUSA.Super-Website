// Imitates the private page viewer: serves files under an unknown folder address, has no folder
// index, and refuses names that start with "_" or ".". Like any web host it does not send a file again that
// the browser still has. With --compress it also sends text files packed with gzip, as a web host does.
// Usage: node tools/serve-preview.mjs <dir> <port> <prefix> [--compress]
import { createHash } from 'node:crypto';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { gzip } from 'node:zlib';

const [dir, port, prefixArgument, flag] = process.argv.slice(2);
if (!dir || !port || !prefixArgument || (flag && flag !== '--compress')) {
  console.error('Usage: node tools/serve-preview.mjs <dir> <port> <prefix> [--compress]');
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

async function find(address) {
  const pathname = decodeURIComponent(address.split('?')[0]);
  if (!pathname.startsWith(prefix)) return null;
  const parts = pathname.slice(prefix.length).split('/');
  // An empty part is a folder address; the "." rule also stops "..".
  if (parts.some(part => part === '' || /^[_.]/.test(part))) return null;
  const file = path.join(root, ...parts);
  const ending = path.extname(file);
  return { type: TYPES[ending] ?? 'application/octet-stream', text: TEXT.has(ending), body: await readFile(file) };
}

const server = http.createServer(async (request, response) => {
  // A missing file, a folder or a malformed address is simply not found.
  const found = await find(request.url).catch(() => null);
  if (!found) {
    response.writeHead(404, { 'content-type': 'text/plain' }).end('Not found');
    return;
  }
  const packed = flag && found.text && takesGzip(request);
  const body = packed ? await pack(found.body) : found.body;
  const headers = flag && found.text ? { vary: 'accept-encoding', ...(packed && { 'content-encoding': 'gzip' }) } : {};
  const etag = `"${createHash('sha1').update(body).digest('hex')}"`;
  const same = request.headers['if-none-match'] === etag;
  response.writeHead(same ? 304 : 200, { 'content-type': found.type, 'cache-control': 'no-cache', etag, ...headers }).end(same ? undefined : body);
});

server.listen(Number(port), '127.0.0.1', () => console.log('listening'));
