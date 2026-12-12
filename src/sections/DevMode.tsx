import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { Cloud, GitCommitHorizontal, GraduationCap, Hammer, KeyRound, Rocket, ShieldCheck, TerminalSquare, TestTube2 } from 'lucide-react';
import { SectionHeading } from '../components/SectionHeading';
import { BgVideo } from '../components/BgVideo';
import { RocketLaunch } from '../components/RocketLaunch';
import { Polaroid } from '../components/Avatar';
import nightOwl from '../assets/images/characters/night-owl.webp';
import { AnimeSticker } from '../components/AnimeSticker';
import { Divider } from '../components/Divider';
import nightFallback from '../assets/images/scenes/mountains.webp';

const stages = [
  { icon: GitCommitHorizontal, label: 'Commit', note: 'push to main', log: 'commit pushed to main' },
  { icon: Hammer, label: 'Build', note: 'GitHub Actions', log: 'build passed on GitHub Actions' },
  { icon: KeyRound, label: 'Secret scan', note: 'no keys in code', log: 'secret scan clean: no keys in code' },
  { icon: TestTube2, label: 'Test', note: 'checks must pass', log: 'all checks passed' },
  { icon: Rocket, label: 'Deploy', note: 'least-privilege role', log: 'deployed with a least-privilege role' },
];

/** A check mark that draws itself. */
function DrawnCheck() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45, ease: 'easeOut' }} />
    </svg>
  );
}

function Pipeline() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: '-80px' });
  const reduce = useReducedMotion();
  const n = stages.length;
  const [active, setActive] = useState(reduce ? n : 0);

  // the pipeline holds on Deploy while the rocket is in the air, then starts over
  const [launches, setLaunches] = useState(0);
  const rocketUp = useRef(false);

  useEffect(() => {
    if (!inView || reduce) return;
    const t = setInterval(() => {
      if (rocketUp.current) return;
      setActive((a) => (a >= n ? 0 : a + 1));
    }, 1100);
    return () => clearInterval(t);
  }, [inView, reduce, n]);

  // every time all stages pass, Deploy fires the rocket
  useEffect(() => {
    if (active === n && !reduce) {
      rocketUp.current = true;
      setLaunches((c) => c + 1);
    }
  }, [active, reduce, n]);

  const finished = active >= n;
  return (
    <div ref={ref} className="relative overflow-hidden rounded-[2rem] border-[2.5px] border-[var(--win-line)] bg-[var(--win-bg)] p-6 shadow-[6px_6px_0_var(--shadow)] backdrop-blur md:p-8">
      {/* a soft glow follows the stage that is running */}
      <motion.span
        aria-hidden
        className="pointer-events-none absolute top-0 hidden h-full w-1/3 bg-[radial-gradient(ellipse_at_50%_0%,color-mix(in_srgb,var(--lime)_22%,transparent),transparent_70%)] sm:block"
        animate={{ left: `${Math.min(active, n - 1) * 17 + 2}%` }}
        transition={{ type: 'spring', stiffness: 90, damping: 20 }}
      />
      <div className="relative mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">how I like to ship</p>
          <h3 className="display mt-1 text-2xl text-[var(--dm-ink)] md:text-3xl">Security built into the pipeline</h3>
        </div>
        <motion.span
          key={finished ? 'ok' : 'run'}
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className={`inline-flex items-center gap-2 rounded-full border-2 border-[var(--win-line)] px-3 py-1 text-xs font-extrabold uppercase tracking-widest ${finished ? 'bg-lime text-charcoal' : 'bg-[var(--stage-idle)] text-[var(--dm-ink)]'}`}
        >
          <span className={`h-2 w-2 rounded-full ${finished ? 'bg-charcoal' : 'bg-lime motion-safe:animate-pulse'}`} />
          {finished ? 'deployed' : 'running'}
        </motion.span>
      </div>

      <div className="relative flex flex-col items-stretch gap-8 md:flex-row md:items-end">
        <ol className="relative grid flex-1 grid-cols-1 gap-4 sm:grid-cols-5">
          <span aria-hidden className="absolute left-6 top-6 hidden h-1 w-[calc(100%-3rem)] rounded-full bg-[var(--track)] sm:block" />
          {!reduce && (
            <span aria-hidden className="absolute left-6 top-6 hidden h-1 w-[calc(100%-3rem)] [container-type:inline-size] sm:block">
              <span className="packet absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--packet)] shadow-[0_0_12px_4px_rgba(199,240,74,.8)]" />
            </span>
          )}
          <motion.span
            aria-hidden
            className="absolute left-6 top-6 hidden h-1 origin-left rounded-full bg-gradient-to-r from-sky via-lav to-lime sm:block"
            style={{ width: 'calc(100% - 3rem)' }}
            animate={{ scaleX: Math.min(active, n - 1) / (n - 1) }}
            transition={{ type: 'spring', stiffness: 80, damping: 18 }}
          />
          {stages.map((s, i) => {
            const done = i < active;
            const current = i === active && !reduce;
            const Icon = s.icon;
            return (
              <motion.li
                key={s.label}
                className="relative flex items-center gap-3 sm:flex-col sm:text-center"
                initial={reduce ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ type: 'spring', stiffness: 200, damping: 20, delay: i * 0.08 }}
              >
                <motion.span
                  className={`relative z-10 grid h-12 w-12 shrink-0 place-items-center rounded-2xl border-[2.5px] border-[var(--win-line)] transition-colors duration-300 ${done ? 'bg-lime text-charcoal' : 'bg-[var(--stage-idle)] text-[var(--dm-ink)]'}`}
                  animate={done && !reduce ? { scale: [1, 1.22, 1], rotate: [0, -6, 0] } : { scale: current ? 1.08 : 1 }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                >
                  {done ? <DrawnCheck key="d" /> : <Icon size={22} />}
                  {current && (
                    <>
                      <span aria-hidden className="absolute -inset-1.5 rounded-[1.2rem] border-2 border-lime/80 motion-safe:animate-ping" />
                      <span aria-hidden className="absolute -inset-2 rounded-[1.3rem] border-2 border-dashed border-lime/60 motion-safe:animate-[spin_6s_linear_infinite]" />
                    </>
                  )}
                </motion.span>
                <div>
                  <p className="font-extrabold text-[var(--dm-ink)]">{s.label}</p>
                  <p className="text-xs font-bold text-[var(--dm-soft)]">{s.note}</p>
                </div>
              </motion.li>
            );
          })}
        </ol>
        <RocketLaunch
          trigger={launches}
          onFlightChange={(up) => {
            rocketUp.current = up;
          }}
          className="mx-auto w-28 shrink-0 md:mx-0"
        />
      </div>

      {/* a one-line run log */}
      <div className="relative mt-6 flex h-10 items-center overflow-hidden rounded-xl border-2 border-[var(--win-line)] bg-[var(--win-bar)] px-4 font-mono text-sm text-[var(--dm-soft)]" aria-live="off">
        <span className="mr-2 text-[var(--term-prompt)]">$</span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={active}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="truncate"
          >
            {active === 0 ? 'waiting for a push…' : `✓ ${stages[Math.min(active, n) - 1].log}`}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}

const pillars = [
  { icon: Cloud, title: 'Cloud security', text: 'AWS EC2, S3 and IAM, kept tidy and safe with least privilege.', tone: 'var(--sky)' },
  { icon: ShieldCheck, title: 'DevSecOps', text: 'Security checks inside CI/CD, so a safe release is the default.', tone: 'var(--lime)' },
  { icon: TerminalSquare, title: 'Automation', text: 'Linux, Python and GitHub Actions for the repetitive parts.', tone: 'var(--pink)' },
  { icon: GraduationCap, title: 'Always learning', text: 'MS in AI & Cyber Security at IIT Patna. Top 1% on TryHackMe.', tone: 'var(--lav)' },
];

function Pillars() {
  return (
    <ul className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {pillars.map(({ icon: I, title, text, tone }, i) => (
        <motion.li
          key={title}
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          whileHover={{ scale: 1.03 }}
          transition={{ type: 'spring', stiffness: 220, damping: 20, delay: i * 0.08 }}
          className="rounded-2xl border-[2.5px] border-[var(--win-line)] bg-[var(--win-bg)] p-5 shadow-[5px_5px_0_var(--shadow)] backdrop-blur"
        >
          <motion.span
            className="grid h-11 w-11 place-items-center rounded-xl border-2 border-[var(--win-line)] text-charcoal"
            style={{ background: tone }}
            whileHover={{ rotate: [0, -10, 8, 0], scale: 1.1 }}
            transition={{ duration: 0.5 }}
          >
            <I size={22} />
          </motion.span>
          <h3 className="mt-4 text-lg font-extrabold text-[var(--dm-ink)]">{title}</h3>
          <p className="mt-1 text-[0.95rem] font-semibold leading-relaxed text-[var(--dm-soft)]">{text}</p>
        </motion.li>
      ))}
    </ul>
  );
}

export function DevMode() {
  return (
    <section id="devmode" aria-labelledby="dev-title" className="section relative overflow-clip bg-[var(--dm-bg)] text-[var(--dm-ink)] transition-colors duration-500">
      <BgVideo src="/media/sakura-night.mp4" fallback={nightFallback} />
      <div aria-hidden className="absolute inset-0 transition-colors duration-500" style={{ background: 'linear-gradient(180deg, var(--dm-veil-strong), var(--dm-veil) 45%, var(--dm-veil-strong) 86%, var(--dm-end) 100%)' }} />
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden">
        {[
          ['8%', '62%', '0s'],
          ['14%', '90%', '-2.4s'],
          ['32%', '78%', '-4.8s'],
          ['48%', '55%', '-1.2s'],
        ].map(([top, left, delay]) => (
          <span key={top + left} className="shooting-star" style={{ top, left, animationDelay: delay }} />
        ))}
        {['{ }', '</>', '$_', '#!', '::', '&&', '=>', '[ ]', '//', '0x'].map((g, i) => (
          <span
            key={g}
            className="code-float"
            style={{ left: `${6 + i * 9.5}%`, animationDelay: `${-i * 1.6}s`, fontSize: `${14 + (i % 3) * 6}px`, color: ['#A6FF00', '#FF6FB1', '#00A6FF', '#8C5CFF'][i % 4] }}
          >
            {g}
          </span>
        ))}
      </div>
      <Divider color="var(--s-about-b)" variant="wave" />
      <div className="container-x relative">
        <SectionHeading eyebrow="dev mode: on" title="HOW I ACTUALLY WORK" highlight="WORK" id="dev-title" />
        <Pillars />
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_13.75rem]">
          <Pipeline />
          <Polaroid
            src={nightOwl}
            alt="Anime-style boy in a hoodie, seen from behind, coding at night with city lights outside his window"
            caption="3am debugging energy"
            tilt={4}
            tape="var(--sky)"
            className="mx-auto w-[min(13.75rem,62vw)]"
          />
        </div>
        <div className="mt-10 flex flex-wrap items-end justify-center gap-6 sm:gap-10">
          <AnimeSticker name="git-flow" caption="branch → PR → merge, no cap" size="h-20 w-44" tilt={-3} card />
          <AnimeSticker name="server-run" caption="uptime era" size="h-24 w-24" tilt={4} card delay={0.1} />
          <AnimeSticker name="cloud-security" caption="cloud, but make it secure" size="h-24 w-24" tilt={-4} card delay={0.2} />
          <AnimeSticker name="ninja-a" caption="hack the planet (legally)" size="h-24 w-24" tilt={3} card delay={0.3} />
          <AnimeSticker name="shiba-shark" caption="certified chill" size="h-24 w-24" tilt={-2} card delay={0.4} />
        </div>
      </div>
    </section>
  );
}
