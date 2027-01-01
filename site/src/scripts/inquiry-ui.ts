// The inquiry list on the page: the drawer, the Add buttons and the count in the top bar. The rules
// of the list itself are in lib/inquiry.ts.
import { STORAGE_KEY, add, addText, load, remove, save, type Store } from '../lib/inquiry.ts';
import { onPage } from './lifecycle.ts';

/** One entry of the JSON that InquiryDrawer.astro writes into every page. */
export interface ListItem {
  id: string;
  name: string;
  kind: string;
  picture?: string;
  toConfirm: boolean;
}

const catalog = new Map<string, ListItem>(
  (JSON.parse(document.getElementById('inquiry-items')?.textContent || '[]') as ListItem[]).map(item => [item.id, item]),
);
const known = new Set(catalog.keys());
const store = browserStore();

// These outlive a client-side page change, so a list that could not be saved is not lost by it.
let items = load(store, known);
let notSaving = false;

/** With storage switched off, some browsers throw as soon as it is named. */
function browserStore(): Store | null {
  try {
    return localStorage;
  } catch {
    return null;
  }
}

const drawer = () => document.querySelector<HTMLDialogElement>('#inquiry-list');

function change(next: string[]): void {
  items = next;
  notSaving = !save(store, items);
  render();
}

function render(): void {
  for (const count of document.querySelectorAll('[data-inquiry-count]')) count.textContent = String(items.length);
  for (const button of document.querySelectorAll<HTMLElement>('[data-add]')) {
    const listed = items.includes(button.dataset.add ?? '');
    button.textContent = addText(listed);
    button.ariaLabel = `${addText(listed)}: ${button.dataset.label}`;
    button.ariaPressed = String(listed);
  }
  const dialog = drawer();
  if (dialog) renderDrawer(dialog);
}

function renderDrawer(dialog: HTMLDialogElement): void {
  const list = dialog.querySelector<HTMLElement>('[data-lines]')!;
  const old = [...list.children] as HTMLElement[];
  const focused = old.findIndex(line => line.contains(document.activeElement));

  const lines = items.map(id => old.find(line => line.dataset.id === id) ?? newLine(dialog, catalog.get(id)!));
  list.replaceChildren(...lines);
  list.hidden = lines.length === 0;
  dialog.querySelector<HTMLElement>('[data-none]')!.hidden = lines.length > 0;
  dialog.querySelector<HTMLElement>('[data-not-saving]')!.hidden = !notSaving;
  // Only where the build has a page to send it from.
  const send = dialog.querySelector<HTMLElement>('[data-send]');
  if (send) send.hidden = lines.length === 0;

  // Replacing the lines drops the focus. It stays on its line, or goes to the one that took its place.
  if (focused === -1) return;
  const line = lines.find(({ dataset }) => dataset.id === old[focused]?.dataset.id) ?? lines[focused] ?? lines.at(-1);
  (line?.querySelector<HTMLElement>('[data-remove]') ?? dialog.querySelector<HTMLElement>('[data-close]'))?.focus();
}

function newLine(dialog: HTMLDialogElement, { id, name, kind, picture, toConfirm }: ListItem): HTMLElement {
  const template = dialog.querySelector<HTMLTemplateElement>('[data-line]')!;
  const line = document.importNode(template.content, true).firstElementChild as HTMLElement;
  const part = <T extends HTMLElement>(name: string) => line.querySelector<T>(`[data-${name}]`);
  line.dataset.id = id;
  part('name')!.textContent = name;
  part('kind')!.textContent = kind;
  part('remove')!.ariaLabel = `Remove ${name}`;
  if (picture) part<HTMLImageElement>('picture')!.src = picture;
  else part('picture')!.remove();
  if (!toConfirm) part('to-confirm')?.remove();
  return line;
}

function open(): void {
  // Closed first, so that the focus comes back to the bar's Menu button and not to a hidden one.
  document.querySelector<HTMLDialogElement>('#menu[open]')?.close();
  drawer()?.showModal();
}

/** Whether the pointer is over the shade around the drawer, which counts as the dialog itself. */
function onShade({ target, clientX, clientY }: MouseEvent): boolean {
  if (target !== drawer()) return false;
  const { left, right, top, bottom } = (target as HTMLElement).getBoundingClientRect();
  return clientX < left || clientX > right || clientY < top || clientY > bottom;
}

// Selecting text in the drawer and letting go outside it is not a click on the shade.
let pressedShade = false;
document.addEventListener('pointerdown', event => { pressedShade = onShade(event); });

document.addEventListener('click', event => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest<HTMLElement>('[data-open-list], [data-add], #inquiry-list :is([data-close], [data-remove], [data-send])');
  if (!button) {
    if (pressedShade && onShade(event)) drawer()?.close();
    return;
  }
  const { add: id } = button.dataset;
  if (button.matches('[data-open-list]')) open();
  // "Send this list" on the page it leads to only scrolls, and the drawer would stand over it.
  else if (button.matches('[data-close], [data-send]')) drawer()?.close();
  else if (id !== undefined) {
    if (known.has(id)) change(items.includes(id) ? remove(items, id) : add(items, id));
  } else {
    button.focus();   // Safari does not focus a pressed button, and the next line's needs to know where from.
    change(remove(items, button.closest<HTMLElement>('[data-id]')?.dataset.id ?? ''));
  }
});

// Another tab changed the list, or cleared everything the site had stored (then there is no key). A list
// this tab could not save exists only here, so it is kept.
addEventListener('storage', ({ key }) => {
  if ((key !== STORAGE_KEY && key !== null) || notSaving) return;
  items = load(store, known);
  render();
});

onPage(render);
