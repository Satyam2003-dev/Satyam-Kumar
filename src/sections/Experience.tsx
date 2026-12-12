import { useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { BadgeCheck, Briefcase, Building2, CalendarDays, ChevronDown, MapPin, Rocket, ShieldCheck } from 'lucide-react';
import { experience, type Role } from '../data/profile';
import { SectionHeading } from '../components/SectionHeading';
import { Reveal } from '../components/Reveal';
import { AvatarBadge } from '../components/Avatar';
import { Arrow, Sparkle, Spiral, Star } from '../components/Doodles';
import { Divider } from '../components/Divider';
import journeyRoad from '../assets/images/scenes/village.webp';
import { AnimeSticker } from '../components/AnimeSticker';

function Milestone({ role, index }: { role: Role; index: number }) {
  const [open, setOpen] = useState(index === 0);
  const Icon = index === 0 ? ShieldCheck : Rocket;
  const first = role.points.slice(0, 3);
  const rest = role.points.slice(3);
  const listId = `role-${index}-more`;

  return (
    <li className="relative pl-16 md:pl-24">
      {/* milestone node */}
      <motion.span
        aria-hidden
        className="absolute left-0 top-2 grid h-12 w-12 place-items-center rounded-2xl border-[2.5px] border-border text-charcoal shadow-[3px_3px_0_var(--shadow)] md:left-[1.1rem]"
        style={{ background: role.color }}
        initial={{ scale: 0, rotate: -45 }}
        whileInView={{ scale: 1, rotate: index === 0 ? -6 : 6 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ type: 'spring', stiffness: 300, damping: 15 }}
      >
        <Icon size={22} strokeWidth={2.5} />
      </motion.span>

      <Reveal x={30} y={0}>
        <article className="sticker relative p-6 md:p-8">
          <span aria-hidden className="absolute -top-3 right-8 h-6 w-20 rotate-3 rounded-sm" style={{ background: role.color, opacity: 0.9 }} />
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="display text-2xl md:text-3xl">{role.title}</h4>
            {role.badge && (
              <span className="chip !bg-lime !text-charcoal">
                <BadgeCheck size={14} /> {role.badge}
              </span>
            )}
          </div>
          <p className="mt-2 flex items-center gap-2 text-sm font-bold text-ink-soft">
            <CalendarDays size={16} /> {role.period}
          </p>

          <ul className="mt-5 space-y-2.5">
            {first.map((p) => (
              <li key={p} className="flex gap-3">
                <Sparkle className="mt-1.5 h-4 w-4 shrink-0 text-purple [[data-theme=dark]_&]:text-lime" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
          <AnimatePresence initial={false}>
            {open && (
              <motion.ul
                id={listId}
                className="space-y-2.5 overflow-hidden"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
              >
                {rest.map((p) => (
                  <li key={p} className="flex gap-3 first:mt-2.5">
                    <Sparkle className="mt-1.5 h-4 w-4 shrink-0 text-purple [[data-theme=dark]_&]:text-lime" />
                    <span>{p}</span>
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
          {rest.length > 0 && (
            <button
              type="button"
              className="mt-5 inline-flex items-center gap-1.5 rounded-full border-2 border-border px-4 py-1.5 text-sm font-extrabold transition-colors hover:bg-lime hover:text-charcoal"
              aria-expanded={open}
              aria-controls={listId}
              onClick={() => {
                setOpen((o) => !o);
              }}
            >
              {open ? 'Show less' : `Show ${rest.length} more`}
              <ChevronDown size={16} className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
            </button>
          )}
        </article>
      </Reveal>
    </li>
  );
}

export function Experience() {
  const line = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: line, offset: ['start 75%', 'end 55%'] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <section id="experience" aria-labelledby="exp-title" className="section bg-lavbg">
      <Divider color="var(--dm-end)" variant="wave" />
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <img src={journeyRoad} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover opacity-30 [mask-image:linear-gradient(180deg,transparent,black_20%,black_70%,transparent)]" />
        <div className="absolute inset-0 bg-lavbg/70 [mask-image:linear-gradient(180deg,transparent,black_16%,black_84%,transparent)]" />
      </div>
      <Spiral className="absolute right-[6%] top-20 hidden h-16 w-16 text-purple opacity-60 md:block" />
      <Star className="absolute left-[8%] top-40 hidden h-8 w-8 text-lime md:block motion-safe:animate-wiggle" />
      <div className="container-x relative max-w-[61.25rem]">
        <SectionHeading eyebrow="where I've been" title={experience.heading} highlight="JOURNEY" id="exp-title" />

        {/* current role */}
        <Reveal className="relative mb-10">
          <motion.article
            className="sticker relative overflow-hidden p-6 md:p-8"
            style={{ background: 'color-mix(in srgb, var(--lime) 22%, var(--surface))' }}
          >
            <span aria-hidden className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-lime/40 blur-2xl" />
            <span aria-hidden className="card-shine pointer-events-none absolute inset-y-0 -left-1/3 w-1/4 -skew-x-12 bg-gradient-to-r from-transparent via-white/45 to-transparent motion-reduce:hidden" />
            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border-[2.5px] border-border bg-lime text-charcoal shadow-[3px_3px_0_var(--shadow)]">
                <Briefcase size={30} strokeWidth={2.3} />
              </span>
              <div className="flex-1">
                <p className="inline-flex items-center gap-2 rounded-full border-2 border-border bg-surface px-3 py-0.5 text-xs font-extrabold uppercase tracking-widest">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-lime opacity-75 motion-safe:animate-ping" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#5fae1c]" />
                  </span>
                  Currently working here
                </p>
                <h3 className="display mt-2 text-2xl md:text-[2rem]">{experience.current.title}</h3>
                <p className="mt-1 text-lg font-extrabold text-purple [[data-theme=dark]_&]:text-lime">{experience.current.company}</p>
                <p className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-sm font-bold text-ink-soft">
                  {experience.current.location && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin size={15} /> {experience.current.location}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays size={15} /> {experience.current.period}
                  </span>
                </p>
                {experience.current.points.length > 0 && (
                  <ul className="mt-4 space-y-2">
                    {experience.current.points.map((p) => (
                      <li key={p} className="flex gap-3">
                        <Sparkle className="mt-1.5 h-4 w-4 shrink-0 text-purple [[data-theme=dark]_&]:text-lime" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <AnimeSticker name="rocket-laptop" caption="new chapter unlocked" size="h-24 w-32" tilt={-4} />
            </div>
          </motion.article>
        </Reveal>
        <p className="mb-6 font-hand text-2xl font-bold text-ink-soft">before that ↓</p>

        <Reveal className="sticker relative mb-14 flex flex-col gap-4 bg-surface p-6 sm:flex-row sm:items-center md:p-7">
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border-[2.5px] border-border bg-sky text-charcoal">
            <Building2 size={30} strokeWidth={2.3} />
          </span>
          <div className="flex-1">
            <h3 className="display text-2xl md:text-[1.75rem]">{experience.company}</h3>
            <p className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-sm font-bold text-ink-soft">
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={15} /> {experience.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays size={15} /> {experience.period}
              </span>
            </p>
          </div>
          <p className="font-hand text-2xl font-bold text-purple [[data-theme=dark]_&]:text-lime">intern → engineer!</p>
          <AnimeSticker name="astronaut-boy" caption="career speedrun" className="absolute -right-4 -top-20 hidden md:block" size="h-24 w-24" tilt={6} />
        </Reveal>

        <div ref={line} className="relative">
          {/* track + animated progress */}
          <div aria-hidden className="absolute bottom-4 left-[1.42rem] top-4 w-1.5 rounded-full bg-border/15 md:left-[2.5rem]" />
          <motion.div
            aria-hidden
            className="absolute bottom-4 left-[1.42rem] top-4 w-1.5 origin-top rounded-full md:left-[2.5rem]"
            style={{ scaleY: progress, background: 'linear-gradient(var(--purple), var(--sky), var(--lime))' }}
          />
          <ol className="space-y-12">
            {experience.roles.map((r, i) => (
              <Milestone key={r.title} role={r} index={i} />
            ))}
          </ol>
        </div>

        <div className="mt-10 flex items-end justify-end gap-2 pr-2">
          <p className="mb-10 rotate-[-4deg] font-hand text-2xl font-bold text-ink-soft">…and the journey continues</p>
          <Arrow className="mb-6 h-12 w-14 -scale-x-100 rotate-[40deg] text-ink-soft" />
          <AvatarBadge size="h-24 w-24 md:h-28 md:w-28" ring="var(--sky)" sticker="" className="motion-safe:animate-float" alt="" />
        </div>
      </div>
    </section>
  );
}
