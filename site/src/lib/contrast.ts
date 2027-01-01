// The rules a room color must meet: one of the walls in palette.ts, with text that can be read on it. And how
// far two colors are apart.
// Colors are written as "#RRGGBB".
import { wallOf } from './palette.ts';

const INK = '#14130F';
const MIN_INK = 7;
const MIN_LETTERING = 4.5;

type Triple = [number, number, number];

/** Red, green and blue as amounts of light, 0 to 1. */
function linear(hex: string): Triple {
  if (!/^#[0-9A-F]{6}$/i.test(hex)) throw new Error(`"${hex}" is not a color written as #RRGGBB`);
  return [1, 3, 5].map(at => {
    const value = parseInt(hex.slice(at, at + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }) as Triple;
}

/** WCAG 2 relative luminance. */
function luminance(hex: string): number {
  const [r, g, b] = linear(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** OKLab, where equal distances look about equally different. */
function oklab(hex: string): Triple {
  const [r, g, b] = linear(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** How different two colors look: 0 for the same, 1 from black to white. */
export function colorDistance(a: string, b: string): number {
  const [from, to] = [oklab(a), oklab(b)];
  return Math.hypot(...from.map((value, i) => value - to[i]!));
}

/** The WCAG 2 contrast ratio, 1 to 21, unrounded. */
export function contrastRatio(a: string, b: string): number {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
}

/**
 * The contrast of Ink and of the lettering on a room. `known`: the room is a wall of the table, and the
 * lettering is that wall's own. `pass`: it is known, and both contrasts are enough.
 */
export function checkRoom(room: string, lettering: string): { ink: number; lettering: number; known: boolean; pass: boolean } {
  const ratios = { ink: contrastRatio(INK, room), lettering: contrastRatio(lettering, room) };
  const known = wallOf(room)?.deep === lettering.toUpperCase();
  return { ...ratios, known, pass: known && ratios.ink >= MIN_INK && ratios.lettering >= MIN_LETTERING };
}
