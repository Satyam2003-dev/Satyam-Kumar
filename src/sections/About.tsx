import { motion } from 'motion/react';
import { about } from '../data/profile';
import { SectionHeading } from '../components/SectionHeading';
import { Reveal } from '../components/Reveal';
import { Polaroid } from '../components/Avatar';
import { Lottie } from '../components/Lottie';
import { Counter } from '../components/Counter';
import { ArrowShort, Flower, Sparkle, Star } from '../components/Doodles';
import { AnimeSticker } from '../components/AnimeSticker';

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="section bg-bg">
      <Flower className="absolute -left-6 top-24 hidden h-20 w-20 text-pink opacity-80 motion-safe:animate-spin-slow md:block" />
      <div className="container-x grid items-center gap-14 lg:grid-cols-2 lg:gap-16 [&>*]:min-w-0">
        {/* illustration */}
        <Reveal x={-40} y={0} className="relative mx-auto w-full max-w-md">
          <div className="relative -rotate-2 transition-transform duration-500 hover:rotate-0">
            <span aria-hidden className="absolute -top-4 left-10 z-10 h-8 w-24 -rotate-6 rounded-sm bg-lime/80" />
            <span aria-hidden className="absolute -right-5 bottom-2 z-10 h-7 w-16 -rotate-45 rounded-sm bg-pink/90" />
            <Polaroid crop="bust" aspect="696 / 560" tilt={0} caption="that's me, saying hi" tape="var(--pink)" />
          </div>
          <motion.div
            className="sticker-sm absolute -right-3 -top-8 grid h-24 w-24 place-items-center !rounded-full bg-surface p-1 sm:-right-6"
            initial={{ scale: 0, rotate: -30 }}
            whileInView={{ scale: 1, rotate: 0 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.4 }}
          >
            <Lottie name="lock" className="h-full w-full" />
          </motion.div>
          <p className="absolute -bottom-12 left-2 rotate-[-4deg] font-hand text-2xl font-bold text-ink-soft sm:left-6">
            Delhi, India
          </p>
        </Reveal>

        {/* text */}
        <div>
          <SectionHeading eyebrow="nice to meet you!" title={about.heading} highlight="CODE" align="left" id="about-title" />
          <Reveal className="-mt-6 space-y-4 text-lg text-ink-soft">
            {about.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </Reveal>
          <Reveal delay={0.1} className="mt-6 flex items-center gap-3">
            <ArrowShort className="h-10 w-16 rotate-[10deg] text-purple" />
            <p className="font-hand text-3xl font-bold text-purple [[data-theme=dark]_&]:text-lime">{about.note}</p>
            <Star className="h-7 w-7 text-lime motion-safe:animate-wiggle" />
          </Reveal>
          <Reveal delay={0.15} className="mt-8 flex items-center gap-4">
            <div className="lottie-card sticker-sm h-28 w-36 shrink-0 overflow-hidden !rounded-2xl">
              <Lottie name="young-programmers" className="h-full w-full" />
            </div>
            <p className="font-hand text-2xl font-bold leading-tight text-ink-soft">
              late-night debugging,
              <br />
              cat supervisor included
            </p>
          </Reveal>
        </div>
      </div>

      {/* stats */}
      <div className="container-x relative mt-20">
        {/* in the normal flow, so the stickers can never cover the numbers */}
        <div className="mx-auto mb-5 flex max-w-3xl items-end justify-end gap-4 sm:justify-between">
          <AnimeSticker name="shiba-coffee" caption="fuelled by chai" className="hidden sm:block" size="h-24 w-24" tilt={-5} delay={0.15} />
          <AnimeSticker name="cat-sleeping" caption="pov: me after a 3am deploy" size="h-20 w-32" tilt={3} />
        </div>
        <ul className="mx-auto grid max-w-2xl grid-cols-2 gap-3 sm:gap-5">
          {about.stats.map((s, i) => (
            <motion.li
              key={s.label}
              className="sticker-sm tint relative min-w-0 p-4 sm:p-5"
              style={{ ['--tint' as string]: s.color, rotate: i % 2 ? '1.5deg' : '-1.5deg' }}
              initial={{ opacity: 0, y: 40, scale: 0.9 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ type: 'spring', stiffness: 220, damping: 18, delay: i * 0.08 }}
              whileHover={{ y: -6, rotate: 0 }}
            >
              <p className="display text-[clamp(1.35rem,6.4vw,2.5rem)] leading-none md:text-[clamp(1.8rem,3.4vw,2.5rem)]">
                <Counter value={s.value} prefix={s.prefix} suffix={s.suffix} />
              </p>
              <p className="mt-2 text-sm font-bold leading-snug">{s.label}</p>
              <Sparkle className="absolute -right-2 -top-3 h-6 w-6" style={{ color: s.color }} />
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
