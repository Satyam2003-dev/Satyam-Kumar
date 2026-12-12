import { motion } from 'motion/react';
import { ArrowUp, MapPin, Shield } from 'lucide-react';
import { Github, Linkedin, Medium, Pexels, Unsplash } from '../components/BrandIcons';
import { footer, site } from '../data/profile';
import { Logo } from '../components/Logo';
import sunset from '../assets/images/scenes/sunset-drive.webp';
import { Polaroid } from '../components/Avatar';
import { Heart, Sparkle, Squiggle, Star } from '../components/Doodles';
import { scrollToId } from '../hooks/smoothScroll';
import { AnimeSticker } from '../components/AnimeSticker';

export function Footer() {
  const links = [
    site.links.github && {
      href: site.links.github,
      label: 'GitHub',
      icon: Github,
    },
    site.links.linkedin && {
      href: site.links.linkedin,
      label: 'LinkedIn',
      icon: Linkedin,
    },
    { href: site.links.tryhackme, label: 'TryHackMe', icon: Shield },
    { href: site.links.medium, label: 'Medium', icon: Medium },
    { href: site.links.unsplash, label: 'Unsplash', icon: Unsplash },
    { href: site.links.pexels, label: 'Pexels', icon: Pexels },
  ].filter(Boolean) as {
    href: string;
    label: string;
    icon: React.ComponentType<{ size?: number }>;
  }[];

  return (
    <footer className="band relative overflow-clip pt-20">
      {/* wavy top edge */}
      <svg aria-hidden viewBox="0 0 1440 60" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-10 w-full -translate-y-[1px]">
        <path d="M0 0 H1440 V20 C1320 60 1200 0 1080 24 C960 48 840 4 720 26 C600 48 480 2 360 26 C240 50 120 6 0 30 Z" fill="var(--bg-lav)" />
      </svg>
      <img src={sunset} alt="" aria-hidden loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover opacity-40 [[data-theme=dark]_&]:opacity-25" />
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(180deg, var(--band-bg), var(--band-veil) 45%, var(--band-bg))',
        }}
      />
      <div aria-hidden className="dot-grid absolute inset-0 opacity-30" />
      <Star className="absolute left-[7%] top-24 h-8 w-8 text-lime motion-safe:animate-wiggle" />
      <Sparkle className="absolute right-[9%] top-32 h-7 w-7 text-pink motion-safe:animate-float" />

      <div className="container-x relative grid items-center gap-10 pb-10 md:grid-cols-[auto_1fr]">
        <motion.div
          className="relative mx-auto w-40 md:w-48"
          initial={{ y: 60, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ type: 'spring', stiffness: 140, damping: 16 }}
        >
          <Polaroid crop="bust" aspect="696 / 560" tilt={-4} caption="bye bye!" tape="var(--pink)" alt="Satyam waving goodbye" />
        </motion.div>

        <div className="text-center md:text-left">
          <h2 className="display text-[clamp(1.8rem,4.6vw,3.4rem)] leading-tight">{footer.heading}</h2>
          <Squiggle className="mx-auto mt-3 h-5 w-48 text-lime md:mx-0" />
          <p className="mt-4 font-hand text-3xl font-bold text-[var(--hand-accent)]">{footer.subtitle}</p>
          <div className="mt-5 flex justify-center md:justify-start">
            <AnimeSticker name="happy-dog" caption="ty for visiting, bestie" size="h-24 w-24" tilt={-3} card />
          </div>
        </div>
      </div>

      <div className="container-x relative">
        <div className="flex flex-col items-center justify-between gap-6 border-t-2 border-dashed border-border/25 py-8 md:flex-row">
          <div className="flex flex-col items-center gap-2 text-ink md:items-start">
            <Logo />
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-ink-soft">
              <MapPin size={15} /> {site.location}
            </span>
          </div>
          <ul className="flex flex-wrap justify-center gap-3">
            {links.map(({ href, label, icon: I }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noreferrer" className="chip !bg-surface transition-colors hover:!bg-lime hover:!text-charcoal">
                  <I size={15} /> {label}
                </a>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="btn btn-lime"
            onClick={() => {
              scrollToId('home');
            }}
          >
            Back to top <ArrowUp size={17} />
          </button>
        </div>
        <p className="flex flex-wrap items-center justify-center gap-1.5 pb-8 text-center text-xs font-bold text-ink-soft">
          © {new Date().getFullYear()} {site.name} · {site.tagline}
          <Heart className="h-3.5 w-3.5 text-pink" />
        </p>
        <p className="-mt-5 pb-8 text-center font-mono text-[0.7rem] font-bold text-ink-soft opacity-70">psst: ↑ ↑ ↓ ↓ ← → ← → B A, or tap the logo 5 times</p>
      </div>
    </footer>
  );
}
