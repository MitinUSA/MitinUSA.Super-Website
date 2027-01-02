// What a web host and a search engine are given beside the pages: redirects from the old site's addresses,
// headers, robots.txt and the sitemap. Only the words of these files; write-host-files.mjs writes them.

const CATALOG = '/products/';

/** The old site's addresses, and where each leads. The last one only for now: what becomes of it is open. */
const OLD_ADDRESSES = [
  ['/ramen', '/', 301],
  ['/team-4', '/products/ramen/', 301],
  ['/2nd-gallery', '/products/kitkat/', 301],
  ['/3rd-gallery', '/products/sparkling-water/', 301],
  ['/sparkling-water', '/products/sparkling-water/', 301],
  ['/bts-coffee', CATALOG, 302],
];

/**
 * The lines of "_redirects" for the pages of this build (their addresses, as "/products/ramen/"). Each old address
 * is named without and with a closing slash, because a host may take only the form that is in the file. One whose
 * page is not built leads to the catalog, and only for now (302): a browser and a search engine keep a move "for
 * good" (301), and would go on to the catalog when the page is there.
 */
export function redirectLines(built) {
  const pages = new Set(built);
  return OLD_ADDRESSES.flatMap(([from, to, code]) => {
    const answer = to === '/' || pages.has(to) ? `${to} ${code}` : `${CATALOG} 302`;
    return [from, `${from}/`].map(address => `${address} ${answer}`);
  });
}

/** A host takes no longer line in "_headers". */
const LONGEST_LINE = 2000;

/**
 * The text of "_headers". `scriptHashes`: the sha256 of every inline script of the build that runs, base64.
 * Styles may be inline, because every wall's color is a style attribute. Pictures are files of the site, never
 * written into a page ("data:") or made by a script ("blob:"): the 3D can too draws its still picture's own file onto
 * a canvas, and uses none of the loaders of three.js, some of which would need "blob:". Cross-Origin-Opener-Policy
 * keeps the window of another site that opened this one out of it; the site opens no window, and its one link to
 * another site is an ordinary link. There is no Strict-Transport-Security
 * yet: it can affect other services on the domain (README.md, "Open points").
 */
export function headersText(scriptHashes) {
  const policy = [
    "default-src 'self'",
    ["script-src 'self'", ...scriptHashes.map(hash => `'sha256-${hash}'`)].join(' '),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self'",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'none'",
    "frame-ancestors 'none'",
  ].join('; ');
  const lines = [
    '/*',
    '  X-Content-Type-Options: nosniff',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()',
    '  Cross-Origin-Opener-Policy: same-origin',
    `  Content-Security-Policy: ${policy}`,
    // The names of these files change with what is in them.
    '/assets/*',
    '  Cache-Control: public, max-age=31536000, immutable',
  ];
  const longest = lines.toSorted((a, b) => b.length - a.length)[0];
  if (longest.length > LONGEST_LINE) {
    const count = number => number.toLocaleString('en-US');
    throw new Error(`_headers: the line "${longest.trim().split(':')[0]}" has ${count(longest.length)} characters, and a host takes at most ${count(LONGEST_LINE)}. Have the build write the inline scripts as files.`);
  }
  return `${lines.join('\n')}\n`;
}

/** sitemap.xml for these addresses under `site`, or nothing without a site. Not for "/404.html", which is no address of its own. */
export function sitemapXml(site, addresses) {
  if (!site) return undefined;
  const entries = addresses.filter(address => address.endsWith('/'))
    .map(address => `  <url><loc>${new URL(address, site).href.replaceAll('&', '&amp;')}</loc></url>\n`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('')}</urlset>\n`;
}

/** robots.txt: everything allowed, and the sitemap's address when there is a site. */
export function robotsTxt(site) {
  return `User-agent: *\nAllow: /\n${site ? `\nSitemap: ${new URL('/sitemap.xml', site).href}\n` : ''}`;
}

/** robots.txt of the trial build: every search engine shut out. */
export const SHUT_OUT = 'User-agent: *\nDisallow: /\n';

/** What lies at the top of the trial build, for whoever might take it for the public one. check-public.mjs refuses a folder with it. */
export const DO_NOT_UPLOAD = {
  name: 'DO-NOT-UPLOAD.txt',
  text: 'This folder is a trial build of the MITIN website, in which some products and pictures are marked as confirmed for tests only. '
    + 'Never put it on a web host: the public build is another folder, dist/site, and "npm run build" makes it.\n',
};

/** The site's own address from SITE_URL: "https://" and the host, without a path. Nothing when it is not set. */
export function siteAddress(value) {
  const given = value?.trim();
  if (!given) return undefined;
  const url = URL.canParse(given) ? new URL(given) : undefined;
  if (url?.protocol !== 'https:') throw new Error(`SITE_URL is "${given}", which is not an address that starts with "https://", such as https://www.example.com.`);
  return url.origin;
}
