// The mark on the menu link to the page being read, for the page as it is built and for the bar's own script.

/**
 * What "aria-current" says on a menu link to `href` while the page at `pathname` is read: "page" on the page itself,
 * and "true" on a page that lies under it, as a series lies under Products. Both look the same (shell.css). Not for a
 * link to Home, which every page lies under. In the preview an address names the file, "products/index.html".
 */
export function currentMark(href: string, pathname: string): 'page' | 'true' | undefined {
  const [link, page] = [href, pathname].map(address => address.replace(/(^|\/)index\.html$/, '$1')) as [string, string];
  if (link === page) return 'page';
  return link.endsWith('/') && page.startsWith(link) ? 'true' : undefined;
}
