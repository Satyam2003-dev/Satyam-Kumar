import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { HeroPetals } from './Ambient';
import { ScrambleLetters, scrambleLetters } from './Scramble';

/** Full-width anime landscape with slow parallax and a big line of type over it. */
export function SceneBanner({ image, title, kicker, fadeTo = 'var(--band-bg)' }: { image: string; title: string; kicker: string; fadeTo?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-12%', '12%']);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], reduce ? [1, 1, 1] : [1.15, 1.08, 1.15]);

  return (
    <div ref={ref} data-anim-zone className="relative h-[clamp(20rem,55vw,35rem)] overflow-hidden" role="img" aria-label="Anime-style night scene: a young man on a hill watches a shooting star over a glowing city and mountains">
      <motion.img src={image} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ y, scale }} />
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background: `linear-gradient(180deg, color-mix(in srgb, ${fadeTo} 80%, transparent) 0%, transparent 28%, transparent 62%, ${fadeTo} 100%)`,
        }}
      />
      <HeroPetals spread="full" count={16} />
      {/* readability filter: a soft blurred, darkened glow behind the words only */}
      <div
        aria-hidden
        className="absolute inset-0 backdrop-blur-[3px] backdrop-saturate-[1.15]"
        style={{
          background: 'radial-gradient(ellipse 58% 40% at 50% 30%, rgba(22, 20, 44, 0.58), rgba(22, 20, 44, 0.25) 55%, transparent 78%)',
          maskImage: 'radial-gradient(ellipse 60% 44% at 50% 30%, #000 45%, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(ellipse 60% 44% at 50% 30%, #000 45%, transparent 80%)',
        }}
      />
      <div className="container-x relative flex h-full flex-col items-center justify-start pt-[clamp(1.5rem,5vw,3.5rem)] text-center">
        <motion.p
          className="font-hand rounded-full bg-[#1c1a33]/55 px-5 py-0.5 text-[clamp(1.5rem,3.3vw,2.3rem)] font-bold text-[#FFE7A8] backdrop-blur-sm [text-shadow:0_2px_8px_rgba(0,0,0,.5)]"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          {kicker}
        </motion.p>
        <motion.p
          className="display mt-3 flex flex-wrap justify-center gap-x-[0.3em] text-[clamp(2rem,6.5vw,5rem)] leading-[1.05] [-webkit-text-stroke:2px_#25354D] [paint-order:stroke_fill] [text-shadow:4px_4px_0_#25354D,0_0_28px_rgba(0,0,0,.35)]"
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ type: 'spring', stiffness: 160, damping: 18 }}
          onViewportEnter={(e) => e?.target && scrambleLetters(e.target, 1300)}
        >
          {title.split(' ').map((word, i) => {
            const color = ['#FFFFFF', '#B6FF1F', '#FFB8CF'][i % 3];
            return (
              <span key={word} style={{ color, ['--scr-color' as string]: color }}>
                <ScrambleLetters text={word} />
              </span>
            );
          })}
        </motion.p>
      </div>
    </div>
  );
}
