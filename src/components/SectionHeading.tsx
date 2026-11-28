import { motion } from 'motion/react';
import { Sparkle, Underline } from './Doodles';

type Props = {
  eyebrow: string;
  title: string;
  /** Word(s) in the title to highlight with the sketch underline. */
  highlight?: string;
  align?: 'left' | 'center';
  id?: string;
};

export function SectionHeading({ eyebrow, title, highlight, align = 'center', id }: Props) {
  const parts = highlight && title.includes(highlight) ? title.split(highlight) : [title];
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
        id={id}
        className={`display text-ink text-[clamp(min(2.1rem,8.4vw),6vw,4.25rem)] ${align === 'left' ? 'lg:text-[clamp(2.5rem,4.2vw,3.75rem)]' : ''}`}
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
      >
        {parts[0]}
        {parts.length > 1 && (
          <span className="relative inline-block whitespace-nowrap">
            <span className="relative z-10">{highlight}</span>
            <motion.span
              className="absolute -bottom-2 left-0 right-0 z-0 block h-4 text-lime"
              style={{ originX: 0 }}
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.35, duration: 0.6 }}
            >
              <Underline className="h-full w-full" />
            </motion.span>
          </span>
        )}
        {parts[1]}
      </motion.h2>
      <Sparkle
        className={`absolute -top-2 hidden h-7 w-7 text-pink motion-safe:animate-wiggle sm:block ${align === 'center' ? 'left-[calc(50%+7.5rem)] md:left-[calc(50%+12rem)]' : 'left-48'}`}
      />
    </div>
  );
}
