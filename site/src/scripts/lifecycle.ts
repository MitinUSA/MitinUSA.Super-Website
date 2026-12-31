// Pages change without a full load, so a script must start again on every page and clean up before
// the next one. Every page script goes through this.

/** Runs `start` now and on every later page. What it returns runs just before the page is replaced. */
export function onPage(start: () => void | (() => void)): void {
  let running = false;
  let stop: void | (() => void);

  const begin = () => {
    // The first "page-load" comes after the script has already started on that same page.
    if (running) return;
    running = true;
    stop = start();
  };
  document.addEventListener('astro:page-load', begin);
  document.addEventListener('astro:before-swap', () => {
    running = false;
    stop?.();
    stop = undefined;
  });
  begin();
}
