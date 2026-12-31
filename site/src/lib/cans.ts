// What was measured on each cut-out can (src/data/cans.json). For the build only: a browser script that
// imports this would carry the whole file.
import cans from '../data/cans.json' with { type: 'json' };
import { designView, type BuildMode, type Series } from './catalog.ts';
import { lightTint } from './contrast.ts';

/**
 * The measurements of one cut-out, by its picture's file as a record writes it, "cans/hangyodon-4.webp".
 * Never by series and design: the number in a file's name is not always the design's.
 */
export function measuredCan(file: string) {
  return cans.cans.find(can => `cans/${can.file}` === file);
}

/** The wall behind one design: a light tint of the edge of the can in its picture, else the series' room. */
export function wallTint(series: Series, design: number, mode: BuildMode): string | undefined {
  const view = designView(series, design, mode);
  const can = view?.kind === 'cutout' ? measuredCan(view.picture.file) : undefined;
  return can ? lightTint(can.edge_color) : series.room;
}
