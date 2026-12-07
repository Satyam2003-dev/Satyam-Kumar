import { Fragment } from 'react';
import { motion } from 'motion/react';
import { Sparkle, Underline } from './Doodles';

type Props = {
  eyebrow: string;
  title: string;
  /** Word in the title to highlight with the sketch underline. */
  highlight?: string;
  align?: 'left' | 'center';
  id?: string;
};

const rise = {
  hidden: { y: '115%', rotate: 5 },
  show: (i: number) => ({ y: 0, rotate: 0, transition: { duration: 0.7, delay: 0.05 + i * 0.07, ease: [0.2, 0.8, 0.2, 1] as const } }),
};

export function SectionHeading({ eyebrow, title, highlight, align = 'center', id }: Props) {
  const words = title.split(' ');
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
      {/* each word rises out of its own mask, one after another */}
      <motion.h2
        id={id}
        aria-label={title}
        className={`display text-ink text-[clamp(min(2.1rem,8.4vw),6vw,4.25rem)] ${align === 'left' ? 'lg:text-[clamp(2.5rem,4.2vw,3.75rem)]' : ''}`}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-60px' }}
      >
        {words.map((word, i) => {
          const marked = word === highlight;
          return (
            <Fragment key={i}>
              <span aria-hidden className="relative inline-block whitespace-nowrap">
              {/* the padding keeps the mask from trimming the tall display letters */}
              <span className="-my-[0.12em] inline-block overflow-hidden py-[0.12em] align-bottom">
                <motion.span className="relative z-10 inline-block origin-bottom-left" variants={rise} custom={i}>
                  {word}
                </motion.span>
              </span>
              {marked && (
                <motion.span
                  className="absolute -bottom-2 left-0 right-0 z-0 block h-4 text-lime"
                  style={{ originX: 0 }}
                  variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1, transition: { delay: 0.3 + i * 0.07, duration: 0.6 } } }}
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
