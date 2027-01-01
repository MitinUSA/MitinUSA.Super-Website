import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const site = fileURLToPath(new URL('../../', import.meta.url));

type Change = (text: string) => string;

/** Runs a check on a copy of the real records in which one file has been changed. */
const check = (tool: string, file: string, change: Change) => checkAll(tool, { [file]: change });
/** The same with a change for each file named. */
function checkAll(tool: string, changes: Record<string, Change>) {
  const folder = mkdtempSync(path.join(tmpdir(), 'mitin-records-'));
  try {
    cpSync(path.join(site, 'src/content'), folder, { recursive: true });
    for (const [file, change] of Object.entries(changes)) {
      writeFileSync(path.join(folder, file), change(readFileSync(path.join(folder, file), 'utf8')));
    }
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

/** The records of one kind in the order the site lists them, with their files. */
const listed = (kind: string) => readdirSync(path.join(site, 'src/content', kind))
  .map(name => ({ file: `${kind}/${name}`, record: JSON.parse(readFileSync(path.join(site, 'src/content', kind, name), 'utf8')) }))
  .sort((a, b) => a.record.order - b.record.order);
const paint = (room: string, lettering: string) => edit(record => Object.assign(record, { room, lettering }));

test('check-rooms.mjs: a room that is not one of the ten walls is refused by the name of its record', () => {
  for (const file of [HANGYODON, 'products/ramen-04.json']) {
    const { status, errors } = check('check-rooms.mjs', file, paint('#D3C5DF', '#43264A'));
    assert.equal(status, 1);
    assert.equal(errors.length, 1, errors.join('\n'));
    assert.match(errors[0]!, new RegExp(`^${path.parse(file).name}: room #D3C5DF is not one of the ten walls`));
  }
});

test("check-rooms.mjs: lettering that is another wall's is refused by the name of its record", () => {
  const { status, errors } = check('check-rooms.mjs', HANGYODON, edit(record => { record.lettering = '#675702'; }));
  assert.equal(status, 1);
  assert.deepEqual(errors, ['hangyodon: lettering #675702 does not belong to the tangerine wall, whose lettering is #784401']);
});

test('check-rooms.mjs: a series or a product without a room is refused', () => {
  for (const file of [HANGYODON, 'products/kitkat-04.json']) {
    const { status, errors } = check('check-rooms.mjs', file, edit(record => { delete record.room; delete record.lettering; }));
    assert.equal(status, 1);
    assert.deepEqual(errors, [`${path.parse(file).name}: has no room`]);
  }
});

test('check-rooms.mjs: two series side by side may not have the same wall', () => {
  const [, { record: one }, { file, record: two }] = listed('series') as [any, any, any];
  const { status, errors } = check('check-rooms.mjs', file, paint(one.room, one.lettering));
  assert.equal(status, 1);
  // The two also follow each other in Home's row.
  assert.deepEqual(errors, [
    `${one.id} and ${two.id}: neighbours on the same wall, yellow, in the list of series`,
    `${one.id} and ${two.id}: neighbours on the same wall, yellow, in Home's row`,
  ]);
});

test('check-rooms.mjs: the last series and the first are neighbours too', () => {
  const all = listed('series');
  const first = all[0]!.record, last = all.at(-1)!;
  const { status, errors } = check('check-rooms.mjs', last.file, paint(first.room, first.lettering));
  assert.equal(status, 1);
  assert.deepEqual(errors, [`${last.record.id} and ${first.id}: neighbours on the same wall, violet, as the last and the first series`]);
});

test('check-rooms.mjs: two products of one category side by side may not have the same wall', () => {
  const { status, errors } = check('check-rooms.mjs', 'products/ramen-02.json', paint('#8FD0FF', '#015885'));
  assert.equal(status, 1);
  assert.deepEqual(errors, ['ramen-01 and ramen-02: neighbours on the same wall, sky, in the list of ramen']);
});

test('check-rooms.mjs: products of two categories are no neighbours, nor are the last and the first of one', () => {
  const { status, errors } = checkAll('check-rooms.mjs', {
    'products/kitkat-13.json': paint('#8FD0FF', '#015885'),   // before ramen-01, which is sky too
    'products/ramen-08.json': paint('#8FD0FF', '#015885'),
  });
  assert.equal(status, 0, errors.join('\n'));
});

test('check-rooms.mjs: the two series in the pager of a page may not have the same wall', () => {
  const [, { record: previous }, { record: shown }, next] = listed('series') as [any, any, any, any];
  const { status, errors } = check('check-rooms.mjs', next.file, paint(previous.room, previous.lettering));
  assert.equal(status, 1);
  assert.deepEqual(errors, [`${previous.id} and ${next.record.id}: neighbours on the same wall, yellow, in the pager of ${shown.id}`]);
});

test("check-rooms.mjs: two series that only the hero's stands between are neighbours in Home's row", () => {
  // Hangyodon is in the hero, so the row goes from Pompompurin to Badtz-Maru.
  const { status, errors } = check('check-rooms.mjs', 'series/badtz-maru.json', paint('#86E9A6', '#036A37'));
  assert.equal(status, 1);
  assert.deepEqual(errors, [
    'pompompurin and badtz-maru: neighbours on the same wall, green, in the pager of hangyodon',
    "pompompurin and badtz-maru: neighbours on the same wall, green, in Home's row",
  ]);
});

test('check-rooms.mjs: two confirmed records are neighbours in the public build when those between them are on hold', () => {
  // Everything else waits, so that the test stays the same when the owner confirms the real records.
  const confirmed = (...ids: string[]) => checkAll('check-rooms.mjs', Object.fromEntries(listed('series').map(({ file }) =>
    [file, edit(record => { record.status = ids.includes(record.id) ? 'confirmed' : 'hold'; })])));
  const { status, errors } = confirmed('kuromi-goth', 'sanrio-cups');   // both violet
  assert.equal(status, 1);
  assert.deepEqual(errors, ['kuromi-goth and sanrio-cups: neighbours on the same wall, violet, in the list of series of the public build']);
  assert.equal(confirmed('kuromi-goth', 'pochacco', 'sanrio-cups').status, 1, 'the last and the first');
  assert.equal(confirmed('kuromi-goth', 'pochacco').status, 0);
});

const cases: { name: string; tools: string[]; file?: string; change: (text: string) => string; says: RegExp }[] = [
  { name: 'a picture without "file"', tools: ['check-content.mjs'], change: edit(({ pictures }) => { delete pictures[0].file; }), says: /picture 1: "file" is missing/ },
  { name: 'a cut-out without "design"', tools: ['check-content.mjs'], change: edit(({ pictures }) => { delete pictures[1].design; }), says: /picture 2: a cut-out needs its "design"/ },
  { name: 'a series without "pictures"', tools: ['check-content.mjs'], file: 'series/marvel-5gs.json', change: edit(record => { delete record.pictures; }), says: /"pictures" is missing/ },
  { name: 'a series without "order"', tools: ['check-rooms.mjs'], change: edit(record => { delete record.order; }), says: /"order" is missing/ },
  { name: 'a room that is no color', tools: ['check-rooms.mjs', 'check-content.mjs'], change: edit(record => { record.room = '#FFB87'; }), says: /"room" is "#FFB87", not a color/ },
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
