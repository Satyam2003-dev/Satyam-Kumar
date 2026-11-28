import { motion, useReducedMotion } from 'motion/react';
import { useMemo } from 'react';

const colors = ['#C7F04A', '#F2C0CE', '#B8A7E8', '#75B9D7', '#F18B7B', '#FFE7A8'];

/** A one-shot confetti burst. Remount it (change `key`) to fire again. */
export function Burst({ count = 14, radius = 90 }: { count?: number; radius?: number }) {
  const reduce = useReducedMotion();
  const bits = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
        const r = radius * (0.6 + Math.random() * 0.5);
        return { x: Math.cos(a) * r, y: Math.sin(a) * r, c: colors[i % colors.length], rot: Math.random() * 360, round: i % 3 === 0 };
      }),
    [count, radius]
  );
  if (reduce) return null;
  return (
    <span aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 z-20">
      {bits.map((b, i) => (
        <motion.span
          key={i}
          className={`absolute block border-2 border-[#25354D] ${b.round ? 'h-2.5 w-2.5 rounded-full' : 'h-2 w-3.5 rounded-sm'}`}
          style={{ background: b.c }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 0.4, rotate: 0 }}
          animate={{ x: b.x, y: b.y + 30, opacity: 0, scale: 1, rotate: b.rot }}
          transition={{ duration: 1.1, ease: [0.1, 0.8, 0.3, 1] }}
        />
      ))}
    </span>
  );
}
