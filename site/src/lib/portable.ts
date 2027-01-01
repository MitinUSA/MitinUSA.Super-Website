/** The file Astro writes a page to, from the page's address: "/products/" gives "products/index.html". "Not found" is a file at the top. */
export const pageFile = (pathname: string): string => /^\/404(?:\/|\.html)?$/.test(pathname) ? '404.html' : `${pathname.slice(1)}index.html`;

/**
 * Portable preview only. Turns one address, as written in a page's HTML, into one relative to the
 * site's top folder that names a real file. `page` is the page's own file (pageFile).
 */
export function portable(address: string, page: string): string {
  if (address.startsWith('#')) return `${page}${address}`;   // <base> would misdirect a bare "#main"
  if (!address.startsWith('/') || address.startsWith('//')) return address;
  const local = address.slice(1);
  // The text is still HTML-escaped, so the "#" of an entity such as "&#38;" does not start a hash.
  const cut = local.search(/\?|(?<!&)#/);
  const path = cut === -1 ? local : local.slice(0, cut);
  const isPage = path === '' || path.endsWith('/');
  return isPage ? `${path}index.html${local.slice(path.length)}` : local;
}
