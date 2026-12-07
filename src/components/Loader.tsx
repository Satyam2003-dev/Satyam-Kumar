import { useEffect, useLayoutEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Logo } from './Logo';
import { finishIntro, retireBootCurtain, skipIntro } from '../hooks/intro';

const wipe = { duration: 0.65, ease: [0.76, 0, 0.24, 1] } as const;

/**
 * Short branded intro. It never waits longer than ~1s, so the page stays fast.
 * When it lifts (three stacked curtains, one after another) it releases the hero
 * entrance through hooks/intro.ts, so the two read as one movement.
 */
export function Loader() {
  const reduce = useReducedMotion();
  // skip the intro for reduced motion, and for tabs opened in the background
  // (they get no animation frames, so the curtain would wait until viewed)
  // …and when the visitor is already looking at the still hero (see hooks/intro.ts)
  const [show, setShow] = useState(!reduce && !skipIntro && document.visibilityState === 'visible');

  // this curtain looks like the one in the HTML, so the swap cannot be seen
  useLayoutEffect(() => retireBootCurtain(show), []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!show) {
      finishIntro();
      return;
    }
    const done = () => setTimeout(() => setShow(false), 350);
    const max = setTimeout(() => setShow(false), 1000);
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
        <motion.div key="curtain" className="fixed inset-0 z-[200]" aria-hidden exit={{ opacity: 1 }} transition={{ duration: 0.95 }}>
          {/* two colour sheets trail the main curtain */}
          <motion.div className="absolute inset-0 bg-lime" exit={{ y: '-100%' }} transition={{ ...wipe, delay: 0.2 }} />
          <motion.div className="absolute inset-0 bg-purple" exit={{ y: '-100%' }} transition={{ ...wipe, delay: 0.1 }} />
          <motion.div className="absolute inset-0 grid place-items-center bg-blue text-ink" exit={{ y: '-100%' }} transition={wipe}>
            {/* no pop-in: the logo is already on screen, in the HTML curtain */}
            <motion.div className="relative" exit={{ y: 80, opacity: 0 }} transition={{ duration: 0.4 }}>
              <Logo size="lg" />
              <div className="absolute left-1/2 top-full mt-5 h-2.5 w-40 -translate-x-1/2 overflow-hidden rounded-full border-2 border-border bg-surface">
                <motion.div className="h-full bg-purple" initial={{ x: '-100%' }} animate={{ x: '0%' }} transition={{ duration: 0.8, ease: 'easeInOut' }} />
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
