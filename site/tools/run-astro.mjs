// Runs the project's own Astro with its settings, on Windows as well as Linux and macOS (npm scripts
// cannot set environment variables in a way that works on all of them).
// Usage: node tools/run-astro.mjs [--portable | --fixture] <astro command> [arguments]
//   --portable   the preview build
//   --fixture    the made-up records of make-fixture.mjs instead of src/content, into dist/fixture. With
//                this a file name such as tools/check-rooms.mjs in the command's place runs that tool on them.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
process.env.ASTRO_TELEMETRY_DISABLED = '1';
if (args[0] === '--portable') {
  args.shift();
  process.env.PORTABLE = '1';
} else if (args[0] === '--fixture') {
  args.shift();
  process.env.CONTENT_DIR = '.fixture/content';
}

const astro = fileURLToPath(new URL('../node_modules/astro/bin/astro.mjs', import.meta.url));
const tool = process.env.CONTENT_DIR && args[0]?.endsWith('.mjs');
const child = spawn(process.execPath, tool ? args : [astro, ...args], { stdio: 'inherit' });
// Stopping this process by its id must not leave Astro running.
process.on('SIGTERM', () => child.kill());
child.on('exit', code => process.exit(code ?? 1));
