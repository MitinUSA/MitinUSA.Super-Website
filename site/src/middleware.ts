import { defineMiddleware } from 'astro:middleware';

// Portable preview only. Pages are written with normal addresses ("/products/", "/assets/x.css").
// While Astro writes each page to a file, this makes every address relative to the site's top
// folder and adds a <base> that points there. It does nothing in the normal build.
const ADDRESS = /(\s(?:href|src|srcset|data-cans)=")([^"]*)"/g;

function portable(address: string, page: string) {
  if (address.startsWith('#')) return `${page}index.html${address}`;   // <base> would misdirect a bare "#main"
  if (!address.startsWith('/') || address.startsWith('//')) return address;
  const [path, rest = ''] = address.slice(1).split(/(?=[?#])/, 2);
  const isPage = path === '' || path.endsWith('/');
  return (isPage ? `${path}index.html` : path) + rest;
}

export const onRequest = defineMiddleware(async ({ url }, next) => {
  const response = await next();
  if (!import.meta.env.PORTABLE || !response.headers.get('content-type')?.includes('text/html')) return response;
  const page = url.pathname.slice(1);
  const up = '../'.repeat(page.split('/').length - 1) || './';
  const html = (await response.text())
    .replace(ADDRESS, (_, name, value) => `${name}${
      name.includes('srcset') ? value.split(', ').map((v: string) => portable(v, page)).join(', ')
      : name.includes('data-cans') ? value.slice(1)
      : portable(value, page)}"`)
    // "persist" keeps this element, already resolved to the top folder, through client-side page changes.
    .replace('<head>', `<head><base href="${up}" data-astro-transition-persist="base">`);
  return new Response(html, response);
});
