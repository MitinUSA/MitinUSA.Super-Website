// What several pages share in words: the menus, the addresses outside the site, and what MITIN does.
import { ADDRESS, type PageId } from './site-pages.ts';

export const EMAIL = 'customerservice@mitinusa.com';
export const FAIRE = 'https://mitin.faire.com';
/** What MITIN does. Wording of the design, like a headline, and so not one of the texts on record. */
export const SENTENCE = 'MITIN imports snacks and drinks and supplies stores across the United States and Canada.';

export interface NavItem { label: string; href: string }

const MENU = [['products', 'Products'], ['brands', 'Brands'], ['about', 'About'], ['wholesale', 'Wholesale']] as const;
const FOOT = [...MENU, ['contact', 'Contact'], ['privacy', 'Privacy']] as const;

const items = (entries: readonly (readonly [PageId, string])[], built: ReadonlySet<PageId>): NavItem[] =>
  entries.filter(([id]) => built.has(id)).map(([id, label]) => ({ label, href: ADDRESS[id] }));

/** The top bar and the phone menu. `built`: the pages this build has (lib/built-pages.ts). */
export const navItems = (built: ReadonlySet<PageId>): NavItem[] => items(MENU, built);
/** The footer: the same, then Contact and Privacy. */
export const footItems = (built: ReadonlySet<PageId>): NavItem[] => items(FOOT, built);
