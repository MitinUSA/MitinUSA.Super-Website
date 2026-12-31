// What starts below the screen rises into place, once, as it comes into view. The script itself hides
// it first, so without scripts, or if this one fails, everything is simply there. See home.css.
import { onPage } from './lifecycle.ts';

onPage(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const waiting = [...document.querySelectorAll<HTMLElement>('[data-rise]')]
    .filter(el => el.getBoundingClientRect().top >= innerHeight);
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.removeAttribute('data-waiting');
      observer.unobserve(target);
    }
  }, { rootMargin: '0px 0px -8%' });
  for (const el of waiting) {
    el.dataset.waiting = '';
    observer.observe(el);
  }
  return () => observer.disconnect();
});
