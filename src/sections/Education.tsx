import { motion } from 'motion/react';
import { BookOpen, CalendarDays, GraduationCap } from 'lucide-react';
import { education, site } from '../data/profile';
import { SectionHeading } from '../components/SectionHeading';
import { Reveal } from '../components/Reveal';
import { Polaroid } from '../components/Avatar';
import readingBoy from '../assets/images/education/reading-boy.webp';
import readingBoySmall from '../assets/images/education/reading-boy-sm.webp';
import library from '../assets/images/education/library.webp';
import librarySmall from '../assets/images/education/library-sm.webp';
import libraryBoy from '../assets/images/education/library-boy.webp';
import libraryBoySmall from '../assets/images/education/library-boy-sm.webp';
import bedroomChill from '../assets/images/education/bedroom-chill.webp';
import bedroomChillSmall from '../assets/images/education/bedroom-chill-sm.webp';
import rooftopLofi from '../assets/images/education/rooftop-lofi.webp';
import rooftopLofiSmall from '../assets/images/education/rooftop-lofi-sm.webp';
import catBreak from '../assets/images/education/cat-break.webp';
import catBreakSmall from '../assets/images/education/cat-break-sm.webp';
import headInClouds from '../assets/images/education/head-in-clouds.webp';
import headInCloudsSmall from '../assets/images/education/head-in-clouds-sm.webp';
import cometNight from '../assets/images/education/comet-night.webp';
import cometNightSmall from '../assets/images/education/comet-night-sm.webp';
import sunsetWalk from '../assets/images/education/sunset-walk.webp';
import sunsetWalkSmall from '../assets/images/education/sunset-walk-sm.webp';
import petHug from '../assets/images/education/pet-hug.webp';
import petHugSmall from '../assets/images/education/pet-hug-sm.webp';
import goldenHour from '../assets/images/education/golden-hour.webp';
import goldenHourSmall from '../assets/images/education/golden-hour-sm.webp';
import deskSetup from '../assets/images/education/desk-setup.webp';
import deskSetupSmall from '../assets/images/education/desk-setup-sm.webp';
import classroomBoys from '../assets/images/education/classroom-boys.webp';
import classroomBoysSmall from '../assets/images/education/classroom-boys-sm.webp';
import { Lottie } from '../components/Lottie';
import { Plus, Star } from '../components/Doodles';
import { AnimeSticker } from '../components/AnimeSticker';

// Anime-style learning scenes (Pixabay Content License), see README credits
const scrapbook = [
  {
    src: readingBoy,
    srcSet: `${readingBoySmall} 400w, ${readingBoy} 800w`,
    caption: 'first bench energy',
    alt: 'Anime-style boy smiling as he reads a big open book, with soft lights behind him',
    tape: 'var(--lime)',
    tilt: -3,
  },
  {
    src: library,
    srcSet: `${librarySmall} 400w, ${library} 720w`,
    caption: 'library arc unlocked',
    alt: 'Anime-style library with tall bookshelves and soft light',
    tape: 'var(--pink)',
    tilt: 2,
  },
  {
    src: libraryBoy,
    srcSet: `${libraryBoySmall} 400w, ${libraryBoy} 800w`,
    caption: 'chapter by chapter',
    alt: 'Anime-style male student with a backpack beside tall stacks of books in a sunny library',
    tape: 'var(--sky)',
    tilt: -2,
  },
  {
    src: bedroomChill,
    srcSet: `${bedroomChillSmall} 400w, ${bedroomChill} 800w`,
    caption: 'chill mode: on',
    alt: 'Anime-style boy napping on his bed beside his books in warm evening light',
    tape: 'var(--lav)',
    tilt: 3,
  },
  {
    src: classroomBoys,
    srcSet: `${classroomBoysSmall} 400w, ${classroomBoys} 800w`,
    caption: 'backbencher chill',
    alt: 'Anime-style boys relaxed at their desks in a sunlit classroom, writing in their notebooks',
    tape: 'var(--light-blue)',
    tilt: 2,
  },
  {
    src: rooftopLofi,
    srcSet: `${rooftopLofiSmall} 400w, ${rooftopLofi} 800w`,
    caption: 'lo-fi + city lights = flow',
    alt: 'Anime-style young man in an orange hoodie sitting on a rooftop above a glowing city at sunset',
    tape: 'var(--coral)',
    tilt: -2,
  },
  {
    src: catBreak,
    srcSet: `${catBreakSmall} 400w, ${catBreak} 800w`,
    caption: 'cat break approved',
    alt: 'Anime-style boy glancing over his shoulder with a ginger and white cat on a sunny street',
    tape: 'var(--lime)',
    tilt: -2,
  },
  {
    src: headInClouds,
    srcSet: `${headInCloudsSmall} 400w, ${headInClouds} 722w`,
    caption: 'head in the clouds',
    alt: 'Anime-style student with a backpack gazing up at tall clouds in a bright blue sky',
    tape: 'var(--pink)',
    tilt: 3,
  },
  {
    src: cometNight,
    srcSet: `${cometNightSmall} 400w, ${cometNight} 719w`,
    caption: 'dreaming big',
    alt: 'Anime-style boy on a hilltop watching a comet cross a starry sky above city lights',
    tape: 'var(--sky)',
    tilt: -3,
  },
  {
    src: sunsetWalk,
    srcSet: `${sunsetWalkSmall} 400w, ${sunsetWalk} 800w`,
    caption: 'slow walk, clear mind',
    alt: 'Anime-style boy walking across still water toward a pastel sunset',
    tape: 'var(--lav)',
    tilt: 2,
  },
  {
    src: petHug,
    srcSet: `${petHugSmall} 400w, ${petHug} 800w`,
    caption: 'pet therapy hour',
    alt: 'Anime-style boy smiling as he hugs a fluffy dog',
    tape: 'var(--light-blue)',
    tilt: -2,
  },
  {
    src: goldenHour,
    srcSet: `${goldenHourSmall} 400w, ${goldenHour} 800w`,
    caption: 'golden hour reset',
    alt: 'Anime-style boy looking back against a warm sunset sky',
    tape: 'var(--coral)',
    tilt: 3,
  },
];

export function Education() {
  return (
    <section id="education" aria-labelledby="edu-title" className="section bg-tint">
      <Plus className="absolute left-[4%] top-20 hidden h-7 w-7 text-purple lg:block" />
      <AnimeSticker name="panda-sleep" caption="5 more mins of lecture" className="absolute right-[3%] top-16 z-10 hidden min-[1700px]:block" size="h-20 w-24" tilt={-4} />
      <div className="container-x">
        <SectionHeading eyebrow="school days & beyond" title={education.heading} highlight="NEVER" id="edu-title" />

        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] [&>*]:min-w-0">
          <Reveal x={-30} y={0} className="relative mx-auto w-full max-w-md pt-6">
            <Polaroid
              className="relative z-10"
              src={deskSetup}
              srcSet={`${deskSetupSmall} 640w, ${deskSetup} 1280w`}
              sizes="(min-width: 1800px) 28vw, (min-width: 480px) 448px, 90vw"
              alt="Anime-style male student at a desk full of screens and speakers, looking back over his shoulder"
              aspect="16 / 11"
              imgClass="object-[42%_50%]"
              tilt={-2}
              caption="forever a student"
              tape="var(--sky)"
            />
            {/* stickers sit on the top corners, never over the picture */}
            <div className="lottie-card absolute -left-3 -top-3 z-20 h-20 w-20 overflow-hidden rounded-full border-[2.5px] border-border shadow-[3px_3px_0_var(--shadow)] sm:-left-8 sm:-top-6 sm:h-24 sm:w-24">
              <Lottie name="kawaii-hi" className="h-full w-full scale-125" />
            </div>
            <motion.span
              aria-hidden
              className="absolute -right-3 -top-3 z-20 grid h-16 w-16 place-items-center rounded-full border-[2.5px] border-border bg-lime text-charcoal shadow-[3px_3px_0_var(--shadow)] sm:-right-6 sm:-top-5"
              animate={{ rotate: [0, -10, 0, 10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <GraduationCap size={30} strokeWidth={2.3} />
            </motion.span>
          </Reveal>

          <ol className="relative space-y-8 before:absolute before:bottom-6 before:left-[1.45rem] before:top-6 before:w-0 before:border-l-[3px] before:border-dashed before:border-border/40">
            {education.items.map((e, i) => (
              <li key={e.school} className="relative pl-14 sm:pl-16">
                <motion.span
                  aria-hidden
                  className="absolute left-0 top-5 grid h-12 w-12 place-items-center rounded-full border-[2.5px] border-border text-charcoal"
                  style={{ background: e.color }}
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true }}
                  transition={{
                    type: 'spring',
                    stiffness: 300,
                    damping: 14,
                    delay: i * 0.15,
                  }}
                >
                  {i === 0 ? <Star className="h-6 w-6 text-white" /> : <GraduationCap size={22} />}
                </motion.span>
                <Reveal delay={i * 0.12} x={30} y={0}>
                  <article
                    className="sticker p-5 sm:p-6 md:p-7"
                    style={{
                      background: `color-mix(in srgb, ${e.color} 28%, var(--surface))`,
                    }}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      {i === 0 && <span className="chip !bg-lime !text-charcoal">Now</span>}
                      {e.mode && <span className="chip">{e.mode}</span>}
                      {e.grade && site.show.cgpa && <span className="chip !bg-pink !text-charcoal">{e.grade}</span>}
                    </div>
                    <h3 className="display mt-3 text-[1.45rem] leading-tight md:text-[1.7rem]">{e.school}</h3>
                    <p className="mt-1 text-lg font-extrabold text-purple [[data-theme=dark]_&]:text-lime">{e.degree}</p>
                    <p className="mt-2 flex items-center gap-1.5 text-sm font-bold text-ink-soft">
                      <CalendarDays size={15} /> {e.period}
                    </p>
                    <div className="mt-4">
                      <p className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-ink-soft">
                        <BookOpen size={14} /> Coursework
                      </p>
                      <ul className="flex flex-wrap gap-2">
                        {e.coursework.map((c) => (
                          <li key={c} className="chip !text-[0.78rem]">
                            {c}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>

        {/* study scrapbook: anime learning scenes */}
        <div className="mt-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">study scrapbook</p>
              <h3 className="display mt-1 text-2xl md:text-3xl">Moods of a lifelong learner</h3>
            </div>
            <p className="max-w-sm font-hand text-xl font-bold text-ink-soft">every chapter, one page at a time</p>
          </div>
          <ul className="flex flex-wrap justify-center gap-x-5 gap-y-8">
            {scrapbook.map((p, i) => (
              <motion.li
                key={p.caption}
                className="w-[calc(50%-0.625rem)] sm:w-[calc(33.333%-0.84rem)] lg:w-[calc(25%-0.94rem)]"
                initial={{ opacity: 0, y: 40, rotate: 0 }}
                whileInView={{ opacity: 1, y: 0, rotate: p.tilt }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{
                  type: 'spring',
                  stiffness: 160,
                  damping: 18,
                  delay: (i % 4) * 0.08,
                }}
              >
                <Polaroid
                  src={p.src}
                  srcSet={p.srcSet}
                  sizes="(min-width: 1800px) 17vw, (min-width: 1024px) 240px, (min-width: 640px) 30vw, 44vw"
                  alt={p.alt}
                  caption={p.caption}
                  aspect="4 / 3.2"
                 
                  tilt={0}
                  tape={p.tape}
                  className="mx-auto w-full max-w-[16.25rem] hover:!scale-[1.05]"
                />
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
