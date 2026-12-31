// Checks that every series has a room its text can be read in, and that no two neighbours look alike.
// Runs before every build.
// Usage: node tools/check-rooms.mjs
import { readdir, readFile } from 'node:fs/promises';
import { alike, checkRoom } from '../src/lib/contrast.ts';

const folder = new URL('../src/content/series/', import.meta.url);
const names = (await readdir(folder)).filter(name => name.endsWith('.json'));
const series = await Promise.all(names.map(async name => JSON.parse(await readFile(new URL(name, folder), 'utf8'))));
series.sort((a, b) => a.order - b.order);

const problems = [];
if (!series.length) problems.push('src/content/series/ has no records');

series.forEach(({ id, room, lettering }, i) => {
  if (!room || !lettering) {
    problems.push(`${id}: has no room`);
    return;
  }
  const check = checkRoom(room, lettering);
  if (!check.pass) {
    // Cut, not rounded, so that 4.499 does not read as 4.50.
    const [ink, green, letters] = [check.ink, check.green, check.lettering].map(ratio => (Math.floor(ratio * 100) / 100).toFixed(2));
    problems.push(`${id}: room ${room} fails: Ink ${ink} (needs 7), MITIN Green ${green} (needs 4.5), lettering ${lettering} ${letters} (needs 4.5)`);
  }
  const next = series[i + 1];
  if (next?.room && alike(room, next.room)) problems.push(`${id} and ${next.id}: neighbouring rooms ${room} and ${next.room} look alike`);
});

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('rooms ok');
