// Reads the content records for the tools that check them. src/content.config.ts checks every value again
// when the site is built; this finds first what those tools need, and names the file that lacks it.
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const site = fileURLToPath(new URL('../', import.meta.url));

/** The folder with series/, products/, brands/ and texts/. CONTENT_DIR names another one, from the site folder. */
export const contentFolder = path.resolve(site, process.env.CONTENT_DIR || 'src/content');

const ITEM = ['id', 'category', 'brand', 'name', 'order', 'status', 'pictures'];
const KEYS = { series: [...ITEM, 'family'], products: ITEM, brands: ['id', 'name', 'status'], texts: ['id', 'page', 'order', 'body', 'status', 'source'] };
const PICTURE_KEYS = ['file', 'kind', 'status', 'width', 'height', 'alt'];
const COLOR = /^#[0-9A-F]{6}$/;

const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const missing = (value, keys) => keys.filter(key => value[key] === undefined).map(key => `"${key}" is missing`);

/** What is wrong with the values of a text that has all its keys. */
function textFaults(text) {
  const found = [];
  const oneOf = (key, ...values) => {
    if (!values.includes(text[key])) found.push(`"${key}" is ${JSON.stringify(text[key])}, not ${values.map(value => `"${value}"`).join(' or ')}`);
  };
  oneOf('page', 'about', 'privacy');
  oneOf('status', 'confirmed', 'hold');
  if (!Number.isInteger(text.order)) found.push(`"order" is ${JSON.stringify(text.order)}, not a whole number`);
  for (const key of ['id', 'heading', 'body', 'source']) {
    if (text[key] === undefined) continue;   // only "heading" may be left out
    if (typeof text[key] !== 'string') found.push(`"${key}" is not a text`);
    else if (!text[key].trim()) found.push(`"${key}" is empty`);
  }
  return found;
}

/** What is wrong with a record of this kind. */
function faults(kind, record) {
  if (!isObject(record)) return ['is not a record'];
  const found = missing(record, KEYS[kind]);
  if (kind === 'texts') return found.length ? found : textFaults(record);
  for (const key of ['room', 'lettering']) {
    if (record[key] !== undefined && !COLOR.test(record[key])) found.push(`"${key}" is ${JSON.stringify(record[key])}, not a color written as #RRGGBB in capitals`);
  }
  if (record.pictures === undefined) return found;
  if (!Array.isArray(record.pictures)) return [...found, '"pictures" is not a list'];
  record.pictures.forEach((picture, i) => {
    const wrong = isObject(picture) ? missing(picture, PICTURE_KEYS) : ['is not a record'];
    if (picture?.kind === 'cutout' && picture.design === undefined) wrong.push('a cut-out needs its "design"');
    found.push(...wrong.map(text => `picture ${i + 1}: ${text}`));
  });
  return found;
}

/**
 * The records of one kind, by their file's path from the content folder. One that cannot be used is left
 * out, and each thing wrong with it goes to `problem` as one line that begins with "content/<file>".
 */
export async function readRecords(kind, problem, folder = contentFolder) {
  const records = new Map();
  if (!existsSync(path.join(folder, kind))) {
    problem(`content/${kind}/: no such folder in ${path.dirname(path.join(folder, kind))}`);
    return records;
  }
  for (const name of (await readdir(path.join(folder, kind))).filter(name => name.endsWith('.json')).sort()) {
    const file = `${kind}/${name}`;
    let record;
    try {
      record = JSON.parse(await readFile(path.join(folder, file), 'utf8'));
    } catch (error) {
      problem(`content/${file}: cannot be read (${error.message.replace(/\s+/g, ' ')})`);
      continue;
    }
    const found = faults(kind, record);
    for (const text of found) problem(`content/${file}: ${text}`);
    if (!found.length) records.set(file, record);
  }
  return records;
}
