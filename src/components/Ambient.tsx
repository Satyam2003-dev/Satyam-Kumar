import { useEffect, useRef } from 'react';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Anime-style star burst wherever the visitor clicks or taps. */
export function ClickSparks() {
  useEffect(() => {
    if (calm()) return;
    const layer = document.createElement('div');
    layer.className = 'spark-layer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
    const colors = ['#A6FF00', '#FF6FB1', '#8C5CFF', '#00A6FF', '#FFC800'];
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.random() * 0.4;
        const d = 26 + Math.random() * 22;
        const s = document.createElement('span');
        s.className = 'spark';
        s.textContent = i % 2 ? '✦' : '•';
        s.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;color:${colors[i % colors.length]};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px`;
        s.addEventListener('animationend', () => s.remove());
        layer.appendChild(s);
      }
    };
    window.addEventListener('pointerdown', onDown, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onDown);
      layer.remove();
    };
  }, []);
  return null;
}

/**
 * Repel: decorative elements marked with `data-repel` drift away from the mouse
 * when it comes close, then ease back. Uses the CSS `translate` property so it
 * composes with each element's own animations. Mouse only; off for reduced motion.
 */
const heroPetals = Array.from({ length: 16 }, (_, i) => ({
  left: `${38 + ((i * 37) % 60)}%`,
  size: 4 + (i % 3),
  dur: `${(9 + (i % 5) * 2.2) * 2}s`,
  delay: `${-i * 2.4}s`,
  sway: `${(i % 2 ? 1 : -1) * (24 + (i % 4) * 12)}px`,
  tone: i % 3,
  // slow breeze from the right carries each petal this far sideways
  wind: `${-(150 + (i % 5) * 45)}px`,
}));

/** Pink sakura petals that drift from the branch down to the very bottom of the hero. */
export function HeroPetals({ spread = 'right', count = 10 }: { spread?: 'right' | 'full'; count?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => el.style.setProperty('--fall', `${el.clientHeight + 40}px`));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const fills = [
    ['#F9B8CB', '#E9779B'],
    ['#FBCFDC', '#EE8FAE'],
    ['#F7A9C0', '#DF6A90'],
  ];
  return (
    <div ref={ref} aria-hidden className="hero-petals pointer-events-none absolute inset-0 z-[1] overflow-hidden">
      <div className="wind-gust">
        {heroPetals.slice(0, count).map((p, i) => (
          <svg
            key={i}
            viewBox="0 0 24 24"
            className="hero-petal"
            data-repel
            style={{
              left: spread === 'full' ? `${((i * 23 + 3) % 97) + 6}%` : p.left,
              width: p.size,
              height: p.size,
              animationDuration: p.dur,
              animationDelay: p.delay,
              ['--sway' as string]: p.sway,
              ['--wind' as string]: p.wind,
            }}
          >
            <path
              d="M12 22.5 C6 16.5 4 9.5 7.6 4 C9.2 2.2 10.9 2.8 12 5 C13.1 2.8 14.8 2.2 16.4 4 C20 9.5 18 16.5 12 22.5 Z"
              fill={fills[p.tone][0]}
              stroke={fills[p.tone][1]}
              strokeWidth="0.8"
            />
          </svg>
        ))}
      </div>
    </div>
  );
}

export function Repel({ radius = 130, strength = 46 }: { radius?: number; strength?: number }) {
  useEffect(() => {
    if (calm() || !matchMedia('(pointer: fine)').matches) return;
    const offsets = new WeakMap<Element, [number, number]>();
    // only the elements on screen are measured on each pointer frame: an observer keeps that set,
    // and a slow re-scan picks up elements the page adds later (sections load as you scroll)
    const onScreen = new Set<HTMLElement | SVGElement>();
    const watched = new WeakSet<Element>();
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          const el = e.target as HTMLElement | SVGElement;
          if (e.isIntersecting) onScreen.add(el);
          else {
            onScreen.delete(el);
            if (el.style.translate) el.style.translate = ''; // leaving the screen: back in place
            offsets.delete(el);
          }
        }),
      { rootMargin: '60px' },
    );
    const scan = () =>
      document.querySelectorAll<HTMLElement | SVGElement>('[data-repel]').forEach((el) => {
        if (!watched.has(el)) {
          watched.add(el);
          io.observe(el);
        }
      });
    scan();
    const rescan = setInterval(scan, 2000);
    let px = -9999;
    let py = -9999;
    let frame = 0;

    const update = () => {
      frame = 0;
      const els = onScreen;
      const reads: [HTMLElement | SVGElement, number, number][] = [];
      // read phase: layout positions without our own offset
      for (const el of els) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -50 || r.top > innerHeight + 50 || !r.width) continue;
        const [ox, oy] = offsets.get(el) ?? [0, 0];
        const cx = r.left + r.width / 2 - ox;
        const cy = r.top + r.height / 2 - oy;
        const dx = cx - px;
        const dy = cy - py;
        const d = Math.hypot(dx, dy);
        if (d < radius && d > 0.1) {
          // data-repel="0.5" pushes half as far
          const push = ((radius - d) / radius) * strength * (Number(el.dataset.repel) || 1);
          reads.push([el, (dx / d) * push, (dy / d) * push]);
        } else if (ox || oy) reads.push([el, 0, 0]);
      }
      // write phase
      for (const [el, x, y] of reads) {
        offsets.set(el, [x, y]);
        el.style.translate = x || y ? `${x.toFixed(1)}px ${y.toFixed(1)}px` : '';
      }
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      px = e.clientX;
      py = e.clientY;
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onLeave = () => {
      px = py = -9999;
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(frame);
      clearInterval(rescan);
      io.disconnect();
    };
  }, [radius, strength]);
  return null;
}
