// Checks that every series and every product has a room, that the room is one of the ten walls with its own
// lettering, and that no two neighbours have the same wall. Neighbours are, in the preview and in the public
// build, each with the records it shows:
// - two series, or two products of one category, that follow each other on Products;
// - two series of one character family, or two products of one brand, on the page of their category;
// - two series pages that lead to each other: a page and the next one, whatever stands between them on
//   Products, and the last page and the first;
// - the two series in the pager of a series page;
// - two series that follow each other in Home's row, which leaves out the hero's;
// - two series that follow each other in the series switcher of Home's hero.
// Runs before every build.
// Usage: node tools/check-rooms.mjs   (CONTENT_DIR names another records folder than src/content)
import { catalogGroups, heroSeries, homeRow, seriesPage, visible } from '../src/lib/catalog.ts';
import { checkRoom } from '../src/lib/contrast.ts';
import { wallOf } from '../src/lib/palette.ts';
import { ADDRESS, CATEGORY_PAGE } from '../src/lib/site-pages.ts';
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

const SWITCHER = 'in the series switcher on Home';
const said = new Set();
function checkNeighbours(a, b, place, mode) {
  const wall = wallOf(a.room);
  if (!wall || wall !== wallOf(b.room)) return;
  const problem = `${a.id} and ${b.id}: neighbours on the same wall, ${wall.family}, ${place}`;
  // The preview is checked first. What is wrong there already is not said again for the public build.
  if (said.has(problem)) return;
  said.add(problem);
  // The two builds can have quite different series in the switcher, so its line names the preview too.
  problems.push(mode === 'public' || place === SWITCHER ? `${problem} of the ${mode} build` : problem);
}

/** Each record of a list and the next one. */
const checkList = (list, place, mode) => list.slice(1).forEach((record, i) => checkNeighbours(list[i], record, place, mode));

/** The lists one build shows, made as its pages make them. */
function checkBuild(mode) {
  const shown = visible(series, mode);
  checkList(shown, 'in the list of series', mode);
  for (const [category, list] of Map.groupBy(visible(products, mode), ({ category }) => category)) checkList(list, `in the list of ${category}`, mode);
  for (const [category, page] of Object.entries(CATEGORY_PAGE)) {
    for (const { title, items } of catalogGroups(series, products, category, mode)) checkList(items, `in the group ${title} of ${ADDRESS[page]}`, mode);
  }

  const paged = shown.filter(item => seriesPage(item, mode));
  // Two that follow each other on Products as well are checked above.
  const apart = (a, b) => shown.indexOf(b) - shown.indexOf(a) > 1;
  paged.slice(1).forEach((next, i) => apart(paged[i], next) && checkNeighbours(paged[i], next, 'as two series pages in a row', mode));
  // With two pages the pager has one door, and the last and the first are those same two
  // (pages/products/sparkling-water/[series].astro).
  if (paged.length > 2) {
    checkNeighbours(paged.at(-1), paged[0], 'as the last and the first series', mode);
    paged.forEach(({ id }, i) => checkNeighbours(paged.at(i - 1), paged[(i + 1) % paged.length], `in the pager of ${id}`, mode));
  }

  checkList(homeRow(series, mode), "in Home's row", mode);
  checkList(heroSeries(series, mode), SWITCHER, mode);
}

const series = await inOrder('series');
const products = await inOrder('products');
if (!series.length) problems.push('content/series/ has no records');

for (const record of [...series, ...products]) checkOne(record);
for (const mode of ['preview', 'public']) checkBuild(mode);

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('rooms ok');
