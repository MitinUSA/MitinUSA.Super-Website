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

/**
 * What room.css needs to set a name on a door of the pager, where its longest word takes the whole of a line: --word,
 * that word's width in em; --lines, how many lines the name has then; and --above, how many stand above that word.
 * The classes say in which windows the other lines need to be kept to their place. Where two lines are equally wide
 * there are none: kept to its place, the second would break inside its word. The widths are estimates, so lines within
 * .2 em of each other count as equally wide.
 */
export function doorLettering(name: string): { style: string; classes: string[] } {
  const words = name.split(' ');
  const width = widest(words);
  const lines: string[] = [];
  for (const word of words) {
    const longer = `${lines.at(-1)} ${word}`;
    if (lines.length && ems(longer) <= width) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  const widestLines = lines.filter(line => ems(line) >= width - .2).length;
  return {
    style: `--word:${width.toFixed(2)};--lines:${lines.length};--above:${lines.findIndex(line => ems(line) === width)}`,
    classes: words.length > 1 && widestLines === 1 ? ['several', ...(width > 4 ? ['long'] : [])] : [],
  };
}
