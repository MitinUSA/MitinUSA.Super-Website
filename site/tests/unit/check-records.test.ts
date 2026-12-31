import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const site = fileURLToPath(new URL('../../', import.meta.url));

/** Runs a check on a copy of the real records in which one file has been changed. */
function check(tool: string, file: string, change: (text: string) => string) {
  const folder = mkdtempSync(path.join(tmpdir(), 'mitin-records-'));
  try {
    cpSync(path.join(site, 'src/content'), folder, { recursive: true });
    writeFileSync(path.join(folder, file), change(readFileSync(path.join(folder, file), 'utf8')));
    const { status, stdout, stderr } = spawnSync(process.execPath, [path.join(site, 'tools', tool)], { encoding: 'utf8', env: { ...process.env, CONTENT_DIR: folder } });
    return { status, stdout, errors: stderr.trim().split('\n') };
  } finally {
    rmSync(folder, { recursive: true });
  }
}
/** Changes the record itself. */
const edit = (change: (record: any) => void) => (text: string) => {
  const record = JSON.parse(text);
  change(record);
  return JSON.stringify(record);
};
const HANGYODON = 'series/hangyodon.json';

test('the records as they are pass both checks', () => {
  assert.equal(check('check-content.mjs', HANGYODON, text => text).stdout.trim(), 'content ok');
  assert.equal(check('check-rooms.mjs', HANGYODON, text => text).stdout.trim(), 'rooms ok');
});

test('check-rooms.mjs: the last room and the first hang side by side in the series pager, so they may not look alike', () => {
  const all = readdirSync(path.join(site, 'src/content/series')).map(name => ({ file: `series/${name}`, record: JSON.parse(readFileSync(path.join(site, 'src/content/series', name), 'utf8')) }))
    .sort((a, b) => a.record.order - b.record.order);
  const first = all[0]!.record, last = all.at(-1)!;
  const { status, errors } = check('check-rooms.mjs', last.file, edit(record => Object.assign(record, { room: first.room, lettering: first.lettering })));
  assert.equal(status, 1);
  assert.deepEqual(errors, [`${last.record.id} and ${first.id}: neighbouring rooms ${first.room} and ${first.room} look alike`]);
});

const cases: { name: string; tools: string[]; file?: string; change: (text: string) => string; says: RegExp }[] = [
  { name: 'a picture without "file"', tools: ['check-content.mjs'], change: edit(({ pictures }) => { delete pictures[0].file; }), says: /picture 1: "file" is missing/ },
  { name: 'a cut-out without "design"', tools: ['check-content.mjs'], change: edit(({ pictures }) => { delete pictures[1].design; }), says: /picture 2: a cut-out needs its "design"/ },
  { name: 'a series without "pictures"', tools: ['check-content.mjs'], file: 'series/marvel-5gs.json', change: edit(record => { delete record.pictures; }), says: /"pictures" is missing/ },
  { name: 'a series without "order"', tools: ['check-rooms.mjs'], change: edit(record => { delete record.order; }), says: /"order" is missing/ },
  { name: 'a room that is no color', tools: ['check-rooms.mjs', 'check-content.mjs'], change: edit(record => { record.room = '#B7DAD'; }), says: /"room" is "#B7DAD", not a color/ },
  { name: 'lettering that is a number', tools: ['check-rooms.mjs'], change: edit(record => { record.lettering = 75543; }), says: /"lettering" is 75543, not a color/ },
  { name: 'a file that is not JSON', tools: ['check-rooms.mjs', 'check-content.mjs'], change: text => text.slice(0, -10), says: /cannot be read/ },
  { name: 'a list in place of a record', tools: ['check-rooms.mjs', 'check-content.mjs'], change: () => '[]', says: /is not a record/ },
];
for (const { name, tools, file = HANGYODON, change, says } of cases) for (const tool of tools) {
  test(`${tool}: ${name} is said in lines that name the file`, () => {
    const { status, errors } = check(tool, file, change);
    assert.equal(status, 1);
    assert.ok(errors.some(line => line.startsWith(`content/${file}: `) && says.test(line)), errors.join('\n'));
    // A stack trace has lines that say neither which record nor which measurement.
    assert.deepEqual(errors.filter(line => !/^(content|data)\/[\w-/]+\.json: /.test(line)), []);
  });
}
