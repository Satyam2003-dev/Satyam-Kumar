import { useRef } from 'react';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowDown, FileDown, MapPin, Sparkles } from 'lucide-react';
import { hero, site } from '../data/profile';
import heroSmall from '../assets/images/portrait/satyam-hero-480.webp';
import heroLarge from '../assets/images/portrait/satyam-hero-736.webp';
import { Lottie } from '../components/Lottie';
import { TechIcon } from '../components/TechIcon';
import { Blob, Heart, Plus, SketchCircle, Sparkle, SpeechBubble, Squiggle, Star } from '../components/Doodles';
import { scrollToId } from '../hooks/smoothScroll';
import { useTheme } from '../hooks/theme';
import { skipIntro, useIntroDone } from '../hooks/intro';
import { useTilt } from '../hooks/useTilt';
import { AnimeSky } from '../components/AnimeSky';
import { HeroPetals } from '../components/Ambient';
import { AnimeSticker } from '../components/AnimeSticker';

const spring = { type: 'spring', stiffness: 260, damping: 22 } as const;
// keep in step with imagesizes in vite-first-paint.ts
const HERO_SIZES = '(min-width: 1800px) 21vw, (min-width: 1024px) 320px, 63vw';

function Letters({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  return (
    <span className={`inline-flex ${className ?? ''}`} aria-hidden>
      {text.split('').map((ch, i) => (
        <motion.span
          key={i}
          className="inline-block"
          {...still}
          variants={{ hidden: { y: '110%', rotate: 8, opacity: 0 }, show: { y: 0, rotate: 0, opacity: 1, transition: { ...spring, delay: delay + i * 0.04 } } }}
        >
          {ch}
        </motion.span>
      ))}
    </span>
  );
}

/** Entrance step: `hidden` until the opening curtain lifts, then `show` (the parent switches both). */
const step = (hidden: Record<string, number | string>, show: Record<string, number | string>, delay: number, extra: object = spring) => ({
  variants: { hidden, show: { ...show, transition: { ...extra, delay } } },
});
/**
 * For the pieces that are also in the still copy of the hero (vite-first-paint.ts):
 * when the visitor has already been looking at that copy, they start in place.
 */
const still = skipIntro ? ({ initial: 'show' } as const) : {};

const stickers = [
  {
    icon: 'python',
    cls: '-left-6 top-[34%] sm:-left-9',
    rot: -10,
    delay: '-1s',
  },
  {
    icon: 'githubactions',
    cls: '-right-5 top-[6%] sm:-right-8',
    rot: 8,
    delay: '-3s',
  },
  {
    icon: 'linux',
    cls: '-right-6 top-[42%] sm:-right-9',
    rot: -6,
    delay: '-2s',
  },
  {
    icon: 'aws',
    cls: '-left-5 bottom-[10%] sm:-left-8',
    rot: 10,
    delay: '-4s',
  },
];

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { theme } = useTheme();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });
  // On stacked or short layouts the parallax faded text while it was being read and
  // slid the portrait over the scroll cue, so it runs on roomy two-column screens only.
  // the entrance waits for the opening curtain (components/Loader.tsx)
  const started = useIntroDone();
  const tilt = useTilt<HTMLDivElement>();
  const roomy = useMediaQuery('(min-width: 1024px) and (min-height: 700px)');
  const flat = reduce || !roomy;
  const artY = useTransform(() => (flat ? 0 : Math.min(scrollYProgress.get(), 1) * 60));
  const textY = useTransform(() => (flat ? 0 : Math.min(scrollYProgress.get(), 1) * -60));
  const fade = useTransform(() => (flat ? 1 : 1 - Math.min(scrollYProgress.get() / 0.8, 1) * 0.8));
  // Depth: the scenery behind moves at its own speed, like layers in an anime opening pan.
  // Far things (the sky) lag behind the scroll, near ones (the stickers) rush ahead.
  // Decoration only, so it runs on every screen size; never for reduced motion.
  const p = () => (reduce ? 0 : Math.min(scrollYProgress.get(), 1));
  const skyY = useTransform(() => p() * 150);
  const blobY = useTransform(() => p() * 240);
  const stickerY = [0, 1, 2, 3].map((i) => useTransform(() => (flat ? 0 : p() * -(36 + i * 22)))); // eslint-disable-line react-hooks/rules-of-hooks

  return (
    <section id="home" ref={ref} aria-labelledby="hero-title" className="boot-hero relative flex min-h-[100svh] flex-col overflow-clip pt-28 md:pt-32">
      {/* everything decorative fades in over the plain backdrop of the still copy */}
      <div className="hero-decor">
      {/* the sky reaches above the hero, so it can sink as the page scrolls without a gap */}
      <motion.div aria-hidden className="pointer-events-none absolute inset-x-0 -top-[20%] bottom-0" style={{ y: skyY }}>
        <AnimeSky theme={theme} />
      </motion.div>
      {/* background shapes */}
      <div aria-hidden className="dot-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:linear-gradient(180deg,black,transparent_85%)]" />
      <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ y: blobY }}>
        <Blob className="absolute -left-24 top-24 h-80 w-80 text-lav opacity-40 motion-safe:[animation:drift_14s_ease-in-out_infinite]" />
        <Blob className="absolute -right-20 bottom-24 h-96 w-96 text-pink opacity-40 motion-safe:[animation:drift_18s_ease-in-out_infinite_reverse]" />
        <Plus className="absolute left-[46%] top-36 hidden h-6 w-6 text-purple opacity-60 sm:block" />
        <Plus className="absolute left-[2%] top-[62%] hidden h-5 w-5 text-coral opacity-70 xl:block" />
        <Sparkle className="absolute left-[52%] top-[18%] hidden h-6 w-6 text-lime lg:block" />
      </motion.div>
      <HeroPetals />
      {/* the hero melts into the next section instead of ending on a line */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-56" style={{ background: 'linear-gradient(180deg, transparent, var(--s-about-a) 62%)' }} />
      </div>
      <AnimeSticker name="shiba-stare" caption="psst… scroll" className="absolute bottom-28 left-3 z-20 hidden 2xl:block" size="h-24 w-24" tilt={-3} delay={1.4} />

      {/* the sun / moon lives here, above the content, in the empty lane under the nav */}
      <div id="sky-body-slot" aria-hidden className="pointer-events-none absolute inset-0 z-[15]" />
      <motion.div initial="hidden" animate={started ? 'show' : 'hidden'} className="container-x relative z-10 grid flex-1 items-center gap-10 pb-10 lg:grid-cols-[1.3fr_1fr] lg:gap-10">
        {/* ---------- text ---------- */}
        <motion.div style={{ y: textY, opacity: fade }} className="relative order-1 min-w-0">
          {/* greeting: the animated "hi..!" sticker takes the place of "Hey there!" */}
          <div className="mb-3 flex items-center gap-3">
            <span className="sr-only">{hero.hello}</span>
            <motion.span
              aria-hidden
              className="relative inline-grid h-[4.25rem] w-28 shrink-0 -rotate-3 place-items-center overflow-hidden rounded-2xl border-[2.5px] border-border bg-white px-1 shadow-[4px_4px_0_var(--shadow)] md:h-20 md:w-32"
              {...step({ scale: 0, rotate: -18 }, { scale: 1, rotate: -3 }, 0.05)}
              {...still}
            >
              <Lottie name="hello" className="absolute inset-1" viewBox="155 190 520 325" stillFrame={60} />
              <Sparkle className="absolute -right-1.5 -top-1.5 h-4 w-4 text-lime" />
            </motion.span>
            <motion.span
              aria-hidden
              className="font-hand text-[clamp(1.7rem,3vw,2.2rem)] font-bold leading-none text-purple [[data-theme=dark]_&]:text-lime"
              {...step({ opacity: 0, x: -12 }, { opacity: 1, x: 0 }, 0.2)}
              {...still}
            >
              I&apos;m
            </motion.span>
          </div>

          <h1 id="hero-title" className="display text-[clamp(2.5rem,12.5vw,7.6rem)] text-ink lg:text-[clamp(3.5rem,7.6vw,6.4rem)]" aria-label={site.name}>
            <span className="block overflow-hidden pb-1">
              <Letters text="SATYAM" />
            </span>
            <span className="relative block overflow-hidden pb-3">
              <Letters text="KUMAR" delay={0.2} className="text-purple [text-shadow:5px_5px_0_var(--lime)] [[data-theme=dark]_&]:text-lav" />
            </span>
          </h1>
          <motion.div className="-mt-1 h-5 w-56 text-coral" style={{ originX: 0 }} {...step({ scaleX: 0 }, { scaleX: 1 }, 0.55, { duration: 0.6 })} {...still}>
            <Squiggle className="h-full w-full" />
          </motion.div>

          {/* slides only, never fades: this is the largest text on screen, and text that starts
              invisible is not counted as painted until its fade begins (a slower LCP) */}
          <motion.div {...step({ y: 26 }, { y: 0 }, 0.3, { duration: 0.7, ease: [0.2, 0.8, 0.2, 1] })} {...still}>
            <p className="mt-5 inline-flex flex-wrap items-center gap-2 text-[clamp(1rem,1.8vw,1.2rem)] font-extrabold">
              <span className="chip !bg-lime !text-charcoal">DevOps Engineer @ Kimbal</span>
              <span aria-hidden className="hidden text-purple sm:inline">
                •
              </span>
              <span className="chip !bg-lav !text-charcoal">DevSecOps · Cybersecurity</span>
            </p>
            <span className="sr-only">{hero.subtitle}</span>
            <p className="mt-5 max-w-xl text-[1.08rem] text-ink-soft md:text-lg">{hero.description}</p>

            <div className="mt-8 flex flex-wrap gap-3 sm:gap-4">
              <button
                type="button"
                className="btn btn-primary group"
                onClick={() => {
                  scrollToId('about');
                }}
              >
                <Sparkles size={18} className="transition-transform group-hover:rotate-12" />
                Explore my world
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  scrollToId('projects');
                }}
              >
                View my projects
              </button>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3">
              <span className="chip">
                <MapPin size={14} /> {site.location}
              </span>
              {__RESUME__ && (
                <a href={__RESUME__} download="Satyam-Kumar-Resume.pdf" className="chip transition-colors hover:!bg-lime hover:!text-charcoal">
                  <FileDown size={14} /> Download résumé
                </a>
              )}
              <span className="font-hand text-xl font-bold text-ink-soft">{site.altTagline}</span>
            </div>
          </motion.div>
        </motion.div>

        {/* ---------- portrait card ---------- */}
        <motion.div style={{ y: artY }} className="relative order-2 mx-auto w-full min-w-0 max-w-[min(21.875rem,70vw)] pt-10 sm:pt-12 lg:pt-6">
          <div ref={tilt} className="tilt relative">
            {/* stacked cards behind the portrait */}
            <motion.span
              aria-hidden
              className="absolute inset-0 rounded-[2rem] border-[2.5px] border-border bg-lav"
              {...step({ rotate: 0, opacity: 0 }, { rotate: 7, opacity: 1 }, 0.2)}
              {...still}
            />
            <motion.span
              aria-hidden
              className="absolute inset-0 rounded-[2rem] border-[2.5px] border-border bg-lime"
              {...step({ rotate: 0, opacity: 0 }, { rotate: -5, opacity: 1 }, 0.3)}
              {...still}
            />
            <SketchCircle className="absolute -inset-x-[12%] -inset-y-[8%] text-purple opacity-40" />

            <motion.figure
              className="group relative m-0 -rotate-2 rounded-[2rem] border-[2.5px] border-border bg-surface p-3 shadow-[8px_8px_0_var(--shadow)] transition-transform duration-500 hover:rotate-0 sm:p-3.5"
              {...step({ y: 70, opacity: 0, rotate: -10 }, { y: 0, opacity: 1, rotate: -2 }, 0.12)}
              {...still}
            >
              <span aria-hidden className="absolute -top-4 left-1/2 z-20 h-8 w-28 -translate-x-1/2 rotate-[-4deg] rounded-sm bg-pink/90 shadow-sm" />
              <div className="relative overflow-hidden rounded-[1.4rem] border-2 border-border">
                <picture>
                  <img
                    src={heroLarge}
                    srcSet={`${heroSmall} 480w, ${heroLarge} 736w`}
                    sizes={HERO_SIZES}
                    width={736}
                    height={1104}
                    alt="Anime-style portrait of Satyam smiling and waving, wearing a red jacket over a white hoodie with headphones around his neck"
                    fetchPriority="high"
                    decoding="sync"
                    className="block aspect-[2/3] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    draggable={false}
                  />
                </picture>
                {/* soft light sweep on hover */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-1000 ease-out group-hover:translate-x-full"
                />
                {/* highlight that follows the pointer while the card tilts */}
                <span aria-hidden className="tilt-glare pointer-events-none absolute inset-0" />
              </div>
              <figcaption className="flex items-center justify-center px-2 pb-0.5 pt-2.5">
                <span className="font-hand text-[1.6rem] font-bold leading-none text-ink">hi, I&apos;m Satyam!</span>
              </figcaption>
            </motion.figure>

            {/* speech bubble */}
            <motion.div
              className="tilt-pop absolute -left-4 -top-12 z-30 w-[46%] min-w-[8.75rem] max-w-[13.125rem] sm:-left-14 sm:-top-14"
              {...step({ scale: 0, rotate: -12, opacity: 0 }, { scale: 1, rotate: -6, opacity: 1 }, 0.65)}
              style={{ originX: 0.8, originY: 1, ['--pop' as string]: '18px' }}
            >
              <SpeechBubble>
                <span className="display text-[clamp(0.8rem,1.5vw,1rem)] leading-tight">{hero.bubble}</span>
              </SpeechBubble>
            </motion.div>

            {stickers.map((s, i) => (
              <motion.div
                key={s.icon}
                className={`tilt-pop absolute z-20 ${s.cls}`}
                style={{ ['--pop' as string]: `${12 + i * 5}px`, y: stickerY[i] }}
                {...step({ scale: 0, opacity: 0 }, { scale: 1, opacity: 1 }, 0.7 + i * 0.08)}
              >
                <div
                  className="sticker-sm grid h-11 w-11 place-items-center !bg-white transition-transform duration-300 hover:scale-[1.08] motion-safe:animate-float-slow sm:h-14 sm:w-14"
                  style={{ rotate: `${s.rot}deg`, animationDelay: s.delay }}
                >
                  <TechIcon icon={s.icon} size={24} />
                </div>
              </motion.div>
            ))}
            <Star className="absolute -right-6 top-[18%] z-20 h-9 w-9 text-lime motion-safe:animate-wiggle" />
            <Heart className="absolute -left-7 bottom-[30%] z-20 h-7 w-7 text-pink motion-safe:animate-float" />
            <Sparkle className="absolute -right-4 top-[62%] z-20 h-6 w-6 text-lav" />
          </div>
        </motion.div>
      </motion.div>

      {/* scroll cue */}
      <button type="button" onClick={() => scrollToId('about')} className="relative z-10 mx-auto mb-4 flex flex-col items-center gap-0 text-ink" aria-label="Scroll to explore">
        <Lottie name="scroll-down" className="h-14 w-14 [[data-theme=dark]_&]:invert" />
        <span className="flex items-center gap-1 text-xs font-extrabold tracking-[0.25em]">
          SCROLL TO EXPLORE <ArrowDown size={14} className="motion-safe:animate-bounce" />
        </span>
      </button>

      {/* tagline marquee */}
      <div aria-hidden className="relative z-10 -mx-[4vw] mb-4 mt-2 w-[calc(100%+8vw)] -rotate-1 overflow-hidden border-y-[2.5px] border-border bg-purple py-3 text-white">
        <div data-marquee className="flex w-max motion-safe:[animation:marquee_42s_linear_infinite]">
          {Array.from({ length: 2 }).map((_, k) => (
            <div key={k} className="flex shrink-0 items-center">
              {Array.from({ length: 6 }).map((__, i) => (
                <span key={i} className="display flex items-center gap-6 px-6 text-xl md:text-2xl">
                  {site.tagline}
                  <Sparkle className="h-6 w-6 text-lime" />
                  <span className="font-hand text-2xl text-pink">{site.altTagline}</span>
                  <Star className="h-6 w-6 text-lime" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <p className="sr-only">{site.tagline}</p>
    </section>
  );
}
