// Checks that every series and every product has a room, that the room is one of the ten walls with its own
// lettering, and that no two neighbours have the same wall. Neighbours are two series, or two products of
// one category, that follow each other. The last series and the first are neighbours too: a series page
// leads round from one to the other. Runs before every build.
// Usage: node tools/check-rooms.mjs   (CONTENT_DIR names another records folder than src/content)
import { checkRoom } from '../src/lib/contrast.ts';
import { wallOf } from '../src/lib/palette.ts';
import { readRecords } from './records.mjs';

const problems = [];
const inOrder = async kind => [...(await readRecords(kind, text => problems.push(text))).values()].sort((a, b) => a.order - b.order);

function checkOne({ id, room, lettering }) {
  if (!room || !lettering) {
    problems.push(`${id}: has no room`);
    return;
  }
  const wall = wallOf(room);
  const check = checkRoom(room, lettering);
  if (!wall) problems.push(`${id}: room ${room} is not one of the ten walls in src/lib/palette.ts`);
  else if (!check.known) problems.push(`${id}: lettering ${lettering} does not belong to the ${wall.family} wall, whose lettering is ${wall.deep}`);
  else if (!check.pass) {
    // Cut, not rounded, so that 4.499 does not read as 4.50.
    const [ink, letters] = [check.ink, check.lettering].map(ratio => (Math.floor(ratio * 100) / 100).toFixed(2));
    problems.push(`${id}: the ${wall.family} wall fails: Ink ${ink} (needs 7), lettering ${letters} (needs 4.5)`);
  }
}

function checkNeighbours(a, b) {
  const wall = wallOf(a.room);
  if (wall && wall === wallOf(b.room)) problems.push(`${a.id} and ${b.id}: neighbours on the same wall, ${wall.family}`);
}

const series = await inOrder('series');
const products = await inOrder('products');
if (!series.length) problems.push('content/series/ has no records');

for (const record of [...series, ...products]) checkOne(record);
for (const list of [series, ...Map.groupBy(products, ({ category }) => category).values()]) {
  list.slice(1).forEach((record, i) => checkNeighbours(list[i], record));
}
if (series.length > 2) checkNeighbours(series.at(-1), series[0]);

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('rooms ok');
