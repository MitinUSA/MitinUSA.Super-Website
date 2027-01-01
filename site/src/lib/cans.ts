// What was measured on each can picture: the cut-outs (src/data/cans.json) and where each can stands in a
// lineup photo (src/data/lineups.json). For the build only: a browser script that imports this would carry
// both files whole.
import cans from '../data/cans.json' with { type: 'json' };
import lineups from '../data/lineups.json' with { type: 'json' };
import { designNumbers, designView, seriesState, usable, type BuildMode, type Picture, type Series } from './catalog.ts';
import { colorDistance } from './contrast.ts';
import { WALLS, wallOf } from './palette.ts';

/** One can to show, and where its edges are in its picture, in pixels of that picture. */
export interface Cut { picture: Picture; left: number; top: number; right: number; bottom: number }

/**
 * The measurements of one cut-out, by its picture's file as a record writes it, "cans/hangyodon-4.webp".
 * Never by series and design: the number in a file's name is not always the design's.
 */
export function measuredCan(file: string) {
  return cans.cans.find(can => `cans/${can.file}` === file);
}

const whole = (picture: Picture): Cut => ({ picture, left: 0, top: 0, right: picture.width, bottom: picture.height });

function cutOut(picture: Picture): Cut {
  const can = measuredCan(picture.file);
  if (!can) return whole(picture);
  const { cx, max_radius_px: radius, top_row: top, bottom_row: bottom } = can;
  return { picture, left: Math.max(0, cx - radius), top, right: Math.min(picture.width, cx + radius), bottom };
}

/** Each can of a lineup photo. One nobody measured is cut into equal columns, or left whole if their number is unknown. */
function cutLineup(picture: Picture, designs = 1): Cut[] {
  const measured = lineups.lineups.find(({ file }) => file === picture.file);
  if (measured) return measured.cans.map(([left = 0, right = 0]) => ({ picture, left, top: measured.top, right, bottom: measured.bottom }));
  const column = picture.width / designs;
  return Array.from({ length: designs }, (_, i) => ({ ...whole(picture), left: i * column, right: (i + 1) * column }));
}

/** The cans on a series' tile: the cut-outs where every design has one or there is no lineup photo, else those of the photo. */
export function tileCans(series: Series, mode: BuildMode): Cut[] {
  const pictures = usable(series.pictures, mode);
  const lineup = pictures.find(({ kind }) => kind === 'lineup');
  if (lineup && seriesState(series, mode) !== 'full') return cutLineup(lineup, series.designs);
  return pictures.filter(({ kind }) => kind === 'cutout')
    .sort((a, b) => (a.design ?? Infinity) - (b.design ?? Infinity)).map(cutOut);
}

/** What the cans of a lineup photo are to a screen reader, together: one picture, as they are in the photo. */
export const photoLabel = ({ brand, name }: Series): string => `${brand} sparkling water cans, ${name}, every design side by side`;

/** The one can that stands for a series in a small place: its first cut-out, else the first of its lineup photo. */
export function oneCan(series: Series, mode: BuildMode): Cut | undefined {
  const cutouts = usable(series.pictures, mode).filter(({ kind }) => kind === 'cutout');
  return tileCans(cutouts.length ? { ...series, pictures: cutouts } : series, mode)[0];
}

/**
 * One wall color for each design the showcase shows, in order: clearly different from each other. A design
 * takes the wall farthest from the edge of its can among those that are left; one without measurements
 * takes the series' own wall, or the first that is left. None takes a wall of `leaveOut`.
 */
export function showcaseWalls(series: Series, mode: BuildMode, leaveOut: string[] = []): string[] {
  const out = leaveOut.map(wallOf);
  const left = WALLS.filter(wall => !out.includes(wall)).map(({ room }) => room);
  return designNumbers(series, mode).map(design => {
    const view = designView(series, design, mode);
    const edge = view?.kind === 'cutout' ? measuredCan(view.picture.file)?.edge_color : undefined;
    const own = wallOf(series.room)?.room;
    const wall = edge ? left.toSorted((a, b) => colorDistance(b, edge) - colorDistance(a, edge))[0]!
      : own && left.includes(own) ? own : left[0]!;
    left.splice(left.indexOf(wall), 1);
    return wall;
  });
}
