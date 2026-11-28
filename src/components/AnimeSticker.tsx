import { motion } from 'motion/react';
import { Lottie } from './Lottie';

type Props = {
  /** Animation file in /public/lottie (without .json) */
  name: string;
  /** Short Gen Z caption shown on a tag under the sticker */
  caption?: string;
  className?: string;
  /** Tailwind size classes for the animation box */
  size?: string;
  /** Show the animation on a white circle (for art drawn for light backgrounds) */
  card?: boolean;
  tilt?: number;
  /** Accessible description; omit for purely decorative stickers */
  label?: string;
  delay?: number;
};

/**
 * A die-cut style animated sticker: Lottie art, optional caption tag,
 * pops in when scrolled into view, zooms slightly on hover.
 */
export function AnimeSticker({ name, caption, className = '', size = 'h-24 w-24', card = false, tilt = -4, label, delay = 0 }: Props) {
  return (
    <motion.div
      className={`pointer-events-auto select-none ${className}`}
      initial={{ scale: 0, rotate: tilt - 20, opacity: 0 }}
      whileInView={{ scale: 1, rotate: tilt, opacity: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ type: 'spring', stiffness: 260, damping: 15, delay }}
      whileHover={{ scale: 1.08 }}
    >
      <div className="flex flex-col items-center motion-safe:animate-float-slow" style={{ animationDelay: `${-delay * 3}s` }}>
        <div
          className={`${size} ${card ? 'lottie-card overflow-hidden rounded-full border-[2.5px] border-border p-1 shadow-[3px_3px_0_var(--shadow)]' : 'drop-shadow-[0_6px_0_rgba(37,53,77,0.12)]'}`}
        >
          <Lottie name={name} className="h-full w-full" label={label} />
        </div>
        {caption && (
          <span className="-mt-1 max-w-[11rem] rounded-full border-2 border-border bg-surface px-3 py-1 text-center font-hand text-[1.05rem] font-bold leading-tight text-ink shadow-[2px_2px_0_var(--shadow)]">
            {caption}
          </span>
        )}
      </div>
    </motion.div>
  );
}
