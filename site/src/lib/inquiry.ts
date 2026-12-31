// The inquiry list: the ids a visitor has collected, and how they are saved. One line is one series
// or one product, with no quantity. Nothing here touches the page.

export const STORAGE_KEY = 'mitin.inquiry.v1';
const VERSION = 1;

/** The part of `localStorage` this needs. */
export interface Store { getItem(key: string): string | null; setItem(key: string, value: string): void }

/** The saved list, without repeats and ids that no longer exist. Empty when there is nothing readable. */
export function load(store: Store | null, known: ReadonlySet<string>): string[] {
  try {
    const saved = JSON.parse(store?.getItem(STORAGE_KEY) ?? 'null');
    if (saved?.v !== VERSION || !Array.isArray(saved.items)) return [];
    return [...new Set<string>(saved.items)].filter(id => known.has(id));
  } catch {
    return [];
  }
}

export function add(items: readonly string[], id: string): string[] {
  return items.includes(id) ? [...items] : [...items, id];
}

export function remove(items: readonly string[], id: string): string[] {
  return items.filter(item => item !== id);
}

/** Says whether the list was saved. A browser may refuse, for example in private browsing. */
export function save(store: Store | null, items: readonly string[]): boolean {
  if (!store) return false;
  try {
    store.setItem(STORAGE_KEY, JSON.stringify({ v: VERSION, items }));
    return true;
  } catch {
    return false;
  }
}

/** What an Add button says while its item is on the list, and while it is not. */
export function addText(listed: boolean): string {
  return listed ? 'On your list' : 'Add to inquiry list';
}
