import { useCallback, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, CalendarDays, Trophy, UserRound, Wrench } from 'lucide-react';
import { Github } from '../components/BrandIcons';
import { projects, site, type Project } from '../data/profile';
import { SectionHeading } from '../components/SectionHeading';
import { Reveal } from '../components/Reveal';
import { Polaroid } from '../components/Avatar';
import { ProjectCover } from '../components/ProjectCover';
import { Modal } from '../components/Modal';
import { Sparkle, Star } from '../components/Doodles';
import { AnimeSticker } from '../components/AnimeSticker';
import { useTilt } from '../hooks/useTilt';

function ProjectCard({ p, i, onOpen, cardRef, away }: { p: Project; i: number; onOpen: () => void; cardRef: (el: HTMLElement | null) => void; away: boolean }) {
  const tilt = useTilt<HTMLDivElement>();
  return (
    <div ref={tilt} className="tilt flex" style={{ ['--tilt' as string]: '2.5deg' }}>
    <motion.article
      ref={cardRef}
      // while its details are open the card has "become" the dialog, so it leaves its place empty
      style={{ visibility: away ? 'hidden' : undefined }}
      className="group sticker relative flex w-full flex-col overflow-hidden"
      initial={{ opacity: 0, y: 60, rotate: i ? 2 : -2 }}
      whileInView={{ opacity: 1, y: 0, rotate: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ type: 'spring', stiffness: 160, damping: 20, delay: i * 0.12 }}
      whileHover={{ scale: 1.03 }}
    >
      <div className="relative overflow-hidden border-b-[2.5px] border-border leading-[0]">
        <div className="transition-transform duration-700 ease-out group-hover:scale-[1.04]" role="img" aria-label={p.imageAlt}>
          <ProjectCover id={p.id} />
        </div>
        <span className="display absolute left-4 top-4 grid h-14 w-14 place-items-center rounded-2xl border-[2.5px] border-border text-2xl leading-none text-charcoal shadow-[3px_3px_0_var(--shadow)]" style={{ background: p.accent }}>
          {p.number}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6 md:p-7">
        <p className="flex items-center gap-1.5 text-sm font-bold text-ink-soft">
          <CalendarDays size={15} /> {p.duration}
        </p>
        <h3 className="display mt-2 text-[1.6rem] leading-tight md:text-[1.85rem]">{p.title}</h3>
        <p className="mt-3 text-ink-soft">{p.short}</p>
        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technologies">
          {p.tech.map((t) => (
            <li key={t} className="chip !bg-surface-2">
              {t}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap gap-3 pt-6">
          <button type="button" onClick={onOpen} className="btn btn-lime group/btn" aria-haspopup="dialog">
            View details
            <ArrowUpRight size={18} className="transition-transform group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />
          </button>
          {p.repo && (
            <a href={p.repo} target="_blank" rel="noreferrer" className="btn btn-ghost" aria-label={`${p.title} source code on GitHub`}>
              <Github size={18} /> Code
            </a>
          )}
        </div>
      </div>
      <span aria-hidden className="tilt-glare pointer-events-none absolute inset-0 z-10" />
    </motion.article>
    </div>
  );
}

function ProjectDetails({ p }: { p: Project }) {
  return (
    <div>
      <div className="border-b-[2.5px] border-border leading-[0]">
        <div role="img" aria-label={p.imageAlt} className="mx-auto max-w-[96dvh]">
          <ProjectCover id={p.id} />
        </div>
      </div>
      <div className="p-6 md:p-9">
        <span className="chip" style={{ background: p.accent, color: '#171922' }}>
          Project {p.number}
        </span>
        <h3 className="display mt-3 text-3xl leading-tight md:text-4xl">{p.title}</h3>
        <p className="mt-4 text-lg text-ink-soft">{p.description}</p>

        <dl className="mt-7 grid gap-4 sm:grid-cols-3">
          {[
            { icon: UserRound, label: 'Role', value: p.role },
            { icon: CalendarDays, label: 'Duration', value: p.duration },
            { icon: Wrench, label: 'Technologies', value: p.tech.join(', ') },
          ].map(({ icon: I, label, value }) => (
            <div key={label} className="rounded-2xl border-2 border-border bg-surface-2 p-4">
              <dt className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-ink-soft">
                <I size={14} /> {label}
              </dt>
              <dd className="mt-1.5 font-bold">{value}</dd>
            </div>
          ))}
        </dl>

        <h4 className="display mt-8 flex items-center gap-2 text-xl">
          <Trophy size={20} className="text-purple [[data-theme=dark]_&]:text-lime" /> Achievements
        </h4>
        <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {p.achievements.map((a, i) => (
            <motion.li key={a} className="flex gap-2.5" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.05 }}>
              <Sparkle className="mt-1.5 h-4 w-4 shrink-0 text-purple [[data-theme=dark]_&]:text-lime" />
              {a}
            </motion.li>
          ))}
        </ul>

        {p.repo && (
          <a href={p.repo} target="_blank" rel="noreferrer" className="btn btn-primary mt-8">
            <Github size={18} /> View repository
          </a>
        )}
      </div>
    </div>
  );
}

export function Projects() {
  const [open, setOpen] = useState<Project | null>(null);
  const close = useCallback(() => setOpen(null), []);
  // the dialog grows out of the card that opened it, and shrinks back into it on close
  const cards = useRef<Record<string, HTMLElement | null>>({});
  const last = useRef<Project | null>(null);
  const [away, setAway] = useState<string | null>(null);

  return (
    <section id="projects" aria-labelledby="projects-title" className="section band">
      <div aria-hidden className="dot-grid absolute inset-0 opacity-40" />
      <Star className="absolute left-[3%] top-20 hidden h-10 w-10 text-lime motion-safe:animate-wiggle xl:block" />
      <Sparkle className="absolute right-[8%] top-40 h-8 w-8 text-pink" />
      <AnimeSticker name="astronaut-dog" caption="built different" className="absolute left-[40%] top-24 z-10 hidden xl:block" size="h-24 w-24" tilt={-8} />
      <div className="container-x relative">
        <div className="grid items-end gap-6 lg:grid-cols-[1fr_auto]">
          <SectionHeading eyebrow="featured work" title="THINGS I'VE BUILT" highlight="BUILT" align="left" id="projects-title" />
          <Reveal className="mx-auto -mt-6 w-full max-w-[20rem] lg:mx-0 lg:-mt-0 lg:mb-10">
            <Polaroid crop="face" aspect="1 / 1" tilt={4} caption="the builder ✦" tape="var(--lav)" className="mx-auto w-[min(15rem,70vw)]" />
          </Reveal>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:gap-10">
          {projects.map((p, i) => (
            <ProjectCard
              key={p.id}
              p={p}
              i={i}
              cardRef={(el) => {
                cards.current[p.id] = el;
              }}
              away={away === p.id}
              onOpen={() => {
                last.current = p;
                setAway(p.id);
                setOpen(p);
              }}
            />
          ))}
        </div>
      </div>

      {/* more public work: one compact GitHub call-to-action */}
      <div className="container-x relative mt-14">
        <motion.a
          href={site.links.github}
          target="_blank"
          rel="noreferrer"
          aria-label="Other things I've tinkered with: all repositories on GitHub"
          className="group sticker flex flex-col items-center gap-5 p-6 text-center sm:flex-row sm:text-left md:p-7"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          whileHover={{ scale: 1.02 }}
        >
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-[2.5px] border-border bg-lime text-charcoal transition-transform duration-300 group-hover:rotate-12">
            <Github size={28} />
          </span>
          <span className="flex-1">
            <span className="eyebrow block">more on GitHub</span>
            <span className="display mt-1 block text-2xl md:text-3xl">Other things I've tinkered with</span>
          </span>
          <span className="btn btn-lime pointer-events-none">
            <Github size={18} /> View GitHub <ArrowUpRight size={18} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
          <AnimeSticker name="robot-fly" caption="AI arc unlocked" className="hidden lg:block" size="h-20 w-20" tilt={-6} />
        </motion.a>
      </div>

      <Modal
        open={open !== null}
        onClose={close}
        title={open?.title ?? 'Project details'}
        origin={() => (last.current ? cards.current[last.current.id] : null)}
        onClosed={() => setAway(null)}
      >
        {open && <ProjectDetails p={open} />}
      </Modal>
    </section>
  );
}
