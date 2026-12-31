/**
 * Portable preview only. Turns one address, as written in a page's HTML, into one relative to the
 * site's top folder that names a real file. `page` is the page's own folder: '' or 'products/'.
 */
export function portable(address: string, page: string): string {
  if (address.startsWith('#')) return `${page}index.html${address}`;   // <base> would misdirect a bare "#main"
  if (!address.startsWith('/') || address.startsWith('//')) return address;
  const local = address.slice(1);
  // The text is still HTML-escaped, so the "#" of an entity such as "&#38;" does not start a hash.
  const cut = local.search(/\?|(?<!&)#/);
  const path = cut === -1 ? local : local.slice(0, cut);
  const isPage = path === '' || path.endsWith('/');
  return isPage ? `${path}index.html${local.slice(path.length)}` : local;
}
