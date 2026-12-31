// Small made-up site folders for the tests of the tools.
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export type Files = Record<string, string | Buffer>;

/** Writes the files into a new folder. Remove it with `remove`. */
export function folder(files: Files): string {
  const root = mkdtempSync(path.join(tmpdir(), 'mitin-site-'));
  for (const [name, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
    writeFileSync(path.join(root, name), content);
  }
  return root;
}
export const remove = (root: string) => rmSync(root, { recursive: true });

export const toolPath = (name: string) => fileURLToPath(new URL(`../../tools/${name}`, import.meta.url));

/** Runs a tool to its end. */
export function run(tool: string, ...args: string[]) {
  const { status, stdout, stderr } = spawnSync(process.execPath, [toolPath(tool), ...args], { encoding: 'utf8' });
  return { status, out: stdout.trim(), errors: stderr.trim() };
}
