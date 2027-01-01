// What a search engine is told about the company and about each series, as JSON-LD (schema.org). Only what the
// pages say too: no price, no offer and no rating.
import type { Series } from './catalog.ts';
import { EMAIL, FAIRE } from './nav.ts';

const CONTEXT = { '@context': 'https://schema.org' };

/** JSON-LD for the company: its name, the email address and the Faire page; `url` only with a site. */
export function companyData(site?: string): object {
  return { ...CONTEXT, '@type': 'Organization', name: 'MITIN', email: EMAIL, sameAs: [FAIRE], ...(site && { url: site }) };
}

/** JSON-LD for one series. */
export function seriesData({ brand, name }: Series): object {
  return { ...CONTEXT, '@type': 'Product', name: `${brand} ${name}`, brand: { '@type': 'Brand', name: brand }, category: 'Sparkling water' };
}

/** The data as it stands in a page. No text in it can end the script element. */
export const jsonLd = (data: object): string => JSON.stringify(data).replaceAll('<', '\\u003c');
