import { useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';

const ROW = 1.1; // height of one digit, in em

/**
 * One slot-machine reel. It spins through a full lap of 0–9 before landing on `d`,
 * with a little bounce. Its width is the width of the digit it lands on, so the
 * number never jumps sideways while the reels turn.
 */
function Reel({ d, go, delay, onLand }: { d: number; go: boolean; delay: number; onLand?: () => void }) {
  return (
    <span className="relative inline-block overflow-hidden align-bottom" style={{ height: `${ROW}em` }}>
      <span className="invisible">{d}</span>
      <motion.span
        className="absolute left-1/2 top-0 flex -translate-x-1/2 flex-col items-center"
        initial={{ y: '0em' }}
        animate={go ? { y: `${-(10 + d) * ROW}em` } : { y: '0em' }}
        transition={{ type: 'spring', stiffness: 60, damping: 12, mass: 1, delay }}
        onAnimationComplete={() => go && onLand?.()}
      >
        {Array.from({ length: 20 }, (_, i) => (
          <span key={i} className="block" style={{ height: `${ROW}em`, lineHeight: `${ROW}em` }}>
            {i % 10}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

type Props = { value: number; prefix?: string; suffix?: string; onDone?: () => void };

/** Rolls the number in like a slot machine the first time it scrolls into view. */
export function Counter({ value, prefix = '', suffix = '', onDone }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const reduce = useReducedMotion();
  const [landed, setLanded] = useState(false);
  const text = value.toLocaleString('en-IN');
  const chars = [...text];
  const first = chars.findIndex((c) => /\d/.test(c)); // the leftmost reel stops last

  if (reduce) return <span>{`${prefix}${text}${suffix}`}</span>;

  return (
    <span ref={ref}>
      {/* screen readers and copy-paste get the final number; the spinning reels are neither read nor copied */}
      <span className="sr-only">{`${prefix}${text}${suffix}`}</span>
      <motion.span
        aria-hidden
        className="inline-flex select-none items-baseline"
        animate={landed ? { scale: [1, 1.22, 1], rotate: [0, -4, 0] } : {}}
        transition={{ duration: 0.45, ease: 'easeOut' }}
      >
        {prefix && <span className="whitespace-pre">{prefix}</span>}
        {chars.map((c, i) =>
          /\d/.test(c) ? (
            <Reel
              key={i}
              d={Number(c)}
              go={inView}
              // the reels stop one after another, right to left
              delay={0.15 + (chars.length - 1 - i) * 0.18}
              onLand={
                i === first
                  ? () => {
                      setLanded(true);
                      onDone?.();
                    }
                  : undefined
              }
            />
          ) : (
            <span key={i}>{c}</span>
          ),
        )}
        {suffix && <span>{suffix}</span>}
      </motion.span>
    </span>
  );
}
