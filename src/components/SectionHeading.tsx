import { Fragment, useRef } from 'react';
import { motion, useReducedMotion, type Variants } from 'motion/react';
import { Sparkle, Underline } from './Doodles';
import { scrambleLetters } from './Scramble';

type Props = {
  eyebrow: string;
  title: string;
  /** Word in the title to highlight with the sketch underline. */
  highlight?: string;
  align?: 'left' | 'center';
  id?: string;
  /** Decode the title from random glyphs (hacker style) instead of dropping the letters in. */
  scramble?: boolean;
};

// letters drop in one after another with a small bounce, like a title card
const drop: Variants = {
  hidden: { y: '-115%', rotate: -10 },
  show: (i: number) => ({
    y: 0,
    rotate: 0,
    transition: { type: 'spring', stiffness: 520, damping: 16, mass: 0.8, delay: 0.08 + i * 0.045 },
  }),
};
const appear: Variants = {
  hidden: { opacity: 0 },
  show: (i: number) => ({ opacity: 1, transition: { duration: 0.15, delay: i * 0.012 } }),
};

// manga action lines, kept clear of the middle where the words are
const lines = [
  [6, 0, 30, 2.5],
  [18, 4, 22, 1.5],
  [30, 0, 34, 3],
  [44, 6, 20, 1.5],
  [58, 0, 28, 2.5],
  [72, 3, 24, 2],
  [86, 0, 32, 3],
  [94, 8, 16, 1.5],
] as const;
const colors = ['var(--lime)', 'var(--pink)', 'var(--sky)', 'var(--lav)'];

/** A quick burst of speed lines behind the heading as its letters land. */
function SpeedLines() {
  return (
    <motion.svg
      aria-hidden
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="pointer-events-none absolute -inset-x-[8%] -inset-y-[18%] z-0 h-[136%] w-[116%] overflow-visible"
      variants={{
        hidden: { opacity: 0, scaleX: 0.55 },
        show: { opacity: [0, 1, 0], scaleX: [0.55, 1, 1.12], transition: { duration: 1.1, delay: 0.15, times: [0, 0.3, 1], ease: 'easeOut' } },
      }}
    >
      {lines.map(([y, inset, len, w], i) => (
        <Fragment key={i}>
          <line x1={inset} x2={inset + len} y1={y} y2={y} stroke={colors[i % 4]} strokeWidth={w} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <line x1={100 - inset - len * 0.8} x2={100 - inset} y1={100 - y} y2={100 - y} stroke={colors[(i + 2) % 4]} strokeWidth={w} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </Fragment>
      ))}
    </motion.svg>
  );
}

export function SectionHeading({ eyebrow, title, highlight, align = 'center', id, scramble = false }: Props) {
  const reduce = useReducedMotion();
  const h2 = useRef<HTMLHeadingElement>(null);
  const words = title.split(' ');
  let n = 0; // letter count so far, for the stagger
  return (
    <div className={`relative mb-12 md:mb-16 ${align === 'center' ? 'text-center' : ''}`}>
      <motion.p
        className="eyebrow mb-3"
        initial={{ opacity: 0, y: 10, rotate: -3 }}
        whileInView={{ opacity: 1, y: 0, rotate: -3 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.5 }}
      >
        {eyebrow}
      </motion.p>
      <motion.h2
        ref={h2}
        id={id}
        aria-label={title}
        className={`display relative text-ink text-[clamp(min(2.1rem,8.4vw),6vw,4.25rem)] ${align === 'left' ? 'lg:text-[clamp(2.5rem,4.2vw,3.75rem)]' : ''}`}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-60px' }}
        onViewportEnter={() => {
          if (scramble && h2.current) scrambleLetters(h2.current, 1100);
        }}
      >
        {!reduce && <SpeedLines />}
        {words.map((word, i) => {
          const marked = word === highlight;
          return (
            <Fragment key={i}>
              <span aria-hidden className="relative z-10 inline-block whitespace-nowrap">
                {/* the mask hides each letter until it drops in; the padding keeps it from
                    trimming the tall display letters */}
                <span className={`-my-[0.12em] inline-block py-[0.12em] align-bottom ${scramble ? '' : 'overflow-hidden'}`}>
                  {[...word].map((ch) => {
                    const k = n++;
                    return (
                      <motion.span key={k} className={`relative z-10 inline-block origin-bottom ${scramble ? 'scr-ch' : ''}`} variants={scramble ? appear : drop} custom={k}>
                        {ch}
                      </motion.span>
                    );
                  })}
                </span>
                {marked && (
                  <motion.span
                    className="absolute -bottom-2 left-0 right-0 z-0 block h-4 text-lime"
                    style={{ originX: 0 }}
                    variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1, transition: { delay: 0.3 + n * 0.045, duration: 0.6 } } }}
                  >
                    <Underline className="h-full w-full" />
                  </motion.span>
                )}
              </span>
              {/* a real space between the words, so the heading still wraps */}
              {i < words.length - 1 && ' '}
            </Fragment>
          );
        })}
      </motion.h2>
      <Sparkle
        className={`absolute -top-2 hidden h-7 w-7 text-pink motion-safe:animate-wiggle sm:block ${align === 'center' ? 'left-[calc(50%+7.5rem)] md:left-[calc(50%+12rem)]' : 'left-48'}`}
      />
    </div>
  );
}
