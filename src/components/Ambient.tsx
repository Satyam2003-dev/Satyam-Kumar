import { useEffect, useRef } from 'react';
import { currentSeason, type Season } from './AnimeSky';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Anime-style star burst wherever the visitor clicks or taps. */
export function ClickSparks() {
  useEffect(() => {
    if (calm()) return;
    const layer = document.createElement('div');
    layer.className = 'spark-layer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
    const colors = ['#B6FF1F', '#FF94C2', '#A07CFF', '#1FB2FF', '#FFD23F'];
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

type Kind = 'sakura' | 'blossom' | 'maple' | 'flower' | 'ginkgo' | 'leaf' | 'snow';

/** Small original leaf and petal shapes (24×24 viewBox). */
function LeafShape({ kind, color, accent, gid }: { kind: Kind; color: string; accent: string; gid: string }) {
  switch (kind) {
    case 'snow':
      return (
        <g stroke={accent} strokeWidth="2.2" strokeLinecap="round" fill="none">
          <path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7" stroke={color} strokeWidth="2.6" />
          <path d="M12 5.5 9.8 3.4M12 5.5l2.2-2.1M12 18.5l-2.2 2.1M12 18.5l2.2 2.1" stroke={color} />
        </g>
      );
    case 'sakura':
      return (
        <>
          <defs>
            <radialGradient id={gid} cx="50%" cy="85%" r="80%">
              <stop offset="0" stopColor="#FFF7FA" />
              <stop offset=".55" stopColor={color} />
              <stop offset="1" stopColor={accent} />
            </radialGradient>
          </defs>
          <path
            d="M12 22.5 C6 16.5 4 9.5 7.6 4 C9.2 2.2 10.9 2.8 12 5 C13.1 2.8 14.8 2.2 16.4 4 C20 9.5 18 16.5 12 22.5 Z"
            fill={`url(#${gid})`}
            stroke={accent}
            strokeWidth="0.6"
            strokeLinejoin="round"
          />
          <path d="M12 21 C11.6 15 11.8 9.5 12 6.5" stroke="#fff" strokeWidth="0.7" fill="none" strokeLinecap="round" opacity=".8" />
        </>
      );
    case 'blossom':
      return (
        <>
          <defs>
            <radialGradient id={gid} cx="50%" cy="50%" r="55%">
              <stop offset="0" stopColor="#FFF7FA" />
              <stop offset=".6" stopColor={color} />
              <stop offset="1" stopColor={accent} />
            </radialGradient>
          </defs>
          {[0, 72, 144, 216, 288].map((r) => (
            <path
              key={r}
              d="M12 22.5 C6 16.5 4 9.5 7.6 4 C9.2 2.2 10.9 2.8 12 5 C13.1 2.8 14.8 2.2 16.4 4 C20 9.5 18 16.5 12 22.5 Z"
              fill={`url(#${gid})`}
              stroke={accent}
              strokeWidth="0.5"
              transform={`rotate(${r} 12 12) translate(6 0) scale(.5)`}
            />
          ))}
          <circle cx="12" cy="12" r="2.4" fill="#F9D86B" stroke="#E6A93C" strokeWidth=".5" />
          {[0, 60, 120, 180, 240, 300].map((r) => (
            <circle key={r} cx="12" cy="8.6" r=".55" fill="#C2185B" transform={`rotate(${r} 12 12)`} />
          ))}
        </>
      );
    case 'maple':
      return (
        <>
          <path
            d="M12 1 L13.6 6 L17.2 4 L16.3 8.4 L21.5 7.2 L18.8 11.2 L22.5 13.2 L17.2 14.2 L18.2 18.4 L13.2 16.4 L12.6 21 L11.4 21 L10.8 16.4 L5.8 18.4 L6.8 14.2 L1.5 13.2 L5.2 11.2 L2.5 7.2 L7.7 8.4 L6.8 4 L10.4 6 Z"
            fill={color}
          />
          <path d="M12 21 L12 23.5 M12 16 L12 7 M12 13 L7 9.5 M12 13 L17 9.5" stroke={accent} strokeWidth="0.8" fill="none" strokeLinecap="round" />
        </>
      );
    case 'flower':
      return (
        <>
          {[0, 72, 144, 216, 288].map((r) => (
            <ellipse key={r} cx="12" cy="6.5" rx="3.6" ry="5.2" fill={color} transform={`rotate(${r} 12 12)`} />
          ))}
          <circle cx="12" cy="12" r="3" fill={accent} />
        </>
      );
    case 'ginkgo':
      return (
        <>
          <path d="M12 14 C6 14 2 9.5 2.5 4 C6.5 6 9 4.6 12 2.4 C15 4.6 17.5 6 21.5 4 C22 9.5 18 14 12 14 Z" fill={color} />
          <path d="M12 3 L12 23" stroke={accent} strokeWidth="1" strokeLinecap="round" />
        </>
      );
    default:
      return (
        <>
          <path d="M3.5 20.5 C3.5 10 10 3.5 20.5 3.5 C20.5 14 14 20.5 3.5 20.5 Z" fill={color} />
          <path d="M3.5 20.5 L16 8 M9 15 L9 11 M12.5 11.5 L16 11.5" stroke={accent} strokeWidth="0.9" fill="none" strokeLinecap="round" />
        </>
      );
  }
}

const palette: Record<Kind, [string, string][]> = {
  sakura: [
    ['#F9B8CB', '#E9779B'],
    ['#FBCFDC', '#EE8FAE'],
    ['#F7A9C0', '#DF6A90'],
  ],
  blossom: [
    ['#FBC4D4', '#EC86A7'],
    ['#FDD9E4', '#F29AB7'],
  ],
  maple: [
    ['#FF6B57', '#B9442F'],
    ['#E4553F', '#8E2E1E'],
    ['#F2A65A', '#B8651F'],
  ],
  flower: [
    ['#A07CFF', '#FFD23F'],
    ['#D9CCF7', '#F2C14E'],
  ],
  ginkgo: [['#F2C14E', '#C79A2B']],
  snow: [['#FFFFFF', '#A07CFF']],
  leaf: [
    ['#8FCB8B', '#4E8E4A'],
    ['#B6FF1F', '#7FA51E'],
  ],
};
const mixes: Record<Season, Kind[]> = {
  winter: [
    'snow',
    'snow',
    'sakura',
    'snow',
    'snow',
    'blossom',
    'snow',
    'snow',
    'sakura',
    'snow',
    'snow',
    'snow',
    'blossom',
    'snow',
    'snow',
    'sakura',
    'snow',
    'snow',
    'snow',
    'snow',
  ],
  spring: [
    'sakura',
    'blossom',
    'sakura',
    'sakura',
    'flower',
    'sakura',
    'blossom',
    'sakura',
    'leaf',
    'sakura',
    'sakura',
    'blossom',
    'sakura',
    'flower',
    'sakura',
    'sakura',
    'blossom',
    'sakura',
    'sakura',
    'sakura',
  ],
  summer: ['flower', 'leaf', 'sakura', 'flower', 'leaf', 'blossom', 'leaf', 'flower', 'sakura', 'leaf', 'flower', 'leaf', 'sakura', 'flower', 'leaf', 'blossom', 'leaf', 'flower'],
  monsoon: ['leaf', 'leaf', 'sakura', 'leaf', 'flower', 'leaf', 'leaf', 'blossom', 'leaf', 'leaf', 'sakura', 'leaf', 'leaf', 'flower', 'leaf', 'leaf'],
  autumn: [
    'maple',
    'ginkgo',
    'maple',
    'maple',
    'leaf',
    'maple',
    'ginkgo',
    'maple',
    'sakura',
    'maple',
    'maple',
    'ginkgo',
    'maple',
    'maple',
    'leaf',
    'maple',
    'ginkgo',
    'maple',
    'maple',
    'maple',
  ],
};

/** Anime-style pink sakura (petals and whole blossoms) with a few maple and other leaves, drifting down the page. Pure CSS, no re-renders. */
export function AmbientPetals() {
  const order = mixes[currentSeason()];
  const items = order.map((kind, i) => {
    const [color, accent] = palette[kind][i % palette[kind].length];
    return {
      kind,
      color,
      accent,
      left: `${(i * 4.6 + (i % 4) * 3) % 98}%`,
      // half the earlier size, falling at half the earlier speed
      delay: `${-i * 2.6}s`,
      duration: `${(13 + (i % 7) * 2.5) * (kind === 'sakura' || kind === 'blossom' ? 4 : 2)}s`,
      size:
        kind === 'sakura' || kind === 'blossom'
          ? Math.max(5, Math.round((kind === 'blossom' ? 20 + (i % 3) * 4 : 13 + (i % 4) * 3) / 4))
          : Math.max(7, Math.round((kind === 'snow' ? 12 + (i % 4) * 4 : kind === 'maple' ? 20 + (i % 3) * 4 : 15 + (i % 3) * 3) / 2)),
    };
  });
  return (
    <div aria-hidden className="ambient-petals pointer-events-none fixed inset-0 z-[35] overflow-hidden">
      <div className="wind-gust">
        {items.map((p, i) => (
          <svg
            key={i}
            viewBox="0 0 24 24"
            className="ambient-petal"
            data-repel
            style={{
              left: p.left,
              animationDelay: p.delay,
              animationDuration: p.duration,
              width: p.size,
              height: p.size,
            }}
          >
            <LeafShape kind={p.kind} color={p.color} accent={p.accent} gid={`petal-g${i}`} />
          </svg>
        ))}
      </div>
    </div>
  );
}

/**
 * Repel: decorative elements marked with `data-repel` drift away from the mouse
 * when it comes close, then ease back. Uses the CSS `translate` property so it
 * composes with each element's own animations. Mouse only; off for reduced motion.
 */
const heroPetals = Array.from({ length: 16 }, (_, i) => ({
  left: `${38 + ((i * 37) % 60)}%`,
  size: 6 + (i % 3) * 2,
  dur: `${(9 + (i % 5) * 2.2) * 2}s`,
  delay: `${-i * 2.4}s`,
  sway: `${(i % 2 ? 1 : -1) * (24 + (i % 4) * 12)}px`,
  tone: i % 3,
  // slow breeze from the right carries each petal this far sideways
  wind: `${-(150 + (i % 5) * 45)}px`,
}));

/** Pink sakura petals that drift from the branch down to the very bottom of the hero. */
export function HeroPetals({ spread = 'right', count = 16 }: { spread?: 'right' | 'full'; count?: number }) {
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
    let px = -9999;
    let py = -9999;
    let frame = 0;

    const update = () => {
      frame = 0;
      const els = document.querySelectorAll<HTMLElement | SVGElement>('[data-repel]');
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
    };
  }, [radius, strength]);
  return null;
}
