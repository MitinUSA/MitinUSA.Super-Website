// The catalog's filter and its two views. The page holds everything from the start; this only hides
// parts of it. The filter is kept in the address, the view in the browser tab's own storage.
import { countText } from '../lib/catalog.ts';
import { onPage } from './lifecycle.ts';

const VIEW_KEY = 'mitin.catalog-view';

/** Storage may be switched off. The view is then not remembered, which is no loss. */
function rememberedView(): string | null {
  try {
    return sessionStorage.getItem(VIEW_KEY);
  } catch {
    return null;
  }
}

function rememberView(view: string): void {
  try {
    sessionStorage.setItem(VIEW_KEY, view);
  } catch { /* see above */ }
}

onPage(() => {
  const catalog = document.querySelector<HTMLElement>('[data-catalog]');
  if (!catalog) return;
  const toolbar = catalog.querySelector<HTMLElement>('[data-toolbar]')!;
  const list = catalog.querySelector<HTMLElement>('[data-list]')!;
  const groups = [...catalog.querySelectorAll<HTMLElement>('[data-group]')];
  const filters = [...toolbar.querySelectorAll<HTMLButtonElement>('[data-filter]')];
  const views = [...toolbar.querySelectorAll<HTMLButtonElement>('[data-show]')];

  /** Shows one category, or all of them for ''. */
  function filterBy(chosen: string): void {
    let series = 0, products = 0;
    for (const group of groups) {
      group.hidden = chosen !== '' && group.dataset.group !== chosen;
      if (group.hidden) continue;
      if (group.dataset.group === 'high-up') series += Number(group.dataset.count);
      else products += Number(group.dataset.count);
    }
    for (const button of filters) button.ariaPressed = String(button.dataset.filter === chosen);
    toolbar.querySelector('[data-shown]')!.textContent = countText(series, products);
  }

  function show(view: string): void {
    for (const part of list.querySelectorAll<HTMLElement>('[data-view]')) part.hidden = part.dataset.view !== view;
    for (const button of views) button.ariaPressed = String(button.dataset.show === view);
    catalog!.dataset.ready = '';
  }

  /** The list has become another one. If its start is behind the toolbar, it is brought back below it. */
  function toStart(): void {
    const behind = list.getBoundingClientRect().top - toolbar.getBoundingClientRect().bottom;
    if (behind < 0) scrollBy({ top: behind, behavior: 'instant' });
  }

  /** The filter named in the address: '' without a hash, nothing for a hash that means something else. */
  const named = () => filters.find(({ dataset }) => dataset.filter === location.hash.slice(1))?.dataset.filter;

  toolbar.addEventListener('click', event => {
    const button = event.target instanceof Element && event.target.closest<HTMLButtonElement>('button');
    if (!button) return;
    const { filter, show: view } = button.dataset;
    if (filter !== undefined) {
      filterBy(filter);
      // The whole address, because <base> misdirects a bare hash. The router needs its own state kept.
      history.replaceState(history.state, '', location.pathname + location.search + (filter && `#${filter}`));
    } else if (view) {
      show(view);
      rememberView(view);
    }
    toStart();
  });

  const listeners = new AbortController();
  addEventListener('hashchange', () => {
    const filter = named();
    if (filter !== undefined) filterBy(filter);
  }, { signal: listeners.signal });

  filterBy(named() ?? '');
  show(views.find(({ dataset }) => dataset.show === rememberedView())?.dataset.show ?? 'cards');
  return () => listeners.abort();
});
