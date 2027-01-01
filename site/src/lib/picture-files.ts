// Finds a record's picture in src/pictures/. The one module in lib/ that needs Astro to run.
// Import it only in the top part (frontmatter) of a page or component. In a browser script it would
// put every picture into the build, held ones too.
import type { ImageMetadata, ImageOutputFormat } from 'astro';
import { mode } from './catalog.ts';

const FOLDER = '/src/pictures/';
const files = import.meta.glob<{ default: ImageMetadata }>('/src/pictures/**/*.{webp,png,jpg,jpeg}', { eager: true });

/**
 * What every <Picture> in a list shares. The private page viewer opens no AVIF. The quality keeps a
 * page of some 100 pictures light on a phone; at these small sizes the loss cannot be seen.
 */
export const listPicture: { formats: ImageOutputFormat[]; fallbackFormat: ImageOutputFormat; quality: number } = {
  // In the preview none besides the fallback, which is WebP: a second list of the same files is only weight.
  formats: mode() === 'preview' ? [] : ['avif', 'webp'],
  fallbackFormat: 'webp',
  quality: 60,
};

/**
 * The part of a `sizes` list for phones: every phone asks for the file of this width, or a smaller one. By its
 * own width and its two, three or four dots to a pixel a phone would ask for up to twice as much, and the page
 * would go over its limit (tools/weight-limits.mjs). A narrow window with one dot to a pixel is no phone: write
 * the size it needs, in vw, after this.
 */
export const onPhone = (width: number) => [[3.1, 4], [2.1, 3], [1.5, 2]]
  .map(([from, dots]) => `(max-width:639px) and (min-resolution:${from}dppx) ${Math.floor(width / dots!)}px`).join();

/** For Astro's <Picture> and <Image>. `file` is as written in a record, for example "cans/hangyodon-1.webp". */
export function pictureFile(file: string): ImageMetadata {
  const found = files[FOLDER + file];
  if (!found) throw new Error(`src/pictures/${file} is missing. Run "node tools/sync-pictures.mjs".`);
  return found.default;
}

/** The address of the picture as it is, not resized, for a page to hand to its script. */
export function pictureUrl(file: string): string {
  return pictureFile(file).src;
}
