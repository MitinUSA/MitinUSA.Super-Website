import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import {
  seriesPage,
  cardFacts, catalogGroups, categoriesWithContent, countText, designNumbers, designsHeading, designView, exhibitCaptions, groupId, hasCollection, heroSeries, mode, pagePictures, seriesState, showcaseSeries, showsOrigin, smallPicture, toConfirm, usable, visible, wallFacts,
  type BuildMode, type Picture, type PictureKind, type PictureStatus, type Product, type Series,
} from '../../src/lib/catalog.ts';

const picture = (kind: PictureKind, file: string, design?: number, status: PictureStatus = 'hold'): Picture =>
  ({ file, kind, status, width: 380, height: 690, alt: file, design });

/** A High Up series with everything on hold. */
function series({ cutouts = [], lineup = false, ...fields }: Partial<Series> & { cutouts?: number[]; lineup?: boolean }): Series {
  const id = fields.id ?? 'test';
  const pictures = cutouts.map(design => picture('cutout', `cans/${id}-${design}.webp`, design));
  if (lineup) pictures.push(picture('lineup', `lineups/${id}.webp`));
  return { id, category: 'high-up', brand: 'High Up', family: 'Test', name: 'Test', order: 1, status: 'hold', pictures, ...fields };
}

const product = (category: Product['category'], status: Product['status'] = 'hold'): Product =>
  ({ id: category, category, brand: 'Test', name: 'Test', order: 1, status, pictures: [] });

const colors = { room: '#C3D2E3', lettering: '#19367B' };

test('series state follows the pictures', () => {
  assert.equal(seriesState(series({ designs: 4, cutouts: [1, 2, 3, 4] }), 'preview'), 'full');
  assert.equal(seriesState(series({ designs: 4, cutouts: [1, 3], lineup: true }), 'preview'), 'partial');
  assert.equal(seriesState(series({ designs: 4, cutouts: [], lineup: true }), 'preview'), 'lineup');
  assert.equal(seriesState(series({ designs: 4, cutouts: [] }), 'preview'), 'none');
});

test('a series has a page only when this build has a picture of it', () => {
  const held = series({ id: 'hangyodon', pictures: [picture('lineup', 'a.webp')] });
  assert.equal(seriesPage(held, 'preview'), '/products/sparkling-water/hangyodon/');
  assert.equal(seriesPage(held, 'public'), undefined);
  assert.equal(seriesPage({ ...held, pictures: [] }, 'preview'), undefined);
});

test('the public build hides held records and held pictures', () => {
  const s = series({ designs: 4, cutouts: [1, 2, 3, 4] });        // everything on hold
  assert.deepEqual(visible([s], 'public'), []);
  assert.equal(seriesState({ ...s, status: 'confirmed' }, 'public'), 'none');
  assert.deepEqual(categoriesWithContent([s], [], 'public'), []);
  assert.deepEqual(heroSeries([s], 'public'), []);
});

test('the public build shows confirmed records and cleared pictures', () => {
  const cleared = [1, 2, 3].map(design => picture('cutout', `cans/a-${design}.webp`, design, 'cleared'));
  const held = picture('cutout', 'cans/a-4.webp', 4);
  const s = series({ designs: 4, status: 'confirmed', pictures: [...cleared, held], ...colors });
  assert.deepEqual(visible([s, series({})], 'public'), [s]);
  assert.deepEqual(usable(s.pictures, 'public'), cleared);
  assert.deepEqual(usable(s.pictures, 'preview'), s.pictures);
  assert.equal(seriesState(s, 'public'), 'partial');
  assert.equal(designView(s, 4, 'public'), null);
  assert.deepEqual(designNumbers(s, 'public'), [1, 2, 3]);
  assert.equal(showcaseSeries([s], 'public'), null);               // three of four designs are not the series
  assert.deepEqual(heroSeries([{ ...s, designs: 3 }], 'public').map(({ id }) => id), ['test']);
  assert.deepEqual(heroSeries([{ ...s, designs: 3, status: 'hold' }], 'public'), []);
});

test('the preview says "to confirm" where a record, or a picture of it that the place shows, is on hold', () => {
  const [cleared, held] = (['cleared', 'hold'] as const).map(status => picture('cutout', `cans/${status}.webp`, 1, status)) as [Picture, Picture];
  const [confirmed, waiting] = [series({ status: 'confirmed', pictures: [cleared, held] }), series({ pictures: [cleared] })];
  assert.equal(toConfirm([waiting, cleared], 'preview'), true);
  assert.equal(toConfirm([waiting], 'preview'), true);
  assert.equal(toConfirm([confirmed, cleared, held], 'preview'), true);
  assert.equal(toConfirm([confirmed, cleared], 'preview'), false, 'the record has a held picture, but the place does not show it');
  assert.equal(toConfirm([confirmed], 'preview'), false);
  assert.equal(toConfirm([], 'preview'), false);
  // A brand's wall: the brand, and every record it counts.
  const brand = { id: 'moon', name: 'Moon' };
  assert.equal(toConfirm([{ ...brand, status: 'confirmed' }, confirmed, confirmed], 'preview'), false);
  assert.equal(toConfirm([{ ...brand, status: 'confirmed' }, confirmed, waiting], 'preview'), true);
  assert.equal(toConfirm([{ ...brand, status: 'hold' }, confirmed], 'preview'), true);
  for (const shown of [[waiting, held], [confirmed, held]]) assert.equal(toConfirm(shown, 'public'), false, 'the public build never says it');
});

test('a design without a cut-out falls back to the lineup', () => {
  const s = series({ designs: 4, cutouts: [1], lineup: true });
  assert.equal(designView(s, 1, 'preview')?.kind, 'cutout');
  assert.equal(designView(s, 2, 'preview')?.kind, 'lineup-crop');
  assert.equal(designView(s, 2, 'preview')?.picture.file, 'lineups/test.webp');
  assert.equal(designView(s, 0, 'preview'), null);
  assert.equal(designView(s, 5, 'preview'), null);
});

test('an unknown number of designs is never treated as complete', () => {
  const s = series({ cutouts: [2] });                              // no designs, no lineup
  assert.equal(seriesState(s, 'preview'), 'partial');
  assert.deepEqual(designNumbers(s, 'preview'), [2]);
  assert.equal(designView(s, 1, 'preview'), null);
  assert.deepEqual(designNumbers(series({ designs: 4, cutouts: [1], lineup: true }), 'preview'), [1, 2, 3, 4]);
  assert.deepEqual(heroSeries([{ ...s, room: '#C3D2E3', lettering: '#19367B' }], 'preview'), []);
});

test('design numbers are ascending whatever the order of the pictures', () => {
  assert.deepEqual(designNumbers(series({ cutouts: [4, 1, 3] }), 'preview'), [1, 3, 4]);
});

test('the hero takes at most six full series with a room', () => {
  const eight = Array.from({ length: 8 }, (_, i) => series({ id: `s${i}`, order: i, designs: 4, cutouts: [1, 2, 3, 4], ...colors }));
  assert.deepEqual(heroSeries(eight, 'preview').map(s => s.id), ['s0', 's1', 's2', 's3', 's4', 's5']);
  assert.deepEqual(heroSeries(eight.toReversed(), 'preview').map(s => s.id), ['s0', 's1', 's2', 's3', 's4', 's5']);
  assert.deepEqual(heroSeries([series({ designs: 4, cutouts: [1, 2, 3, 4] })], 'preview'), []);   // no room, so not a hero
});

test('the showcase is the first full series outside the hero with three designs or more', () => {
  const partial = series({ id: 'partial', order: 1, designs: 4, cutouts: [1, 2, 4], lineup: true });
  const pair = series({ id: 'pair', order: 2, designs: 2, cutouts: [1, 2] });
  const three = series({ id: 'three', order: 3, designs: 3, cutouts: [1, 2, 3] });
  const four = series({ id: 'four', order: 4, designs: 4, cutouts: [1, 2, 3, 4] });
  const all = [four, three, pair, partial];
  assert.equal(showcaseSeries(all, 'preview')?.id, 'three');
  assert.equal(showcaseSeries(all, 'preview', [three])?.id, 'four');
  // Every one that would do is in the hero: better the first again than none.
  assert.equal(showcaseSeries(all, 'preview', [three, four])?.id, 'three');
  assert.equal(showcaseSeries([pair, partial], 'preview'), null);
  assert.equal(showcaseSeries([four], 'public'), null);
});

const fact = (value: string) => ({ value, source: 'test' });

test('a wall has the facts of the record, in a fixed order, and nothing for the others', () => {
  assert.deepEqual(wallFacts(series({ designs: 4, caseSize: fact('24 x 330 ml'), size: fact('330 ml'), flavor: fact('Grape') })), [
    { label: 'Flavor', value: 'Grape' }, { label: 'Size', value: '330 ml' },
    { label: 'Case', value: '24 x 330 ml' }, { label: 'Designs', value: '4' },
  ]);
});

test('on a wall the brand and the series are no rows, for they stand above the facts', () => {
  assert.deepEqual(wallFacts(series({})), []);
  const facts = { flavor: fact('Grape'), size: fact('330 ml'), origin: fact('Moon'), caseSize: fact('24 x 330 ml'), designs: 4 };
  assert.deepEqual(wallFacts(series(facts)).map(({ label }) => label), ['Flavor', 'Size', 'Origin', 'Case', 'Designs']);
});

test('an origin on record is on the wall and the cards, between the size and the case', () => {
  const facts = { flavor: fact('Grape'), size: fact('330 ml'), origin: fact('Moon'), caseSize: fact('24 x 330 ml') };
  assert.deepEqual(wallFacts(series(facts)), [
    { label: 'Flavor', value: 'Grape' }, { label: 'Size', value: '330 ml' },
    { label: 'Origin', value: 'Moon' }, { label: 'Case', value: '24 x 330 ml' },
  ]);
  const lines = ['Grape', '330 ml', 'Origin, Moon', 'Case, 24 x 330 ml'];
  assert.deepEqual(cardFacts(series(facts)), lines);
  assert.deepEqual(cardFacts({ ...product('ramen'), ...facts }), lines);
  assert.deepEqual(cardFacts({ ...product('ramen'), size: fact('330 ml') }), ['330 ml']);
  assert.deepEqual(cardFacts(product('ramen')), []);
});

test('a buyer list has an Origin column only when one of its items has an origin', () => {
  const placed = { ...product('ramen'), origin: fact('Moon') };
  assert.equal(showsOrigin([product('ramen'), placed]), true);
  assert.equal(showsOrigin([product('ramen'), series({})]), false);
  assert.equal(showsOrigin([]), false);
});

test('the exhibit captions: flavor, then size with the origin or else the case, then the designs', () => {
  const everything = { name: 'Moon', flavor: fact('Grape'), size: fact('330 ml'), caseSize: fact('24 x 330 ml'), designs: 4 };
  assert.deepEqual(exhibitCaptions(series(everything)), [
    { kind: 'flavor', above: 'Flavor', large: 'Grape' },
    { kind: 'size', large: '330 ml', below: 'Case, 24 x 330 ml' },
    { kind: 'designs', large: 'Four designs', below: 'in the Moon series.' },
  ]);
  assert.equal(exhibitCaptions(series({ ...everything, origin: fact('Made on the Moon') }))[1]?.below, 'Made on the Moon');
  assert.equal(exhibitCaptions(series({ size: fact('330 ml') }))[0]?.below, undefined);
});

test('a caption without its fact is left out', () => {
  assert.deepEqual(exhibitCaptions(series({ designs: 3 })).map(({ kind, large }) => [kind, large]), [['designs', 'Three designs']]);
  assert.deepEqual(exhibitCaptions(series({ designs: 1 })).map(({ large }) => large), ['One design']);
  assert.deepEqual(exhibitCaptions(series({ caseSize: fact('24 x 330 ml'), origin: fact('Moon') })), []);   // no size to put them under
});

test('the heading above all designs says how many there are, when that is known', () => {
  assert.equal(designsHeading(undefined), 'All designs');
  assert.equal(designsHeading(1), 'The design');
  assert.deepEqual([2, 3, 4].map(designsHeading), ['All two designs', 'All three designs', 'All four designs']);
});

test('a series page shows its designs, the lineup photo and the carton, and without a cut-out the photo comes first', () => {
  const carton = picture('carton', 'cartons/a.webp');
  const shown = (s: Series, mode: BuildMode = 'preview') => {
    const { photo, lineup, carton, all } = pagePictures(s, mode);
    return { photo: photo?.file, lineup: lineup?.file, carton: carton?.file, all: all.map(({ file }) => file) };
  };
  // Design 2 is a part of the lineup photo, which is counted once.
  const some = series({ designs: 2, cutouts: [1], lineup: true });
  assert.deepEqual(shown({ ...some, pictures: [...some.pictures, carton] }),
    { photo: undefined, lineup: 'lineups/test.webp', carton: 'cartons/a.webp', all: ['cans/test-1.webp', 'lineups/test.webp', 'cartons/a.webp'] });
  assert.deepEqual(shown(series({ lineup: true })), { photo: 'lineups/test.webp', lineup: undefined, carton: undefined, all: ['lineups/test.webp'] });
  // A cut-out nobody may see is not on the page.
  assert.deepEqual(shown({ ...some, pictures: [...some.pictures.map(one => one.kind === 'lineup' ? { ...one, status: 'cleared' as const } : one), carton] }, 'public'),
    { photo: 'lineups/test.webp', lineup: undefined, carton: undefined, all: ['lineups/test.webp'] });
});

test('Home has its collection with a product to show, or with a series the hero does not have', () => {
  const full = series({ designs: 1, cutouts: [1], ...colors });
  assert.equal(hasCollection([], [], 'preview'), false);
  assert.equal(hasCollection([full], [], 'preview'), false, 'the hero has it');
  assert.equal(hasCollection([full, series({ id: 'b', lineup: true })], [], 'preview'), true);
  assert.equal(hasCollection([full], [product('ramen')], 'preview'), true);
  assert.equal(hasCollection([full], [product('ramen')], 'public'), false);
});

test('categories with content come in a fixed order', () => {
  assert.deepEqual(categoriesWithContent([series({})], [product('ramen'), product('kitkat')], 'preview'), ['high-up', 'kitkat', 'ramen']);
  assert.deepEqual(categoriesWithContent([], [product('ramen', 'confirmed'), product('kitkat')], 'public'), ['ramen']);
});

/** The real records of one kind, in no order that the site could rely on. */
const real = <T>(kind: string): T[] => readdirSync(new URL(`../../src/content/${kind}/`, import.meta.url))
  .map(file => JSON.parse(readFileSync(new URL(`../../src/content/${kind}/${file}`, import.meta.url), 'utf8')) as T);
const groupsOf = (page: Parameters<typeof catalogGroups>[2]) => catalogGroups(real<Series>('series'), real<Product>('products'), page, 'preview');
const outline = (groups: ReturnType<typeof catalogGroups>) => groups.map(({ id, title, items }) => [id, title, items.length]);

test('the whole catalog has one group for each category', () => {
  assert.deepEqual(outline(groupsOf('all')), [['high-up', 'High Up', 24], ['kitkat', 'KitKat Japan', 10], ['ramen', 'Ramen', 8]]);
});

test('the High Up page has one group for each character family', () => {
  assert.deepEqual(outline(groupsOf('high-up')), [
    ['sanrio', 'Sanrio', 8], ['peanuts', 'Peanuts', 2], ['spongebob', 'SpongeBob', 2], ['marvel', 'Marvel', 3],
    ['transformers', 'Transformers', 4], ['line-friends', 'Line Friends', 4], ['other', 'Other series', 1],
  ]);
});

test('the KitKat page has one group, and the ramen page one for each brand', () => {
  assert.deepEqual(outline(groupsOf('kitkat')), [['kitkat', 'KitKat Japan', 10]]);
  assert.deepEqual(outline(groupsOf('ramen')), [['otoki', 'OTOKI', 3], ['paldo', 'Paldo', 4], ['nongshim', 'Nongshim', 1]]);
});

test('the items of a group stand in the order of their records, and every page holds all of its category', () => {
  for (const page of ['all', 'high-up', 'kitkat', 'ramen'] as const) {
    const groups = groupsOf(page);
    for (const { title, items } of groups) assert.deepEqual(items, items.toSorted((a, b) => a.order - b.order), title);
    if (page !== 'all') assert.deepEqual(groups.flatMap(({ items }) => items), groupsOf('all').find(({ id }) => id === page)!.items);
  }
});

test('a category or a group with nothing to show is left out', () => {
  const sanrio = series({ id: 'a', family: 'Sanrio', status: 'confirmed' });
  const all = [sanrio, series({ id: 'b', family: 'Marvel', order: 2 })];
  const items = [product('kitkat'), { ...product('ramen', 'confirmed'), brand: 'Paldo' }, { ...product('ramen'), brand: 'OTOKI' }];
  assert.deepEqual(outline(catalogGroups(all, items, 'all', 'public')), [['high-up', 'High Up', 1], ['ramen', 'Ramen', 1]]);
  assert.deepEqual(catalogGroups(all, items, 'high-up', 'public'), [{ id: 'sanrio', title: 'Sanrio', items: [sanrio] }]);
  assert.deepEqual(outline(catalogGroups(all, items, 'ramen', 'public')), [['paldo', 'Paldo', 1]]);
  assert.deepEqual(catalogGroups(all, items, 'kitkat', 'public'), []);
  assert.deepEqual(catalogGroups([], [], 'all', 'preview'), []);
});

test('the id of a group is its name in lower case, with a hyphen for everything that is no letter or digit', () => {
  assert.deepEqual(['Line Friends', 'OTOKI', 'Tom & Jerry 2'].map(groupId), ['line-friends', 'otoki', 'tom-jerry-2']);
});

test('the mode is public when nothing says otherwise', () => assert.equal(mode(), 'public'));

test('a design is numbered by its place in the lineup photo, not by its file name', () => {
  const placed = (id: string) => {
    const { pictures }: Series = JSON.parse(readFileSync(new URL(`../../src/content/series/${id}.json`, import.meta.url), 'utf8'));
    return pictures.filter(({ kind }) => kind === 'cutout').map(({ file, design, alt }) => [design, file, alt.split(', ').at(-1)]);
  };
  assert.deepEqual(placed('sanrio-friends'), [
    [2, 'cans/sanrio-friends-1.webp', 'design 2'],
    [3, 'cans/sanrio-friends-2.webp', 'design 3'],
  ]);
  assert.deepEqual(placed('hangyodon'), [
    [1, 'cans/hangyodon-4.webp', 'design 1'],
    [2, 'cans/hangyodon-3.webp', 'design 2'],
    [3, 'cans/hangyodon-1.webp', 'design 3'],
    [4, 'cans/hangyodon-2.webp', 'design 4'],
  ]);
});

test('the count names series and products, one or many, and leaves out a kind that is not there', () => {
  assert.equal(countText(24, 18), '24 series, 18 products');
  assert.equal(countText(1, 1), '1 series, 1 product');
  assert.equal(countText(0, 10), '10 products');
  assert.equal(countText(3, 0), '3 series');
});

test('the small picture is the first cut-out, else the lineup, or a product pack', () => {
  assert.equal(smallPicture(series({ cutouts: [3, 2], lineup: true }), 'preview')?.file, 'cans/test-2.webp');
  assert.equal(smallPicture(series({ lineup: true }), 'preview')?.file, 'lineups/test.webp');
  assert.equal(smallPicture(series({ cutouts: [1] }), 'public'), undefined);
  const framed = picture('framed', 'kitkat/a.webp');
  assert.equal(smallPicture({ ...product('kitkat'), pictures: [picture('carton', 'b.webp'), framed] }, 'preview'), framed);
});
