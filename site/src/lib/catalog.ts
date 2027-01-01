// The records' shapes, and the rules that decide what may be shown. Pages ask these; they never look
// at a status themselves.

export type Status = 'confirmed' | 'hold';
export type PictureStatus = 'cleared' | 'hold';
export type PictureKind = 'cutout' | 'lineup' | 'carton' | 'framed' | 'pack';
export type BuildMode = 'public' | 'preview';
export type Category = 'high-up' | 'kitkat' | 'ramen';
export type SeriesState = 'full' | 'partial' | 'lineup' | 'none';

export interface Fact { value: string; source: string }

export interface Picture {
  /** Relative to src/pictures/, for example "cans/hangyodon-1.webp". */
  file: string;
  kind: PictureKind;
  status: PictureStatus;
  width: number;
  height: number;
  alt: string;
  design?: number;
}

export interface Series {
  id: string;
  category: 'high-up';
  brand: string;
  family: string;
  name: string;
  /** The number of cans in the lineup photo. Left out when unknown; never show a count then. */
  designs?: number;
  order: number;
  status: Status;
  flavor?: Fact;
  size?: Fact;
  caseSize?: Fact;
  origin?: Fact;
  room?: string;
  lettering?: string;
  pictures: Picture[];
}

export interface Product {
  id: string;
  category: 'kitkat' | 'ramen';
  brand: string;
  name: string;
  order: number;
  status: Status;
  flavor?: Fact;
  size?: Fact;
  caseSize?: Fact;
  origin?: Fact;
  room?: string;
  lettering?: string;
  pictures: Picture[];
}

export interface Brand { id: string; name: string; status: Status }

const HERO_LIMIT = 6;
const SHOWCASE_DESIGNS = 3;
const ROW_LIMIT = 6;

/** The records this build may show. */
export function visible<T extends { status: Status }>(items: T[], mode: BuildMode): T[] {
  return items.filter(item => mode === 'preview' || item.status === 'confirmed');
}

/** The pictures this build may show. */
export function usable(pictures: Picture[], mode: BuildMode): Picture[] {
  return pictures.filter(picture => mode === 'preview' || picture.status === 'cleared');
}

/**
 * Whether a place says "to confirm". `shown`: what stands there, each with its own status: the record, and the
 * pictures of it that this place shows, not those it only has. The public build never says so.
 */
export function toConfirm(shown: { status: Status | PictureStatus }[], mode: BuildMode): boolean {
  return mode === 'preview' && shown.some(({ status }) => status === 'hold');
}

const cutouts = (s: Series, mode: BuildMode) => usable(s.pictures, mode).filter(({ kind }) => kind === 'cutout');
/** 1..designs, or nothing when the number of designs is unknown. */
const knownDesigns = (s: Series) => Array.from({ length: s.designs ?? 0 }, (_, i) => i + 1);
const byOrder = <T extends Series | Product>(all: T[]) => all.toSorted((a, b) => a.order - b.order);

/** Judges the pictures only. Whether the record itself may be shown is for `visible` to say. */
export function seriesState(s: Series, mode: BuildMode): SeriesState {
  const found = cutouts(s, mode);
  if (found.length) {
    const complete = s.designs !== undefined
      && knownDesigns(s).every(design => found.some(picture => picture.design === design));
    return complete ? 'full' : 'partial';
  }
  return usable(s.pictures, mode).some(({ kind }) => kind === 'lineup') ? 'lineup' : 'none';
}

/** The address of a series' own page. Nothing when it has no picture to show, and so no page. */
export function seriesPage(s: Series, mode: BuildMode): string | undefined {
  return seriesState(s, mode) === 'none' ? undefined : `/products/sparkling-water/${s.id}/`;
}

/** The best picture of one design: its own cut-out, else its part of the lineup photo. */
export function designView(s: Series, design: number, mode: BuildMode): { kind: 'cutout' | 'lineup-crop'; picture: Picture } | null {
  const cutout = cutouts(s, mode).find(picture => picture.design === design);
  if (cutout) return { kind: 'cutout', picture: cutout };
  const lineup = usable(s.pictures, mode).find(({ kind }) => kind === 'lineup');
  return lineup && knownDesigns(s).includes(design) ? { kind: 'lineup-crop', picture: lineup } : null;
}

/** The designs that have a view, ascending. */
export function designNumbers(s: Series, mode: BuildMode): number[] {
  const pictured = cutouts(s, mode).flatMap(({ design }) => design ?? []);
  return [...new Set([...knownDesigns(s), ...pictured])]
    .filter(design => designView(s, design, mode))
    .sort((a, b) => a - b);
}

/** The pictures a series' designs are shown with, one for each design that has a view. */
export function designPictures(s: Series, mode: BuildMode): Picture[] {
  return designNumbers(s, mode).map(design => designView(s, design, mode)!.picture);
}

/**
 * What a series' own page shows. `photo`: the lineup photo on the first screen of a series without a cut-out.
 * `lineup` and `carton`: the pictures further down. `all`: every picture on the page, those of the designs too.
 */
export function pagePictures(s: Series, mode: BuildMode): { photo?: Picture; lineup?: Picture; carton?: Picture; all: Picture[] } {
  const first = (wanted: PictureKind) => usable(s.pictures, mode).find(({ kind }) => kind === wanted);
  const [lineup, carton] = [first('lineup'), first('carton')];
  return {
    ...(seriesState(s, mode) === 'lineup' ? { photo: lineup } : { lineup }),
    carton,
    all: [...new Set([...designPictures(s, mode), lineup, carton])].filter(picture => picture !== undefined),
  };
}

/** The series the hero can switch between: every design cut out, and a room to stand in. */
export function heroSeries(all: Series[], mode: BuildMode): Series[] {
  return byOrder(visible(all, mode))
    .filter(s => s.room && s.lettering && seriesState(s, mode) === 'full')
    .slice(0, HERO_LIMIT);
}

/** The row of High Up tiles on Home: the first series with a page that the hero does not have already. */
export function homeRow(all: Series[], mode: BuildMode): Series[] {
  const heroes = heroSeries(all, mode);
  return byOrder(visible(all, mode))
    .filter(s => seriesPage(s, mode) && !heroes.includes(s))
    .slice(0, ROW_LIMIT);
}

/**
 * The series whose cans stand side by side on Home: the first with every design cut out, and enough of
 * them. One in `except` (the hero's) is taken only when there is no other.
 */
export function showcaseSeries(all: Series[], mode: BuildMode, except: Series[] = []): Series | null {
  const fit = byOrder(visible(all, mode))
    .filter(s => seriesState(s, mode) === 'full' && s.designs! >= SHOWCASE_DESIGNS);
  return fit.find(({ id }) => !except.some(other => other.id === id)) ?? fit[0] ?? null;
}

/**
 * The facts as rows on the wall: those the record holds, and nothing for the ones it lacks. The series'
 * name and brand are no rows: they stand above.
 */
export function wallFacts({ flavor, size, origin, caseSize, designs }: Series): { label: string; value: string }[] {
  return [
    { label: 'Flavor', value: flavor?.value },
    { label: 'Size', value: size?.value },
    { label: 'Origin', value: origin?.value },
    { label: 'Case', value: caseSize?.value },
    { label: 'Designs', value: designs?.toString() },
  ].flatMap(({ label, value }) => value === undefined ? [] : [{ label, value }]);
}

/** The lines under the name on a card: the facts the record holds, and nothing for the ones it lacks. */
export function cardFacts({ flavor, size, origin, caseSize }: Series | Product): string[] {
  return [flavor?.value, size?.value, origin && `Origin, ${origin.value}`, caseSize && `Case, ${caseSize.value}`]
    .filter(line => line !== undefined);
}

/** Whether a buyer list of these items has an Origin column: only when one of them holds an origin. */
export const showsOrigin = (items: (Series | Product)[]): boolean => items.some(({ origin }) => origin !== undefined);

const NUMBER_WORDS = ['No', 'One', 'Two', 'Three', 'Four'];

export interface Caption {
  kind: 'flavor' | 'size' | 'designs';
  /** The small words above and below the large ones. */
  above?: string;
  large: string;
  below?: string;
}

/** The captions of the exhibit on Home, in their order. One whose fact is not known is left out. */
export function exhibitCaptions({ name, flavor, size, caseSize, origin, designs }: Series): Caption[] {
  const captions: Caption[] = [];
  if (flavor) captions.push({ kind: 'flavor', above: 'Flavor', large: flavor.value });
  if (size) {
    const below = origin?.value ?? (caseSize && `Case, ${caseSize.value}`);
    captions.push({ kind: 'size', large: size.value, ...(below && { below }) });
  }
  if (designs) {
    captions.push({
      kind: 'designs',
      large: `${NUMBER_WORDS[designs] ?? designs} ${designs === 1 ? 'design' : 'designs'}`,
      below: `in the ${name} series.`,
    });
  }
  return captions;
}

/** The heading above all designs of a series. */
export function designsHeading(designs: number | undefined): string {
  if (!designs) return 'All designs';
  return designs === 1 ? 'The design' : `All ${NUMBER_WORDS[designs]?.toLowerCase() ?? designs} designs`;
}

export function categoriesWithContent(series: Series[], products: Product[], mode: BuildMode): Category[] {
  const shown = new Set(visible([...series, ...products], mode).map(({ category }) => category));
  return (['high-up', 'kitkat', 'ramen'] as const).filter(category => shown.has(category));
}

/** Whether Home has its collection: a row of series the hero does not have, or a wall of another category. */
export const hasCollection = (series: Series[], products: Product[], mode: BuildMode): boolean =>
  homeRow(series, mode).length > 0 || categoriesWithContent(series, products, mode).some(category => category !== 'high-up');

export interface Group { id: string; title: string; items: (Series | Product)[] }

/** The id of a group, from its name: "Line Friends" gives "line-friends". */
export const groupId = (name: string): string => name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-');

/**
 * One catalog page as groups, in the records' order. 'all': one group per category with content (ids
 * 'high-up', 'kitkat', 'ramen'). 'high-up': one group per character family. 'kitkat': one group. 'ramen':
 * one group per brand.
 */
export function catalogGroups(series: Series[], products: Product[], page: 'all' | Category, mode: BuildMode): Group[] {
  const shown = visible([...byOrder(series), ...byOrder(products)], mode);
  const itemsOf = (category: Category) => shown.filter(item => item.category === category);
  if (page === 'all' || page === 'kitkat') {
    return categoriesWithContent(series, products, mode).filter(category => page === 'all' || category === page).map(category => {
      const items = itemsOf(category);
      // Ramen is of several brands.
      return { id: category, title: category === 'ramen' ? 'Ramen' : items[0]!.brand, items };
    });
  }
  const named = Map.groupBy(itemsOf(page), item => item.category === 'high-up' ? item.family : item.brand);
  return [...named].map(([name, items]) => ({
    id: groupId(name),
    title: page === 'high-up' && name === 'Other' ? 'Other series' : name,
    items,
  }));
}

/** The picture for a small tile. A series: its first cut-out can, else its lineup. A product: its pack. */
export function smallPicture({ category, pictures }: Series | Product, mode: BuildMode): Picture | undefined {
  const shown = usable(pictures, mode);
  if (category !== 'high-up') return shown.find(({ kind }) => kind === 'pack' || kind === 'framed');
  const [firstCan] = shown.filter(({ kind }) => kind === 'cutout').sort((a, b) => (a.design ?? Infinity) - (b.design ?? Infinity));
  return firstCan ?? shown.find(({ kind }) => kind === 'lineup');
}

/** "24 series, 18 products". A kind of which there is none is left out. */
export function countText(series: number, products: number): string {
  return [series && `${series} series`, products && `${products} ${products === 1 ? 'product' : 'products'}`]
    .filter(Boolean).join(', ');
}

/** Which build this is. Under plain Node there is no import.meta.env, so the answer is the strict one. */
export function mode(): BuildMode {
  return import.meta.env?.PORTABLE ? 'preview' : 'public';
}
