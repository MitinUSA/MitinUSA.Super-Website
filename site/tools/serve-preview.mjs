// Imitates the private page viewer: serves files under an unknown folder address, has no folder
// index, and refuses names that start with "_" or ".". Like any web host it does not send a file again that
// the browser still has.
// Usage: node tools/serve-preview.mjs <dir> <port> <prefix>
import { createHash } from 'node:crypto';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const [dir, port, prefixArgument] = process.argv.slice(2);
if (!dir || !port || !prefixArgument) {
  console.error('Usage: node tools/serve-preview.mjs <dir> <port> <prefix>');
  process.exit(1);
}
const root = path.resolve(dir);
const prefix = `/${prefixArgument}/`.replace(/\/+/g, '/');
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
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

async function find(address) {
  const pathname = decodeURIComponent(address.split('?')[0]);
  if (!pathname.startsWith(prefix)) return null;
  const parts = pathname.slice(prefix.length).split('/');
  // An empty part is a folder address; the "." rule also stops "..".
  if (parts.some(part => part === '' || /^[_.]/.test(part))) return null;
  const file = path.join(root, ...parts);
  return { type: TYPES[path.extname(file)] ?? 'application/octet-stream', body: await readFile(file) };
}

const server = http.createServer(async (request, response) => {
  // A missing file, a folder or a malformed address is simply not found.
  const found = await find(request.url).catch(() => null);
  if (!found) {
    response.writeHead(404, { 'content-type': 'text/plain' }).end('Not found');
    return;
  }
  const etag = `"${createHash('sha1').update(found.body).digest('hex')}"`;
  const same = request.headers['if-none-match'] === etag;
  response.writeHead(same ? 304 : 200, { 'content-type': found.type, 'cache-control': 'no-cache', etag }).end(same ? undefined : found.body);
});

server.listen(Number(port), '127.0.0.1', () => console.log('listening'));
