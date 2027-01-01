// What the site says about the company and about privacy, as records with a status, like products: so the
// public build cannot show a sentence that waits for the owner.
import { visible, type BuildMode, type Status } from './catalog.ts';

export interface Text {
  id: string;
  page: 'about' | 'privacy';
  /** Its place on the page. */
  order: number;
  heading?: string;
  body: string;
  status: Status;
  source: string;
}

/** The texts of one page that this build may show, in order. */
export function pageTexts(all: Text[], page: Text['page'], mode: BuildMode): Text[] {
  return visible(all, mode).filter(text => text.page === page).sort((a, b) => a.order - b.order);
}
