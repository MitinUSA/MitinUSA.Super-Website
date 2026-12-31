// Pages change without a full load, so a script must start again on every page and clean up before
// the next one. Every page script goes through this.
//
// The order in which the scripts of a page start is not fixed. A script that comes with a page change starts
// as soon as it is there, but one that was there before waits for the page's "page-load", which comes last.
// So a start function must not keep another script's per-page state as it happens to find it: the other may
// not have started yet. It asks for it through a function that starts what is missing, as stageOf does in
// can-stage.ts.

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
