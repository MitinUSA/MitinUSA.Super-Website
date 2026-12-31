// Finds a record's picture in src/pictures/. The one module in lib/ that needs Astro to run.
// Import it only in the top part (frontmatter) of a page or component. In a browser script it would
// put every picture into the build, held ones too.
import type { ImageMetadata } from 'astro';

const FOLDER = '/src/pictures/';
const files = import.meta.glob<{ default: ImageMetadata }>('/src/pictures/**/*.{webp,png,jpg,jpeg}', { eager: true });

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
