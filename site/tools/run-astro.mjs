// Runs the project's own Astro with its settings, on Windows as well as Linux and macOS (npm scripts
// cannot set environment variables in a way that works on all of them).
// Usage: node tools/run-astro.mjs [--portable] <astro command> [arguments]
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
process.env.ASTRO_TELEMETRY_DISABLED = '1';
if (args[0] === '--portable') {
  args.shift();
  process.env.PORTABLE = '1';
}

const astro = fileURLToPath(new URL('../node_modules/astro/bin/astro.mjs', import.meta.url));
const child = spawn(process.execPath, [astro, ...args], { stdio: 'inherit' });
// Stopping this process by its id must not leave Astro running.
process.on('SIGTERM', () => child.kill());
child.on('exit', code => process.exit(code ?? 1));
