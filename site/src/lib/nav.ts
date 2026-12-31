// The site's own pages, and the addresses outside it.
import type { BuildMode } from './catalog.ts';

export const EMAIL = 'customerservice@mitinusa.com';
export const FAIRE = 'https://mitin.faire.com';

export interface NavItem { label: string; href: string }

/** The pages the top bar, phone menu and footer lead to. A page is added here only once it exists. */
export function navItems(_mode: BuildMode): NavItem[] {
  return [{ label: 'Products', href: '/products/' }];
}
