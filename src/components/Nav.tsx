import { useEffect, useMemo, useState } from 'react';
import { makeTapCounter } from '../hooks/powerUp';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { nav } from '../data/profile';
import { useActiveSection } from '../hooks/useActiveSection';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { lockScroll, scrollToId } from '../hooks/smoothScroll';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';
import { Sparkle } from './Doodles';

const ids = nav.map((n) => n.id);

export function Nav() {
  const active = useActiveSection(ids);
  const { scrollY } = useScroll();
  const [compact, setCompact] = useState(false);
  const [open, setOpen] = useState(false);
  // five quick taps on the logo: secret power-up mode (hooks/powerUp.ts)
  const tap = useMemo(() => makeTapCounter(), []);

  useMotionValueEvent(scrollY, 'change', (y) => setCompact(y > 40));

  // the menu is hidden from 80rem up: close it there, or the page stays scroll-locked
  const wide = useMediaQuery('(min-width: 80rem)');
  useEffect(() => {
    if (wide) setOpen(false);
  }, [wide]);

  useEffect(() => {
    lockScroll(open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const go = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    setOpen(false);
    // let the menu start closing before the page moves
    setTimeout(() => scrollToId(id), open ? 220 : 0);
  };

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-2 transition-[padding] duration-300 sm:px-3" style={{ paddingTop: compact ? 10 : 18 }}>
        <nav
          aria-label="Main"
          className={`pointer-events-auto flex w-full max-w-[77.5rem] items-center justify-between gap-3 rounded-full border-2 transition-all duration-300 ${
            compact || open
              ? 'border-border bg-surface/85 px-3 py-1.5 shadow-[4px_4px_0_var(--shadow)] backdrop-blur-md md:px-5'
              : 'border-transparent bg-transparent px-2 py-2 md:px-4'
          }`}
        >
          <a
            href="#home"
            onClick={(e) => {
              if (tap()) e.preventDefault();
              else go(e, 'home');
            }} className="shrink-0 px-1 text-ink sm:px-2" aria-label="SATYAM. Back to top">
            <Logo />
          </a>

          <ul className="hidden items-center gap-0.5 xl:flex">
            {nav.map((n) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  onClick={(e) => go(e, n.id)}
                  aria-current={active === n.id ? 'true' : undefined}
                  className={`relative block rounded-full px-3 py-1.5 text-[0.86rem] font-extrabold transition-colors ${active === n.id ? 'text-charcoal' : 'text-ink hover:text-purple'}`}
                >
                  {active === n.id && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full border-2 border-border bg-lime"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative">{n.label}</span>
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <ThemeToggle />
            <button
              type="button"
              className="grid h-10 w-10 place-items-center rounded-full border-2 border-border bg-lime text-charcoal xl:hidden"
              onClick={() => {
                setOpen((o) => !o);
              }}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
            >
              {open ? <X size={20} strokeWidth={3} /> : <Menu size={20} strokeWidth={3} />}
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-0 z-40 overflow-y-auto bg-blue px-6 pb-10 pt-28 xl:hidden"
            initial={{ clipPath: 'circle(0% at 92% 6%)' }}
            animate={{ clipPath: 'circle(150% at 92% 6%)' }}
            exit={{ clipPath: 'circle(0% at 92% 6%)' }}
            transition={{ duration: 0.5, ease: [0.7, 0, 0.2, 1] }}
            data-lenis-prevent
          >
            <Sparkle className="absolute right-10 top-28 h-10 w-10 text-lime motion-safe:animate-wiggle" />
            <ul className="mx-auto flex max-w-md flex-col gap-2">
              {nav.map((n, i) => (
                <motion.li key={n.id} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 + i * 0.04 }}>
                  <a
                    href={`#${n.id}`}
                    onClick={(e) => go(e, n.id)}
                    aria-current={active === n.id ? 'true' : undefined}
                    className={`display flex items-center justify-between rounded-2xl border-2 px-5 py-3 text-2xl transition-colors ${
                      active === n.id ? 'border-border bg-lime text-charcoal shadow-[4px_4px_0_var(--shadow)]' : 'border-transparent text-ink hover:border-border hover:bg-surface'
                    }`}
                  >
                    {n.label}
                    <span className="font-hand text-xl font-bold opacity-60">0{i + 1}</span>
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
