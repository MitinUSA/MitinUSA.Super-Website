// The ten walls of the site (design document 4.2), and the only place their colors are written. A record
// names its wall by the wall's color and its lettering; the light and the floor come from here.

export interface Wall {
  family: string;
  /** The wall itself, --room. */
  room: string;
  /** The large lettering on it, --deep. */
  deep: string;
  /** The light behind a product, --soft. */
  soft: string;
  /** The floor band and the ground of a shadow, --floor. */
  floor: string;
}

/** The ten walls, in the order of the design document. */
export const WALLS: readonly Wall[] = [
  { family: 'coral', room: '#FFA094', deep: '#88241F', soft: '#FED6D0', floor: '#E5897D' },
  { family: 'tangerine', room: '#FFB877', deep: '#784401', soft: '#FEE9D6', floor: '#E6A05F' },
  { family: 'yellow', room: '#FFE25C', deep: '#675702', soft: '#FFF8D6', floor: '#E6C93E' },
  { family: 'lime', room: '#CDEE58', deep: '#506000', soft: '#EFFFC8', floor: '#B5D53A' },
  { family: 'green', room: '#86E9A6', deep: '#036A37', soft: '#DAFFE3', floor: '#6DD08F' },
  { family: 'aqua', room: '#6FE3EC', deep: '#02646B', soft: '#D2FCFF', floor: '#54CAD3' },
  { family: 'sky', room: '#8FD0FF', deep: '#015885', soft: '#DAEFFF', floor: '#77B8E6' },
  { family: 'periwinkle', room: '#AAB9FF', deep: '#3B448E', soft: '#D8E0FE', floor: '#93A1E6' },
  { family: 'violet', room: '#D2ACFF', deep: '#5F3289', soft: '#EBDCFE', floor: '#BA94E6' },
  { family: 'pink', room: '#FF9CC8', deep: '#841C55', soft: '#FED7E6', floor: '#E585B0' },
];

/** A page without a wall. */
const WHITE = { room: '#FFFFFF', deep: '#14130F', soft: '#FFFFFF', floor: '#EFEDE6' };

/** For each family, the one its cartons stand out against. Checked by eye with the carton pictures there are. */
const PARTNERS: Record<string, string> = {
  coral: 'aqua', tangerine: 'periwinkle', yellow: 'violet', lime: 'pink', green: 'pink',
  aqua: 'coral', sky: 'tangerine', periwinkle: 'yellow', violet: 'yellow', pink: 'green',
};

/** The wall with this wall color, in any letter case. */
export function wallOf(room: string | undefined): Wall | undefined {
  return WALLS.find(wall => wall.room === room?.toUpperCase());
}

/** The wall of this family. */
export function wallByFamily(family: string): Wall {
  const wall = WALLS.find(wall => wall.family === family);
  if (!wall) throw new Error(`"${family}" is not the family of one of the ten walls in lib/palette.ts`);
  return wall;
}

function knownWall(room: string): Wall {
  const wall = wallOf(room);
  if (!wall) throw new Error(`${room} is not one of the ten walls in lib/palette.ts`);
  return wall;
}

/** "--room:…;--deep:…;--soft:…;--floor:…" for a wall color; without one, the White page. */
export function wallStyle(room?: string): string {
  const { room: wall, deep, soft, floor } = room === undefined ? WHITE : knownWall(room);
  return `--room:${wall};--deep:${deep};--soft:${soft};--floor:${floor}`;
}

/** The wall a picture of this wall's product stands out against: for cartons. */
export function partnerOf(room: string): Wall {
  return wallByFamily(PARTNERS[knownWall(room).family]!);
}
