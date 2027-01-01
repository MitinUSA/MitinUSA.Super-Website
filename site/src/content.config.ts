import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// These mirror the types in lib/catalog.ts and lib/texts.ts. Unknown keys are refused, so a typing slip cannot hide a fact.
const status = z.enum(['confirmed', 'hold']);
const fact = z.strictObject({ value: z.string().min(1), source: z.string().min(1) });
const color = z.string().regex(/^#[0-9A-F]{6}$/, 'Write a color as #RRGGBB in capitals');
const design = z.int().min(1).max(4);

const picture = z.strictObject({
  file: z.string().min(1),
  kind: z.enum(['cutout', 'lineup', 'carton', 'framed', 'pack']),
  status: z.enum(['cleared', 'hold']),
  width: z.int().positive(),
  height: z.int().positive(),
  alt: z.string().min(1),
  design: design.optional(),
}).refine(p => p.kind !== 'cutout' || p.design !== undefined, { path: ['design'], message: 'A cut-out needs its design number' });

const shared = {
  id: z.string().min(1),
  brand: z.string().min(1),
  name: z.string().min(1),
  order: z.int(),
  status,
  flavor: fact.optional(),
  size: fact.optional(),
  caseSize: fact.optional(),
  origin: fact.optional(),
  room: color.optional(),
  lettering: color.optional(),
  pictures: z.array(picture),
};
const roomIsWhole = (record: { room?: string; lettering?: string }) => (record.room === undefined) === (record.lettering === undefined);
const ROOM_IS_WHOLE = 'room and lettering come together or not at all';

// Another folder only for the build with made-up records (tools/make-fixture.mjs).
const records = (folder: string) => glob({ pattern: '*.json', base: `${process.env.CONTENT_DIR || './src/content'}/${folder}` });

export const collections = {
  series: defineCollection({
    loader: records('series'),
    schema: z.strictObject({
      ...shared,
      category: z.literal('high-up'),
      family: z.string().min(1),
      designs: design.optional(),
    }).refine(roomIsWhole, ROOM_IS_WHOLE),
  }),
  products: defineCollection({
    loader: records('products'),
    schema: z.strictObject({ ...shared, category: z.enum(['kitkat', 'ramen']) }).refine(roomIsWhole, ROOM_IS_WHOLE),
  }),
  brands: defineCollection({
    loader: records('brands'),
    schema: z.strictObject({ id: z.string().min(1), name: z.string().min(1), status }),
  }),
  texts: defineCollection({
    loader: records('texts'),
    schema: z.strictObject({
      id: z.string().min(1),
      page: z.enum(['about', 'privacy']),
      order: z.int(),
      heading: z.string().min(1).optional(),
      body: z.string().min(1),
      status,
      source: z.string().min(1),
    }),
  }),
};
