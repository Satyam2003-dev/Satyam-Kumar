import { useEffect, useRef } from 'react';

/**
 * Pointer-tracking 3D tilt. Writes --px / --py (-1…1, pointer position inside the box)
 * on the element; the `.tilt`, `.tilt-pop` and `.tilt-glare` classes in index.css turn
 * them into a rotation, a depth shift and a moving highlight. Mouse only, off for reduced motion.
 */
export function useTilt<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    let x = 0;
    let y = 0;
    const apply = () => {
      frame = 0;
      el.style.setProperty('--px', x.toFixed(3));
      el.style.setProperty('--py', y.toFixed(3));
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      // offsetWidth/Height ignore the tilt itself, so the box does not chase its own rotation
      const r = el.getBoundingClientRect();
      x = Math.max(-1, Math.min(1, ((e.clientX - (r.left + r.width / 2)) / el.offsetWidth) * 2));
      y = Math.max(-1, Math.min(1, ((e.clientY - (r.top + r.height / 2)) / el.offsetHeight) * 2));
      el.classList.add('is-active');
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      x = y = 0;
      el.classList.remove('is-active');
      if (!frame) frame = requestAnimationFrame(apply);
    };
    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(frame);
    };
  }, []);
  return ref;
}
