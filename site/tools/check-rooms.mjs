// Checks that every series has a room its text can be read in, and that no two neighbours look alike.
// The last and the first are neighbours too: a series page leads round from one to the other.
// Runs before every build.
// Usage: node tools/check-rooms.mjs   (CONTENT_DIR names another records folder than src/content)
import { alike, checkRoom } from '../src/lib/contrast.ts';
import { readRecords } from './records.mjs';

const problems = [];
const series = [...(await readRecords('series', text => problems.push(text))).values()].sort((a, b) => a.order - b.order);
if (!series.length) problems.push('content/series/ has no records');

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
  const next = series[i + 1] ?? (series.length > 2 ? series[0] : undefined);
  if (next?.room && alike(room, next.room)) problems.push(`${id} and ${next.id}: neighbouring rooms ${room} and ${next.room} look alike`);
});

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('rooms ok');
