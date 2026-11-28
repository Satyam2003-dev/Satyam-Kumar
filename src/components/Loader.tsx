import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Logo } from './Logo';

/** Short branded intro. It never waits longer than ~1s, so the page stays fast. */
export function Loader() {
  const reduce = useReducedMotion();
  // skip the intro for reduced motion, and for tabs opened in the background
  // (they get no animation frames, so the curtain would wait until viewed)
  const [show, setShow] = useState(!reduce && document.visibilityState === 'visible');

  useEffect(() => {
    if (!show) return;
    const done = () => setTimeout(() => setShow(false), 450);
    const max = setTimeout(() => setShow(false), 1100);
    if (document.readyState === 'complete') done();
    else window.addEventListener('load', done, { once: true });
    return () => {
      clearTimeout(max);
      window.removeEventListener('load', done);
    };
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-[200] grid place-items-center bg-blue text-ink"
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.6, ease: [0.7, 0, 0.2, 1] }}
          aria-hidden
        >
          <motion.div initial={{ scale: 0.6, rotate: -8, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 16 }}>
            <Logo size="lg" />
            <div className="mx-auto mt-5 h-2.5 w-40 overflow-hidden rounded-full border-2 border-border bg-surface">
              <motion.div className="h-full bg-purple" initial={{ x: '-100%' }} animate={{ x: '0%' }} transition={{ duration: 0.9, ease: 'easeInOut' }} />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
