// How wide a series name is in the wall lettering, so that a style sheet can size it to its wall.

/** About how wide a text is, in em. A little too wide rather than too narrow. */
export const ems = (text: string): number => [...text].reduce((sum, letter) => sum
  + (/[ijlI ]/.test(letter) ? .2 : /[frt]/.test(letter) ? .37 : /[mwMW]/.test(letter) ? .87 : /[A-Z\d&]/.test(letter) ? .63 : .54), 0);

export const widest = (lines: string[]): number => Math.max(...lines.map(ems));

/** The name on two lines, split where they come out most even. A single word stays on one. */
export function evenLines(name: string): string[] {
  const words = name.split(' ');
  const splits = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')]);
  return splits.sort((a, b) => widest(a) - widest(b))[0] ?? [name];
}

/** Whether a letter of this line has a tail, which must stay in sight above a product. */
export const hasTail = (line: string): boolean => /[gjpqy]/.test(line);

/**
 * What a style sheet needs to set a name as wall lettering: --one and --split, its width in em on one line
 * and on two; --lines, how many lines "two" really is; and --tail-one and --tail-last, 1 where the line
 * above the product has a tail: the whole name, or the last of the two lines.
 */
export function letteringStyle(name: string): string {
  const lines = evenLines(name);
  return `--one:${ems(name).toFixed(2)};--split:${widest(lines).toFixed(2)};--lines:${lines.length}`
    + `;--tail-one:${Number(hasTail(name))};--tail-last:${Number(hasTail(lines.at(-1)!))}`;
}
