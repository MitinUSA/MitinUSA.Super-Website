// The rules a room color must meet: readable text on it, and not the same as the room next door.
// Colors are written as "#RRGGBB".

const INK = '#14130F';
const GREEN = '#075543';
const CHALK = '#FBFAF6';
const MIN_INK = 7;
const MIN_GREEN = 4.5;
const MIN_LETTERING = 4.5;
const MIN_DISTANCE = 0.035;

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

/** The way back from OKLab. A color no screen can show is cut to the nearest amounts it can. */
function fromOklab([lightness, a, b]: Triple): string {
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return '#' + [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map(light => {
    const amount = Math.min(1, Math.max(0, light));
    const value = amount <= 0.0031308 ? amount * 12.92 : 1.055 * amount ** (1 / 2.4) - 0.055;
    return Math.round(value * 255).toString(16).padStart(2, '0');
  }).join('').toUpperCase();
}

/** The WCAG 2 contrast ratio, 1 to 21, unrounded. */
export function contrastRatio(a: string, b: string): number {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
}

/** The contrast of Ink, MITIN Green and the lettering on a room, and whether all three are enough. */
export function checkRoom(room: string, lettering: string): { ink: number; green: number; lettering: number; pass: boolean } {
  const ratios = {
    ink: contrastRatio(INK, room),
    green: contrastRatio(GREEN, room),
    lettering: contrastRatio(lettering, room),
  };
  return { ...ratios, pass: ratios.ink >= MIN_INK && ratios.green >= MIN_GREEN && ratios.lettering >= MIN_LETTERING };
}

/** Whether two rooms are too close in color to hang side by side. */
export function alike(a: string, b: string): boolean {
  const [from, to] = [oklab(a), oklab(b)];
  return Math.hypot(...from.map((value, i) => value - to[i])) < MIN_DISTANCE;
}

/** The color as a wall: mixed with only as much Chalk as Ink and MITIN Green need to be readable on it. */
export function lightTint(hex: string): string {
  const STEPS = 200;
  const [from, to] = [oklab(hex), oklab(CHALK)];
  for (let step = 0; step < STEPS; step++) {
    const tint = step === 0 ? hex.toUpperCase()
      : fromOklab(from.map((value, i) => value + (to[i]! - value) * step / STEPS) as Triple);
    if (contrastRatio(INK, tint) >= MIN_INK && contrastRatio(GREEN, tint) >= MIN_GREEN) return tint;
  }
  return CHALK;
}
