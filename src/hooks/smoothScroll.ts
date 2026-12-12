import type Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { petalGust } from '../components/petalGust';

// Momentum smooth scrolling. Skipped entirely for visitors who prefer reduced
// motion, so they keep the browser's native scrolling. The library is fetched once
// the page is idle: scrolling works natively until then, and the first paint
// does not pay for it.
let lenis: Lenis | null = null;

export function startSmoothScroll() {
  if (lenis || matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  let cancelled = false;
  let raf = 0;
  const boot = () =>
    void import('lenis').then(({ default: Lenis }) => {
      if (cancelled || lenis) return;
      lenis = new Lenis({
        duration: 1.1,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        wheelMultiplier: 1,
        touchMultiplier: 1.4,
        // let elements that scroll on their own (terminal, galleries, modals) keep their wheel
        prevent: (node) => node.closest?.('[data-lenis-prevent]') !== null,
      });
      // native smooth scrolling would fight Lenis
      document.documentElement.style.scrollBehavior = 'auto';
      const loop = (t: number) => {
        lenis?.raf(t);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    });
  const idle = typeof requestIdleCallback === 'function';
  const id = idle ? requestIdleCallback(boot, { timeout: 2000 }) : setTimeout(boot, 800);
  return () => {
    cancelled = true;
    if (idle) cancelIdleCallback(id as number);
    else clearTimeout(id);
    cancelAnimationFrame(raf);
    lenis?.destroy();
    lenis = null;
    document.documentElement.style.scrollBehavior = '';
  };
}

/**
 * Scroll to a section id, smoothly when Lenis runs, natively otherwise.
 * A gust of sakura petals sweeps across the screen on the way, unless `gust` is false.
 */
export function scrollToId(id: string, { gust = true }: { gust?: boolean } = {}) {
  const el = document.getElementById(id);
  if (!el) return;
  if (gust) petalGust();
  // clear the fixed nav, which grows with the root font size on large screens
  const nav = 5 * parseFloat(getComputedStyle(document.documentElement).fontSize);
  if (lenis) lenis.scrollTo(el, { offset: id === 'home' ? 0 : -nav, duration: 1.2 });
  else el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  history.replaceState(null, '', `#${id}`);
}

/** Freeze page scrolling (modals, the mobile menu). */
export function lockScroll(locked: boolean) {
  if (lenis) {
    if (locked) lenis.stop();
    else lenis.start();
  }
  document.documentElement.style.overflow = locked ? 'hidden' : '';
}
