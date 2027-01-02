// Which file of a folder an address asks for, for serve-preview.mjs.
import path from 'node:path';

/**
 * The file these parts of an address name inside `root`, or nothing. `rules`: how this computer writes paths
 * (path.win32 to try Windows elsewhere).
 */
export function servedFile(root, parts, rules = path) {
  // An empty part is a folder address; the "." rule also stops "..". Windows reads a backslash as another "/", and no
  // file name holds a NUL.
  if (parts.some(part => part === '' || /^[_.]|[\\\0]/.test(part))) return null;
  const file = rules.join(root, ...parts);
  // Whatever a part may mean to this computer, the file is inside the folder.
  const inside = rules.relative(root, file);
  return inside.startsWith('..') || rules.isAbsolute(inside) ? null : file;
}
