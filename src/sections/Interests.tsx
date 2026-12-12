import { motion } from 'motion/react';
import { ArrowUpRight, Camera, PenLine } from 'lucide-react';
import { creative, interests, site } from '../data/profile';
import latestPosts from 'virtual:medium-posts';
import { SectionHeading } from '../components/SectionHeading';
import { Lottie } from '../components/Lottie';
import { Heart, Sparkle } from '../components/Doodles';
import { Medium, Pexels, Unsplash } from '../components/BrandIcons';
import { Polaroid } from '../components/Avatar';
import windowDaydream from '../assets/images/characters/window-daydream.webp';
import { Divider } from '../components/Divider';
import { AnimeSticker } from '../components/AnimeSticker';

const L = '#25354D';

/** Animated art for each interest: a Lottie scene, two floating code chips and a badge. */
const art: Record<string, { lottie: string; label: string; chips: [string, string]; badge: 'shield' | 'lock' | 'spark' | 'check' }> = {
  cloud: { lottie: 'cloud-security', label: 'Animated cloud protected by a shield', chips: ['iam:least-priv', 'mfa: on'], badge: 'lock' },
  devsecops: { lottie: 'rocket-laptop', label: 'Animated rocket launching out of a laptop', chips: ['build: passing', 'secrets: 0'], badge: 'check' },
  ai: { lottie: 'robot-fly', label: 'Animated friendly robot flying', chips: ['model.fit()', 'threat? no'], badge: 'spark' },
  learning: { lottie: 'hacker-laptop', label: 'Animated hacker typing on a laptop', chips: ['nmap -sV', 'flag{found}'], badge: 'shield' },
};

function Badge({ kind }: { kind: 'shield' | 'lock' | 'spark' | 'check' }) {
  const fill = { shield: '#A07CFF', lock: '#FFE7A8', spark: '#B6FF1F', check: '#FF94C2' }[kind];
  return (
    <svg aria-hidden viewBox="0 0 40 46" className="absolute bottom-3 right-3 h-10 w-9 motion-safe:animate-bounce" style={{ animationDuration: '2.4s' }}>
      {kind === 'lock' ? (
        <>
          <path d="M12 20 V14 Q12 5 20 5 Q28 5 28 14 V20" fill="none" stroke={L} strokeWidth="3.5" />
          <rect x="6" y="19" width="28" height="23" rx="5" fill={fill} stroke={L} strokeWidth="3" />
          <circle cx="20" cy="30" r="3.5" fill={L} />
        </>
      ) : kind === 'spark' ? (
        <path d="M20 3 L25 17 L39 22 L25 27 L20 43 L15 27 L1 22 L15 17 Z" fill={fill} stroke={L} strokeWidth="3" strokeLinejoin="round" />
      ) : (
        <>
          <path d="M20 2 L37 8 L37 21 Q37 36 20 44 Q3 36 3 21 L3 8 Z" fill={fill} stroke={L} strokeWidth="3" strokeLinejoin="round" />
          <path d="M12 23 l6 6 l11 -12" fill="none" stroke={L} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </svg>
  );
}

function InterestArt({ id }: { id: string }) {
  const a = art[id];
  if (!a) return null;
  const chip = 'absolute rounded-lg border-2 border-[#25354D] px-1.5 py-0.5 font-mono text-[0.65rem] font-extrabold text-[#25354D] motion-safe:animate-float';
  return (
    <div className="relative h-full w-full">
      <Lottie name={a.lottie} className="mx-auto h-full w-full transition-transform duration-500 group-hover:scale-105" label={a.label} />
      <span aria-hidden className={`${chip} left-2 top-2 bg-[#B6FF1F]`}>
        {a.chips[0]}
      </span>
      <span aria-hidden className={`${chip} bottom-3 left-2 bg-white`} style={{ animationDelay: '-1.4s' }}>
        {a.chips[1]}
      </span>
      <Badge kind={a.badge} />
    </div>
  );
}

/** Original anime-style camera with a blinking flash, for the photography card. */
function CameraArt() {
  return (
    <svg viewBox="0 0 200 150" className="h-full w-full" aria-hidden>
      <g className="motion-safe:animate-float" style={{ transformBox: 'fill-box' }}>
        <rect x="34" y="44" width="132" height="84" rx="16" fill="#fff" stroke={L} strokeWidth="4" />
        <path d="M70 44 L80 28 H120 L130 44" fill="#A07CFF" stroke={L} strokeWidth="4" strokeLinejoin="round" />
        <circle cx="100" cy="86" r="30" fill="#9EDCFF" stroke={L} strokeWidth="4" />
        <circle cx="100" cy="86" r="18" fill={L} />
        <circle cx="93" cy="79" r="5" fill="#fff" />
        <circle cx="106" cy="92" r="2.5" fill="#fff" opacity=".8" />
        <rect x="140" y="54" width="16" height="10" rx="3" fill="#FFE7A8" stroke={L} strokeWidth="3" />
        <circle cx="50" cy="58" r="5" fill="#FF6B57" stroke={L} strokeWidth="2.5" />
        <path d="M58 116 q10 6 20 0" fill="none" stroke="#FF94C2" strokeWidth="5" strokeLinecap="round" />
        <path d="M122 116 q10 6 20 0" fill="none" stroke="#FF94C2" strokeWidth="5" strokeLinecap="round" />
      </g>
      <g
        className="motion-safe:animate-ping"
        style={{
          transformBox: 'fill-box',
          transformOrigin: 'center',
          animationDuration: '2.4s',
        }}
      >
        <path d="M148 20 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4 Z" fill="#B6FF1F" stroke={L} strokeWidth="2.5" strokeLinejoin="round" />
      </g>
      <path d="M22 30 v12 M16 36 h12" stroke={L} strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

const card = 'sticker group flex h-full flex-col overflow-hidden transition-transform duration-300 hover:-translate-y-1.5';
const rise = (delay = 0) => ({
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { type: 'spring' as const, stiffness: 160, damping: 20, delay },
});

export function Interests() {
  const { writing, photography } = creative;
  return (
    <section aria-labelledby="interests-title" className="section bg-pinkbg">
      <Divider color="var(--band-bg)" variant="wave" flip />
      <Heart className="absolute right-[12%] top-24 hidden h-8 w-8 text-coral motion-safe:animate-float lg:block" />
      <div aria-hidden className="pointer-events-none absolute -left-6 top-6 h-28 w-28 opacity-90 md:h-40 md:w-40">
        <Lottie name="cherry-blossom" className="h-full w-full" />
      </div>
      <AnimeSticker name="corgi-heart" caption="lowkey obsessed" className="absolute right-[3%] top-16 z-10 hidden xl:block" size="h-24 w-24" tilt={5} />
      <div className="container-x">
        <SectionHeading eyebrow="things that excite me" title="MY DIGITAL PLAYGROUND" highlight="PLAYGROUND" id="interests-title" />

        {/* interests: a real grid, so every card is fully visible at every width */}
        <ul className="grid auto-rows-fr gap-5 sm:grid-cols-2 xl:grid-cols-4" aria-label="Interests">
          {interests.map((it, i) => (
            <motion.li key={it.id} className="h-full min-w-0" {...rise((i % 4) * 0.08)}>
              <article className={card}>
                <div className="tint-art relative h-48 shrink-0 border-b-[2.5px] border-border p-3 sm:h-52" style={{ ['--tint' as string]: it.color }}>
                  <InterestArt id={it.id} />
                  <span className="display absolute right-4 top-3 text-3xl text-charcoal/20">0{i + 1}</span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="display flex items-center gap-2 text-xl leading-tight">
                    {it.title}
                    <Sparkle className="h-4 w-4 shrink-0 text-purple opacity-0 transition-opacity group-hover:opacity-100 [[data-theme=dark]_&]:text-lime" />
                  </h3>
                  <p className="mt-2 text-[0.95rem] text-ink-soft">{it.text}</p>
                </div>
              </article>
            </motion.li>
          ))}
        </ul>

        {/* off the clock: writing and photography */}
        <div className="mt-16 flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">off the clock</p>
            <h3 className="display mt-1 text-2xl md:text-3xl">When I'm not shipping pipelines</h3>
          </div>
          <Polaroid
            src={windowDaydream}
            alt="Illustration of a young man resting his chin on his hand, daydreaming by a window under the moon"
            aspect="4 / 5"
            caption="daydream mode"
            tilt={3}
            tape="var(--lav)"
            className="w-[min(11rem,52vw)] shrink-0 self-center sm:mr-4 sm:self-auto"
          />
        </div>
        <div className="mt-6 grid gap-5 lg:grid-cols-[1.35fr_1fr]">
          <motion.article className={`${card} p-5 md:p-7`} {...rise()}>
            <div className="flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border-2 border-border bg-charcoal text-white shadow-[3px_3px_0_var(--shadow)] [[data-theme=dark]_&]:bg-white [[data-theme=dark]_&]:text-charcoal">
                <Medium size={24} />
              </span>
              <div className="min-w-0">
                <h4 className="display flex items-center gap-2 text-xl">
                  {writing.title} <PenLine size={18} className="shrink-0 text-purple [[data-theme=dark]_&]:text-lime" />
                </h4>
                <p className="mt-1 text-ink-soft">{writing.text}</p>
              </div>
            </div>
            <ul className="mt-5 space-y-3">
              {(latestPosts ?? writing.posts).map((p) => (
                <li key={p.url}>
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noreferrer"
                    className="group/post flex items-center gap-3 rounded-2xl border-2 border-border bg-surface-2 px-4 py-3 transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-lime hover:text-charcoal"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-[0.7rem] font-extrabold uppercase tracking-wider text-ink-soft group-hover/post:text-charcoal/70">{p.tag}</span>
                      <span className="block font-bold leading-snug">{p.title}</span>
                    </span>
                    <ArrowUpRight size={18} className="shrink-0 transition-transform group-hover/post:-translate-y-0.5 group-hover/post:translate-x-0.5" />
                  </a>
                </li>
              ))}
            </ul>
            <a href={site.links.medium} target="_blank" rel="noreferrer" className="btn btn-primary mt-6 self-start">
              <Medium size={16} /> Read all on Medium
            </a>
          </motion.article>

          <motion.article className={card} {...rise(0.1)}>
            <div className="tint-art relative h-40 border-b-[2.5px] border-border p-3 sm:h-44" style={{ ['--tint' as string]: 'var(--pink)' }}>
              <CameraArt />
              <span className="chip absolute bottom-3 left-3 !text-xs">say cheese</span>
            </div>
            <div className="flex flex-1 flex-col p-5 md:p-7">
              <h4 className="display flex items-center gap-2 text-xl">
                {photography.title} <Camera size={18} className="shrink-0 text-purple [[data-theme=dark]_&]:text-lime" />
              </h4>
              <p className="mt-1 text-ink-soft">{photography.text}</p>
              <dl className="mt-4 grid grid-cols-2 gap-3">
                {photography.stats.map((s) => (
                  <div key={s.label} className="rounded-2xl border-2 border-border bg-surface-2 px-3 py-2 text-center">
                    <dt className="sr-only">{s.label}</dt>
                    <dd className="display text-2xl">{s.value}</dd>
                    <dd aria-hidden className="text-xs font-bold text-ink-soft">
                      {s.label}
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="mt-auto flex flex-wrap gap-3 pt-6">
                <a href={site.links.unsplash} target="_blank" rel="noreferrer" className="btn btn-ghost flex-1 justify-center">
                  <Unsplash size={16} /> Unsplash
                </a>
                <a href={site.links.pexels} target="_blank" rel="noreferrer" className="btn btn-ghost flex-1 justify-center">
                  <Pexels size={16} /> Pexels
                </a>
              </div>
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
