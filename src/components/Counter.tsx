import { useEffect, useRef, useState } from 'react';
import { animate, useInView, useReducedMotion } from 'motion/react';

/** Counts up from zero the first time it scrolls into view. */
export function Counter({ value, prefix = '', suffix = '' }: { value: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? value : 0);

  useEffect(() => {
    if (!inView || reduce) {
      if (reduce) setN(value);
      return;
    }
    const c = animate(0, value, { duration: value > 100 ? 1.8 : 1.1, ease: [0.2, 0.8, 0.2, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, reduce, value]);

  return (
    <span ref={ref}>
      {/* screen readers get the final number, not the count-up */}
      <span className="sr-only">{`${prefix}${value.toLocaleString('en-IN')}${suffix}`}</span>
      <span aria-hidden>
        {prefix}
        {n.toLocaleString('en-IN')}
        {suffix}
      </span>
    </span>
  );
}
