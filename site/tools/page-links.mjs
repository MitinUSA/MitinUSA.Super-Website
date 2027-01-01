// Reads the addresses out of a finished page, for the two tools that check them: check-preview.mjs and
// check-public.mjs.

const decode = text => text
  .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
  .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
  .replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/** Every element's start tag, with its attributes. Comments and the text of scripts and styles are skipped. */
export function elements(html) {
  const markup = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/(<(script|style)\b(?:"[^"]*"|'[^']*'|[^'">])*>)[\s\S]*?<\/\2\s*>/gi, '$1');
  return [...markup.matchAll(/<([a-z][^\s/>]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/gi)].map(([, tag, text]) => {
    const attributes = new Map();
    for (const [, name, double, single, bare] of text.matchAll(/([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) {
      const key = name.toLowerCase();
      if (!attributes.has(key)) attributes.set(key, decode(double ?? single ?? bare ?? '').trim());
    }
    return { tag: tag.toLowerCase(), attributes };
  });
}

/** What the addresses of a page start from: its own address, or like in a browser its first <base>. */
export function baseOf(all, pageUrl) {
  const href = all.find(({ tag, attributes }) => tag === 'base' && attributes.has('href'))?.attributes.get('href');
  return href !== undefined && URL.canParse(href, pageUrl) ? new URL(href, pageUrl).href : pageUrl;
}

/** The addresses in a srcset, split as a browser does: an address may itself contain a comma. */
const srcsetAddresses = value =>
  [...value.matchAll(/[\s,]*(\S*[^\s,])(?:,|\s[^,]*|$)/g)].map(match => match[1]);

/** The addresses in an element's attributes, each with the attribute that names it. */
export const addressesIn = attributes => [
  ...['href', 'src', 'poster', 'xlink:href'].filter(name => attributes.has(name)).map(name => [name, attributes.get(name)]),
  ...srcsetAddresses(attributes.get('srcset') ?? '').map(address => ['srcset', address]),
];
