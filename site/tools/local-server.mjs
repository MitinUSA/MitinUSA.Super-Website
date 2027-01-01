// Starts the preview server (serve-preview.mjs) on a port nothing uses, so that a tool or a test can run
// beside another.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import net from 'node:net';
import { fileURLToPath } from 'node:url';

async function freePort() {
  const probe = net.createServer().listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const { port } = probe.address();
  probe.close();
  await once(probe, 'close');
  return port;
}

/**
 * Serves a built folder. `url` ends in "/". Call `stop` when done. `compress`: text files go out packed with
 * gzip, as a web host sends them. `hostFiles`: it answers as a host does that reads the build's _redirects and
 * _headers, with 404.html for an address that does not exist.
 */
export async function serve(folder, prefix = '/', { compress = false, hostFiles = false } = {}) {
  const port = await freePort();
  const server = spawn(process.execPath, [fileURLToPath(new URL('serve-preview.mjs', import.meta.url)), folder, String(port), prefix, ...(compress ? ['--compress'] : []), ...(hostFiles ? ['--host-files'] : [])],
    { stdio: ['ignore', 'pipe', 'inherit'] });
  const early = once(server, 'exit').then(([code]) => { throw new Error(`The preview server stopped with code ${code}.`); });
  early.catch(() => {});   // stopping it later is no fault
  await Promise.race([once(server.stdout, 'data'), early]);
  return { url: `http://127.0.0.1:${port}${prefix}`, stop: () => server.kill() };
}
