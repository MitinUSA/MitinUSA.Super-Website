// The walls Home sets side by side below the room. They are here together because the showcase between
// them may take none of them.
import { usable, type BuildMode, type Picture, type Series } from './catalog.ts';
import { partnerOf } from './palette.ts';

/** The two walls of the collection. Yellow and violet belong to no single product. */
export const COLLECTION_WALLS = { kitkat: '#FFE25C', ramen: '#D2ACFF' } as const;
/** The invitation's wall without a carton. */
const BARE = '#FFE25C';

/** The wholesale invitation: the first series with a picture of its carton, and the wall that carton stands out against. */
export function invitation(series: Series[], mode: BuildMode): { room: string; boxed?: { series: Series; picture: Picture } } {
  const [boxed] = series.flatMap(series => {
    const picture = usable(series.pictures, mode).find(({ kind }) => kind === 'carton');
    return picture ? [{ series, picture }] : [];
  });
  return { room: boxed?.series.room ? partnerOf(boxed.series.room).room : BARE, boxed };
}
