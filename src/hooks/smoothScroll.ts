import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

// Momentum smooth scrolling. Skipped entirely for visitors who prefer reduced
// motion, so they keep the browser's native scrolling.
let lenis: Lenis | null = null;

export function startSmoothScroll() {
  if (lenis || matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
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
  let raf = 0;
  const loop = (t: number) => {
    lenis?.raf(t);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return () => {
    cancelAnimationFrame(raf);
    lenis?.destroy();
    lenis = null;
    document.documentElement.style.scrollBehavior = '';
  };
}

/** Scroll to a section id, smoothly when Lenis runs, natively otherwise. */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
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
