import { useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { skillCategories, skills, type SkillCategory } from '../data/profile';
import { SectionHeading } from '../components/SectionHeading';
import { Reveal } from '../components/Reveal';
import { AvatarOrbit } from '../components/Avatar';
import { TechIcon } from '../components/TechIcon';
import { Arrow, Plus, Squiggle } from '../components/Doodles';
import { Divider } from '../components/Divider';
import { AnimeSticker } from '../components/AnimeSticker';

const colorOf = (c: SkillCategory) => skillCategories.find((s) => s.id === c)?.color ?? 'var(--surface)';

export function Skills() {
  const [filter, setFilter] = useState<SkillCategory | 'all'>('all');
  const shown = skills.filter((s) => filter === 'all' || s.category === filter);

  return (
    <section id="skills" aria-labelledby="skills-title" className="section bg-bg">
      <Divider color="var(--bg-lav)" variant="scallop" />
      <Plus className="absolute left-[10%] top-28 hidden h-6 w-6 text-coral lg:block" />
      <Squiggle className="absolute -right-6 top-40 hidden h-6 w-40 text-lav md:block" />
      <div className="container-x">
        <SectionHeading eyebrow="tools of the trade" title="MY TECH ARSENAL" highlight="ARSENAL" id="skills-title" />

        <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] [&>*]:min-w-0">
          <Reveal className="relative mx-auto w-full max-w-sm lg:sticky lg:top-28">
            <AvatarOrbit />
            <p className="mt-2 hidden text-center font-hand text-2xl font-bold text-ink-soft sm:block">tap my face ✦ hover a tile for a note</p>
            <Arrow className="absolute -right-6 bottom-6 hidden h-14 w-16 -rotate-[30deg] text-ink-soft lg:block" />
            <div className="mt-6 flex items-end justify-center gap-4">
              <AnimeSticker name="ninja-b" caption="stealth mode: least privilege" size="h-24 w-24" tilt={-4} />
              <AnimeSticker name="dog-typing" caption="debugging era" size="h-20 w-28" tilt={4} delay={0.15} />
            </div>
          </Reveal>

          <div>
            {/* filters */}
            <LayoutGroup id="skill-filter">
              <div role="toolbar" aria-label="Filter skills by category" className="mb-8 flex flex-wrap gap-2">
                {skillCategories.map((c) => {
                  const on = filter === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => {
                        setFilter(c.id);
                      }}
                      className={`relative rounded-full border-2 border-border px-4 py-2 text-sm font-extrabold transition-colors ${on ? 'text-charcoal' : 'bg-surface text-ink hover:-translate-y-0.5'}`}
                    >
                      {on && (
                        <motion.span
                          layoutId="filter-pill"
                          className="absolute inset-0 rounded-full shadow-[3px_3px_0_var(--shadow)]"
                          style={{ background: c.id === 'all' ? 'var(--lime)' : c.color }}
                          transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                        />
                      )}
                      <span className="relative">{c.label}</span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>

            {/* tiles */}
            <motion.ul layout className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4" aria-live="polite">
              <AnimatePresence mode="popLayout">
                {shown.map((s, i) => {
                  const tipId = `tip-${s.icon}`;
                  return (
                    <motion.li
                      key={s.name}
                      layout
                      initial={{ opacity: 0, scale: 0.6, rotate: -8 }}
                      animate={{ opacity: 1, scale: 1, rotate: i % 2 ? 2 : -2 }}
                      exit={{ opacity: 0, scale: 0.6 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 22, delay: Math.min(i * 0.03, 0.3) }}
                      whileHover={{ rotate: 0, y: -8, scale: 1.04 }}
                      className="group relative"
                    >
                      <div
                        tabIndex={0}
                        aria-describedby={tipId}
                        className="sticker-sm tint flex h-full flex-col items-center gap-3 px-3 py-5 text-center outline-none focus-visible:ring-4 focus-visible:ring-purple"
                        style={{ ['--tint' as string]: colorOf(s.category) }}
                      >
                        {/* the wrapper dodges the mouse; the tile inside keeps its own float and spin */}
                        <span data-repel="0.45" className="block">
                        <span
                          className="grid h-16 w-16 place-items-center rounded-2xl border-[2.5px] border-[#25354D] bg-white transition-transform duration-500 group-hover:rotate-[360deg] motion-safe:animate-float-slow"
                          style={{ animationDelay: `${-i * 0.7}s` }}
                        >
                          <TechIcon icon={s.icon} />
                        </span>
                        </span>
                        <span className="text-[0.95rem] font-extrabold leading-tight">{s.name}</span>
                        <span className="text-xs font-semibold leading-snug opacity-75 sm:hidden">{s.tip}</span>
                      </div>
                      <span
                        id={tipId}
                        role="tooltip"
                        className="pointer-events-none absolute -top-3 left-1/2 z-20 hidden w-max max-w-[11.25rem] sm:block -translate-x-1/2 -translate-y-full scale-90 rounded-xl border-2 border-[#25354D] bg-navy px-3 py-2 text-center text-xs font-bold text-white opacity-0 shadow-[3px_3px_0_#0b0d14] transition-[opacity,transform] duration-200 group-focus-within:scale-100 group-focus-within:opacity-100 group-hover:scale-100 group-hover:opacity-100"
                      >
                        {s.tip}
                        <span aria-hidden className="absolute -bottom-[7px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-[#25354D] bg-navy" />
                      </span>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </motion.ul>
          </div>
        </div>
      </div>
    </section>
  );
}
