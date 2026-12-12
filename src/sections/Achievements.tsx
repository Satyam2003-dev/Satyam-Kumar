import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';
import { Award, BrainCircuit, ExternalLink, Flame, Infinity as InfinityIcon, Lock, Medal, Radar, Users, Wrench } from 'lucide-react';
import { achievements, site } from '../data/profile';
import { SectionHeading } from '../components/SectionHeading';
import { Scramble } from '../components/Scramble';
import { Reveal } from '../components/Reveal';
import { AvatarBadge } from '../components/Avatar';
import { Lottie } from '../components/Lottie';
import { Counter } from '../components/Counter';
import { Burst } from '../components/Burst';
import { Sparkle, Star } from '../components/Doodles';
import { Divider } from '../components/Divider';
import { AnimeSticker } from '../components/AnimeSticker';

const badgeIcons = { soc: Radar, devsecops: InfinityIcon, engineer: Wrench, ai: BrainCircuit };

const HEX = 'polygon(50% 0%, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%)';

function Badge({ name, color, icon, url, index, unlocked }: { name: string; color: string; icon: keyof typeof badgeIcons; url: string; index: number; unlocked: boolean }) {
  const Icon = badgeIcons[icon];
  return (
    <li className="flex flex-col items-center text-center">
      <div className="relative h-36 w-32 [perspective:800px] md:h-40 md:w-36">
        <motion.div
          className="relative h-full w-full [transform-style:preserve-3d]"
          animate={{ rotateY: unlocked ? 180 : 0 }}
          transition={{ type: 'spring', stiffness: 120, damping: 14, delay: index * 0.22 }}
        >
          {/* locked face */}
          <div className="absolute inset-0 grid place-items-center [backface-visibility:hidden]" style={{ clipPath: HEX, background: 'var(--border)' }}>
            <div className="grid h-[calc(100%-8px)] w-[calc(100%-8px)] place-items-center bg-surface-2" style={{ clipPath: HEX }}>
              <Lock className="text-ink-soft" size={34} />
            </div>
          </div>
          {/* unlocked face */}
          <div className="absolute inset-0 grid place-items-center [backface-visibility:hidden] [transform:rotateY(180deg)]" style={{ clipPath: HEX, background: '#25354D' }}>
            <div className="grid h-[calc(100%-8px)] w-[calc(100%-8px)] place-items-center" style={{ clipPath: HEX, background: color }}>
              <div className="grid h-16 w-16 place-items-center rounded-full border-[2.5px] border-[#25354D] bg-white text-[#25354D]">
                <Icon size={30} strokeWidth={2.4} />
              </div>
            </div>
          </div>
        </motion.div>
        {unlocked && (
          <motion.span className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * 0.22 + 0.35 }}>
            <Burst key="b" count={12} radius={80} />
          </motion.span>
        )}
      </div>
      <motion.p className="display mt-3 text-lg leading-tight" animate={{ opacity: unlocked ? 1 : 0.72 }} transition={{ delay: index * 0.22 + 0.2 }}>
        {/* encrypted while locked, decoded as the badge flips */}
        <Scramble text={name} trigger={unlocked} delay={index * 0.22 + 0.15} duration={800} />
      </motion.p>
      <p className="text-xs font-extrabold uppercase tracking-widest text-ink-soft">TryHackMe</p>
      <a href={url} target="_blank" rel="noreferrer" className="chip mt-3 transition-colors hover:!bg-lime hover:!text-charcoal" aria-label={`View certificate: ${name} on TryHackMe`}>
        View certificate <ExternalLink size={13} />
      </a>
    </li>
  );
}

export function Achievements() {
  const grid = useRef<HTMLUListElement>(null);
  const inView = useInView(grid, { once: true, margin: '-120px' });
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    if (!inView) return;
    const t = setTimeout(() => {
      setUnlocked(true);
    }, 250);
    return () => clearTimeout(t);
  }, [inView]);

  const highlightIcons = [Award, Flame, Users];
  // which highlight numbers have finished rolling: each gets a confetti pop
  const [landed, setLanded] = useState<number[]>([]);

  return (
    <section id="achievements" aria-labelledby="ach-title" className="section bg-bg">
      <Divider color="var(--bg-tint)" variant="scallop" />
      <Star className="absolute right-[5%] top-20 hidden h-9 w-9 text-lime motion-safe:animate-wiggle lg:block" />
      <Sparkle className="absolute left-[6%] top-56 hidden h-7 w-7 text-pink motion-safe:animate-float lg:block" />
      <div className="container-x">
        <SectionHeading eyebrow="achievement unlocked!" title={achievements.heading} highlight="UNLOCKED" id="ach-title" />

        {/* highlights + illustration */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] [&>*]:min-w-0">
          <Reveal className="relative mx-auto w-full max-w-md">
            <div className="absolute inset-[8%] rounded-full bg-blue/70" aria-hidden />
            <div className="relative mx-auto aspect-square w-[64%]">
              <AvatarBadge size="h-full w-full" ring="#FFD45C" glow sticker="" alt="Satyam, smiling" />
              <Burst count={18} radius={170} />
            </div>
            <div className="absolute -bottom-2 -right-2 h-28 w-28 md:h-32 md:w-32">
              <Lottie name="trophy" className="h-full w-full" />
            </div>
          </Reveal>

          <div className="space-y-5">
            <ul className="grid gap-4 sm:grid-cols-3">
              {achievements.highlights.map((h, i) => {
                const I = highlightIcons[i];
                return (
                  <motion.li
                    key={h.label}
                    className="sticker-sm relative p-5 text-center lg:px-2"
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ type: 'spring', stiffness: 200, damping: 18, delay: i * 0.1 }}
                    whileHover={{ y: -6, rotate: i % 2 ? 2 : -2 }}
                  >
                    <motion.span
                      className="block"
                      animate={landed.includes(i) ? { y: [0, -10, 0], rotate: [0, -14, 10, 0], scale: [1, 1.25, 1] } : {}}
                      transition={{ duration: 0.6 }}
                    >
                      <I className="mx-auto text-purple [[data-theme=dark]_&]:text-lime" size={26} />
                    </motion.span>
                    <p className="display mt-2 whitespace-nowrap text-3xl lg:text-[clamp(1.4rem,1.9vw,1.75rem)]">
                      <Counter value={h.value} prefix={h.prefix} suffix={h.suffix} onDone={() => setLanded((l) => [...l, i])} />
                    </p>
                    {landed.includes(i) && <Burst count={12} radius={70} />}
                    <p className="mt-1 text-sm font-bold text-ink-soft">{h.label}</p>
                  </motion.li>
                );
              })}
            </ul>
            <Reveal className="sticker flex flex-col gap-4 p-6 sm:flex-row sm:items-center" style={{ background: 'color-mix(in srgb, var(--lav) 30%, var(--surface))' }}>
              <Medal className="shrink-0 text-coral" size={44} />
              <div className="flex-1">
                <p className="display text-xl">{achievements.classRep}</p>
                <p className="mt-1 text-ink-soft">Elected by 60+ students; the link between students and faculty for concerns, notices and schedules.</p>
              </div>
            </Reveal>
            <Reveal delay={0.1} className="flex flex-wrap items-center gap-3">
              {site.show.tryhackmeLeague && <span className="chip !bg-pink !text-charcoal">{achievements.league} league</span>}
              <span className="chip">123-day highest streak</span>
              <a href={site.links.tryhackme} target="_blank" rel="noreferrer" className="btn btn-ghost !min-h-0 !py-2 !text-xs">
                TryHackMe profile <ExternalLink size={14} />
              </a>
            </Reveal>
          </div>
        </div>

        {/* live profile stats */}
        <Reveal className="sticker mt-14 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-[2.5px] border-border bg-charcoal px-6 py-4 text-white">
            <Scramble as="p" className="display text-lg" text="TryHackMe · cyberhitman" style={{ ['--scr-color' as string]: 'var(--lime)' }} />
            <p className="text-xs font-bold text-[#b4bed0]">TryHackMe highlights</p>
          </div>
          <dl className="grid grid-cols-2 divide-x-2 divide-border">
            {achievements.profileStats.map((s) => (
              <div key={s.label} className="p-5 text-center">
                <dt className="text-xs font-extrabold uppercase tracking-widest text-ink-soft">{s.label}</dt>
                <dd className="display mt-1 text-2xl">{s.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        {/* TryHackMe badges */}
        <div className="mt-20">
          <div className="mb-4 flex justify-center">
            <AnimeSticker name="shiba-happy" caption="yatta!! W unlocked" size="h-24 w-24" tilt={-3} />
          </div>
          <h3 className="display mb-2 text-center text-2xl md:text-3xl">TryHackMe certifications</h3>
          <p className="mb-10 text-center font-hand text-2xl font-bold text-ink-soft">scroll in to unlock ✦ each badge links to its certificate</p>
          <ul ref={grid} className="grid grid-cols-2 justify-items-center gap-y-10 md:grid-cols-4">
            {achievements.tryhackme.map((b, i) => (
              <Badge key={b.name} name={b.name} color={b.color} icon={b.icon as keyof typeof badgeIcons} url={b.url} index={i} unlocked={unlocked} />
            ))}
          </ul>
        </div>

        {/* other certifications */}
        <div className="mt-20">
          <div className="mb-4 flex justify-center">
            <AnimeSticker name="dance-cat" caption="main character energy" size="h-24 w-24" tilt={4} />
          </div>
          <h3 className="display mb-8 text-center text-2xl md:text-3xl">Other certifications</h3>
          <ul className="grid gap-5 md:grid-cols-3">
            {achievements.certifications.map((c, i) => (
              <motion.li
                key={c.name}
                className="sticker relative overflow-hidden p-6"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ type: 'spring', stiffness: 180, damping: 20, delay: i * 0.1 }}
                whileHover={{ y: -6 }}
              >
                <span aria-hidden className="absolute -right-6 -top-6 h-24 w-24 rounded-full" style={{ background: ['var(--light-blue)', 'var(--pink)', 'var(--lav)'][i], opacity: 0.6 }} />
                <Award className="relative text-purple [[data-theme=dark]_&]:text-lime" size={30} />
                <p className="display relative mt-3 text-xl">{c.name}</p>
                <p className="relative mt-1 font-bold text-ink-soft">{c.issuer}</p>
                <div className="relative mt-4 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-surface-2 px-3 py-1 text-xs font-extrabold">{c.date}</span>
                  <a href={c.url} target="_blank" rel="noreferrer" className="chip transition-colors hover:!bg-lime hover:!text-charcoal" aria-label={`View certificate: ${c.name}`}>
                    View certificate <ExternalLink size={13} />
                  </a>
                </div>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
