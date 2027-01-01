// The catalog's two views. The page holds both from the start; this only hides one of them. The choice is
// kept in the browser tab's own storage, so it goes along from page to page.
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
  const toolbar = catalog?.querySelector<HTMLElement>('[data-toolbar]');
  const list = catalog?.querySelector<HTMLElement>('[data-list]');
  // Without anything to show there is no list.
  if (!catalog || !toolbar || !list) return;
  const views = [...toolbar.querySelectorAll<HTMLButtonElement>('[data-show]')];

  function show(view: string): void {
    for (const part of list!.querySelectorAll<HTMLElement>('[data-view]')) part.hidden = part.dataset.view !== view;
    for (const button of views) button.ariaPressed = String(button.dataset.show === view);
    catalog!.dataset.ready = '';
  }

  /** The list has become another one. If its start is behind the toolbar, it is brought back below it. */
  function toStart(): void {
    const behind = list!.getBoundingClientRect().top - toolbar!.getBoundingClientRect().bottom;
    if (behind < 0) scrollBy({ top: behind, behavior: 'instant' });
  }

  toolbar.addEventListener('click', event => {
    const view = event.target instanceof Element && event.target.closest<HTMLButtonElement>('[data-show]')?.dataset.show;
    if (!view) return;
    show(view);
    rememberView(view);
    toStart();
  });

  /**
   * Shows the view to begin with. The page arrives with the cards and has been scrolled by them already, to a
   * group named in the address or, after Back, to where it was. The buyer list is shorter, so the same is done
   * again for it.
   */
  function begin(view: string): void {
    const before = scrollY;
    const group = document.getElementById(location.hash.slice(1));
    const atGroup = group && Math.abs(group.getBoundingClientRect().top - parseFloat(getComputedStyle(group).scrollMarginTop)) < 2;
    show(view);
    if (view === 'cards' || !before) return;
    if (atGroup) group.scrollIntoView({ behavior: 'instant' });
    else scrollTo({ top: before, behavior: 'instant' });
  }

  begin(views.find(({ dataset }) => dataset.show === rememberedView())?.dataset.show ?? 'cards');
});
