import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const site = fileURLToPath(new URL('../../', import.meta.url));

type Change = (text: string) => string;

/**
 * Runs a check on a copy of the real records in which one file has been changed. Everything else waits, so that
 * the public build has no neighbours of its own and the test stays the same when the owner confirms something.
 */
const check = (tool: string, file: string, change: Change) => checkAll(tool, { [file]: change });
/** The same with a change for each file named. */
function checkAll(tool: string, changes: Record<string, Change>) {
  const folder = mkdtempSync(path.join(tmpdir(), 'mitin-records-'));
  try {
    cpSync(path.join(site, 'src/content'), folder, { recursive: true });
    for (const file of readdirSync(folder, { recursive: true, encoding: 'utf8' }).filter(file => file.endsWith('.json'))) {
      writeFileSync(path.join(folder, file), wait(readFileSync(path.join(folder, file), 'utf8')));
    }
    for (const [file, change] of Object.entries(changes)) {
      writeFileSync(path.join(folder, file), change(readFileSync(path.join(folder, file), 'utf8')));
    }
    return run(tool, folder);
  } finally {
    rmSync(folder, { recursive: true });
  }
}
/** Runs a check on a folder of records. */
function run(tool: string, folder: string) {
  const { status, stdout, stderr } = spawnSync(process.execPath, [path.join(site, 'tools', tool)], { encoding: 'utf8', env: { ...process.env, CONTENT_DIR: folder } });
  return { status, stdout, errors: stderr.trim().split('\n') };
}
/** Changes the record itself. */
const edit = (change: (record: any) => void) => (text: string) => {
  const record = JSON.parse(text);
  change(record);
  return JSON.stringify(record);
};
const wait = edit(record => {
  record.status = 'hold';
  for (const picture of record.pictures ?? []) picture.status = 'hold';
});
const HANGYODON = 'series/hangyodon.json';

test('the records as they are pass both checks', () => {
  for (const [tool, says] of [['check-content.mjs', 'content ok'], ['check-rooms.mjs', 'rooms ok']] as const) {
    const { stdout, errors } = run(tool, path.join(site, 'src/content'));
    assert.equal(stdout.trim(), says, errors.join('\n'));
  }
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
  // The two are also of one family, and follow each other in Home's row.
  assert.deepEqual(errors, [
    `${one.id} and ${two.id}: neighbours on the same wall, yellow, in the list of series`,
    `${one.id} and ${two.id}: neighbours on the same wall, yellow, in the group Sanrio of /products/sparkling-water/`,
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
  assert.deepEqual(errors, [
    'ramen-01 and ramen-02: neighbours on the same wall, sky, in the list of ramen',
    'ramen-01 and ramen-02: neighbours on the same wall, sky, in the group OTOKI of /products/ramen/',
  ]);
});

test('check-rooms.mjs: two series of one family are neighbours on the High Up page, whatever stands between them on Products', () => {
  // Bunny Konbini becomes a Peanuts series, so it follows Snoopy Tokyo Times there.
  const { status, errors } = check('check-rooms.mjs', 'series/bunny-konbini.json', edit(record => Object.assign(record, { family: 'Peanuts', room: '#86E9A6', lettering: '#036A37' })));
  assert.equal(status, 1);
  assert.deepEqual(errors, ['snoopy-tokyo-times and bunny-konbini: neighbours on the same wall, green, in the group Peanuts of /products/sparkling-water/']);
});

test('check-rooms.mjs: two products of one brand are neighbours on the ramen page, and two of different brands are not', () => {
  // Ramen 08 becomes an OTOKI product, so it follows ramen 03 there.
  const moved = (room: string, lettering: string) => check('check-rooms.mjs', 'products/ramen-08.json', edit(record => Object.assign(record, { brand: 'OTOKI', room, lettering })));
  const { status, errors } = moved('#FFB877', '#784401');
  assert.equal(status, 1);
  assert.deepEqual(errors, ['ramen-03 and ramen-08: neighbours on the same wall, tangerine, in the group OTOKI of /products/ramen/']);
  assert.equal(moved('#86E9A6', '#036A37').status, 0);   // ramen 04 is green too, and Paldo's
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
  // Hangyodon, the one painted here, also stands before Snoopy Pastel in the hero, which is yellow too.
  assert.deepEqual(errors, [
    `${previous.id} and ${next.record.id}: neighbours on the same wall, yellow, in the pager of ${shown.id}`,
    `${next.record.id} and snoopy-pastel: neighbours on the same wall, yellow, in the series switcher on Home of the preview build`,
  ]);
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

/**
 * Runs check-rooms.mjs with only the series named confirmed, each with the kinds of its pictures that are
 * cleared.
 */
const roomsWith = (confirmed: Record<string, string[]>) => checkAll('check-rooms.mjs', Object.fromEntries(Object.entries(confirmed).map(([id, cleared]) => [`series/${id}.json`, edit(record => {
  record.status = 'confirmed';
  for (const picture of record.pictures) if (cleared.includes(picture.kind)) picture.status = 'cleared';
})])));

test('check-rooms.mjs: two confirmed records are neighbours in the public build when those between them are on hold', () => {
  const { status, errors } = roomsWith({ 'kuromi-goth': [], 'sanrio-cups': [] });   // both violet
  assert.equal(status, 1);
  assert.deepEqual(errors, [
    'kuromi-goth and sanrio-cups: neighbours on the same wall, violet, in the list of series of the public build',
    'kuromi-goth and sanrio-cups: neighbours on the same wall, violet, in the group Sanrio of /products/sparkling-water/ of the public build',
  ]);
  assert.equal(roomsWith({ 'kuromi-goth': [], pochacco: [] }).status, 0);
});

test('check-rooms.mjs: the last series and the first are neighbours only when they have pages', () => {
  const bare = roomsWith({ 'kuromi-goth': [], pochacco: [], 'sanrio-cups': [] });
  assert.equal(bare.status, 0, bare.errors.join('\n'));
  const { status, errors } = roomsWith({ 'kuromi-goth': ['lineup'], pochacco: ['lineup'], 'sanrio-cups': ['lineup'] });
  assert.equal(status, 1);
  assert.deepEqual(errors, [
    'sanrio-cups and kuromi-goth: neighbours on the same wall, violet, as the last and the first series of the public build',
    'kuromi-goth and sanrio-cups: neighbours on the same wall, violet, in the pager of pochacco of the public build',
  ]);
});

test('check-rooms.mjs: two series pages that lead to each other may not have the same wall, whatever stands between them on Products', () => {
  // Pochacco has no page. Kuromi Goth is in the hero and Sanrio Cups is not, so only their pages bring the two together.
  const pair = { 'kuromi-goth': ['cutout'], pochacco: [], 'sanrio-cups': ['lineup'] };   // violet, yellow, violet
  const others: Record<string, string[]>[] = [{}, { 'snoopy-pastel': ['lineup'], 'snoopy-tokyo-times': ['lineup'] }];
  for (const more of others) {
    const { status, errors } = roomsWith({ ...pair, ...more });
    assert.equal(status, 1, `${2 + Object.keys(more).length} pages`);
    assert.deepEqual(errors, ['kuromi-goth and sanrio-cups: neighbours on the same wall, violet, as two series pages in a row of the public build']);
  }
});

test('check-rooms.mjs: two series that follow each other in the series switcher on Home may not have the same wall', () => {
  const place = 'neighbours on the same wall, tangerine, in the series switcher on Home of the';
  // Hangyodon and Snoopy Pastel: four series without every can cut out stand between them on Products.
  const preview = check('check-rooms.mjs', 'series/snoopy-pastel.json', paint('#FFB877', '#784401'));
  assert.equal(preview.status, 1);
  assert.deepEqual(preview.errors, [`hangyodon and snoopy-pastel: ${place} preview build`]);
  // Both are tangerine. In the public build only Hello Kitty, which has no cleared picture, stands between them on Products.
  const open = roomsWith({ hangyodon: ['cutout'], 'hello-kitty-50th': [], 'transformers-ukiyoe': ['cutout'] });
  assert.equal(open.status, 1);
  assert.deepEqual(open.errors, [
    'hangyodon and transformers-ukiyoe: neighbours on the same wall, tangerine, as two series pages in a row of the public build',
    `hangyodon and transformers-ukiyoe: ${place} public build`,
  ]);
});

const ABOUT = 'texts/about-02.json';
const contentErrors = (change: (record: any) => void) => {
  const { status, errors } = check('check-content.mjs', ABOUT, edit(change));
  assert.equal(status, 1);
  return errors;
};

test('check-content.mjs: two texts of one page may not have the same place, and two of different pages may', () => {
  // privacy-02 has the same place as about-02 in the records as they are, which pass.
  assert.deepEqual(contentErrors(record => { record.order = 1; }), ['content/texts/about-02.json: "order" is 1, as in content/texts/about-01.json']);
});

test('check-content.mjs: a text has the id its file is named for, and no other has it', () => {
  assert.deepEqual(contentErrors(record => { record.id = 'about-2'; }), ['content/texts/about-02.json: "id" is "about-2", not the name of its file']);
  assert.deepEqual(contentErrors(record => { record.id = 'about-01'; }), [
    'content/texts/about-02.json: "id" is "about-01", not the name of its file',
    'content/texts/about-02.json: "id" is "about-01", as in content/texts/about-01.json',
  ]);
});

test('check-content.mjs: a series or a product whose brand names no brand record is refused, by file and brand', () => {
  for (const file of [HANGYODON, 'products/ramen-04.json']) {
    const { status, errors } = check('check-content.mjs', file, edit(record => { record.brand = 'Pladlo'; }));
    assert.equal(status, 1);
    assert.deepEqual(errors, [`content/${file}: "brand" is "Pladlo", and no record in content/brands/ has that name`]);
  }
});

test('check-content.mjs: a brand record that cannot be read is named itself, not the records of its brand', () => {
  const { status, errors } = check('check-content.mjs', 'brands/paldo.json', edit(record => { delete record.name; }));
  assert.equal(status, 1);
  assert.deepEqual(errors, ['content/brands/paldo.json: "name" is missing']);
});

const cases: { name: string; tools: string[]; file?: string; change: (text: string) => string; says: RegExp }[] = [
  { name: 'a picture without "file"', tools: ['check-content.mjs'], change: edit(({ pictures }) => { delete pictures[0].file; }), says: /picture 1: "file" is missing/ },
  { name: 'a cut-out without "design"', tools: ['check-content.mjs'], change: edit(({ pictures }) => { delete pictures[1].design; }), says: /picture 2: a cut-out needs its "design"/ },
  { name: 'a series without "pictures"', tools: ['check-content.mjs'], file: 'series/marvel-5gs.json', change: edit(record => { delete record.pictures; }), says: /"pictures" is missing/ },
  { name: 'a series without "order"', tools: ['check-rooms.mjs'], change: edit(record => { delete record.order; }), says: /"order" is missing/ },
  { name: 'a room that is no color', tools: ['check-rooms.mjs', 'check-content.mjs'], change: edit(record => { record.room = '#FFB87'; }), says: /"room" is "#FFB87", not a color/ },
  { name: 'lettering that is a number', tools: ['check-rooms.mjs'], change: edit(record => { record.lettering = 75543; }), says: /"lettering" is 75543, not a color/ },
  { name: 'a text without a body', tools: ['check-content.mjs'], file: ABOUT, change: edit(record => { delete record.body; }), says: /"body" is missing/ },
  { name: 'a text with an empty source', tools: ['check-content.mjs'], file: ABOUT, change: edit(record => { record.source = ' '; }), says: /"source" is empty/ },
  { name: 'a text with a status of its own', tools: ['check-content.mjs'], file: ABOUT, change: edit(record => { record.status = 'draft'; }), says: /"status" is "draft", not "confirmed" or "hold"/ },
  { name: 'a text for a page that takes none', tools: ['check-content.mjs'], file: ABOUT, change: edit(record => { record.page = 'contact'; }), says: /"page" is "contact", not "about" or "privacy"/ },
  { name: 'a text whose place is no whole number', tools: ['check-content.mjs'], file: ABOUT, change: edit(record => { record.order = '2'; }), says: /"order" is "2", not a whole number/ },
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
