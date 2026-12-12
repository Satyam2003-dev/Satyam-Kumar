import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useAnimate, useReducedMotion } from 'motion/react';

/** Cute anime-style rocket, drawn in SVG. The flame flickers via CSS. */
function RocketArt({ boost }: { boost: boolean }) {
  return (
    <svg viewBox="0 0 80 140" className="h-full w-full overflow-visible" aria-hidden>
      {/* flame */}
      <g className="rocket-flame" style={{ transformOrigin: '40px 104px', transform: `scaleY(${boost ? 1.9 : 1})`, transition: 'transform .25s' }}>
        <path d="M27 100 Q40 150 53 100 Z" fill="#FF6B57" />
        <path d="M32 100 Q40 134 48 100 Z" fill="#FFD23F" />
        <path d="M36 100 Q40 120 44 100 Z" fill="#fff" />
      </g>
      {/* fins */}
      <path d="M22 70 L6 98 L24 92 Z" fill="#6B35FF" stroke="#25354D" strokeWidth="3" strokeLinejoin="round" />
      <path d="M58 70 L74 98 L56 92 Z" fill="#6B35FF" stroke="#25354D" strokeWidth="3" strokeLinejoin="round" />
      {/* body */}
      <path d="M40 4 C62 22 64 62 58 100 L22 100 C16 62 18 22 40 4 Z" fill="#FAFBFD" stroke="#25354D" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M40 4 C50 12 56 22 58 32 L22 32 C24 22 30 12 40 4 Z" fill="#FF94C2" stroke="#25354D" strokeWidth="3" strokeLinejoin="round" />
      {/* window with a tiny shield */}
      <circle cx="40" cy="54" r="11" fill="#1FB2FF" stroke="#25354D" strokeWidth="3.5" />
      <path d="M40 47 L46 49.5 L46 54 Q46 59 40 61.5 Q34 59 34 54 L34 49.5 Z" fill="#B6FF1F" stroke="#25354D" strokeWidth="1.8" />
      <circle cx="44" cy="50" r="2.4" fill="#fff" opacity=".9" />
      {/* belly stripe + nozzle */}
      <path d="M21 82 L59 82" stroke="#25354D" strokeWidth="3" />
      <rect x="27" y="98" width="26" height="8" rx="3" fill="#25354D" />
      <path d="M30 20 Q34 14 38 12" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}

type Puff = { id: number; x: number; s: number };

/**
 * Rocket that launches out of the section, then comes back down and lands.
 * Launches every time `trigger` changes (each time the pipeline reaches Deploy)
 * and whenever it is clicked. `onFlightChange` reports take-off and touchdown.
 */
export function RocketLaunch({
  trigger,
  onFlightChange,
  className = '',
}: {
  trigger: number;
  onFlightChange?: (flying: boolean) => void;
  className?: string;
}) {
  const [scope, animate] = useAnimate();
  const reduce = useReducedMotion();
  const [flying, setFlying] = useState(false);
  const [boost, setBoost] = useState(false);
  const [puffs, setPuffs] = useState<Puff[]>([]);
  const [landed, setLanded] = useState(0);
  const busy = useRef(false);
  const report = useRef(onFlightChange);
  report.current = onFlightChange;

  const smoke = (n: number) =>
    setPuffs((p) => [...p.slice(-10), ...Array.from({ length: n }, (_, i) => ({ id: Date.now() + i + Math.random(), x: (Math.random() - 0.5) * 70, s: 0.6 + Math.random() * 0.8 }))]);

  const launch = useCallback(async () => {
    if (busy.current || reduce || !scope.current) return;
    busy.current = true;
    setFlying(true);
    report.current?.(true);
    // how far up to fly: past the top edge of the section
    const section = (scope.current as HTMLElement).closest('section');
    const top = section ? (scope.current as HTMLElement).getBoundingClientRect().top - section.getBoundingClientRect().top : 600;
    const height = top + 260;

    // 1. ignition: rumble on the pad
    smoke(6);
    await animate(scope.current, { x: [0, -3, 3, -3, 3, -2, 2, 0] }, { duration: 0.6 });
    // 2. lift-off: accelerate out of sight
    setBoost(true);
    smoke(8);
    await animate(scope.current, { y: -height, scale: 0.8 }, { duration: 1.25, ease: [0.55, 0, 0.9, 0.4] });
    // 3. hang time above the section
    await animate(scope.current, { opacity: 0 }, { duration: 0.15 });
    await new Promise((r) => setTimeout(r, 450));
    // 4. descent: drops back in, retro-burn, soft touchdown
    setBoost(false);
    await animate(scope.current, { opacity: 1 }, { duration: 0.1 });
    await animate(scope.current, { y: 0, scale: 1 }, { type: 'spring', stiffness: 70, damping: 13, mass: 1.1 });
    smoke(5);
    setLanded((n) => n + 1);
    setFlying(false);
    busy.current = false;
    report.current?.(false);
  }, [animate, reduce, scope]);

  // auto-launch each time the pipeline reaches Deploy
  useEffect(() => {
    if (trigger <= 0) return;
    const t = setTimeout(launch, 350);
    return () => clearTimeout(t);
  }, [trigger, launch]);

  return (
    <div className={`relative ${className}`}>
      {/* landing pad */}
      <span aria-hidden className="absolute -bottom-1 left-1/2 h-3 w-24 -translate-x-1/2 rounded-full bg-lime/40 blur-[2px]" />
      {/* smoke puffs */}
      <div aria-hidden className="pointer-events-none absolute bottom-0 left-1/2">
        <AnimatePresence>
          {puffs.map((p) => (
            <motion.span
              key={p.id}
              className="absolute -ml-4 block h-8 w-8 rounded-full bg-white/80"
              initial={{ x: 0, y: 0, scale: 0.3, opacity: 0.9 }}
              animate={{ x: p.x, y: -10 - Math.random() * 20, scale: p.s * 1.8, opacity: 0 }}
              transition={{ duration: 1.1, ease: 'easeOut' }}
              onAnimationComplete={() => setPuffs((all) => all.filter((x) => x.id !== p.id))}
            />
          ))}
        </AnimatePresence>
      </div>

      <button
        ref={scope}
        type="button"
        onClick={launch}
        disabled={flying}
        aria-label="Launch the rocket"
        title="Launch!"
        className="group relative mx-auto block h-24 w-14 cursor-pointer outline-none focus-visible:ring-4 focus-visible:ring-lime sm:h-28 sm:w-16"
      >
        {/* anime speed lines while boosting */}
        {boost && (
          <span aria-hidden className="pointer-events-none absolute left-1/2 top-full h-64 w-24 -translate-x-1/2">
            {[...Array(7)].map((_, i) => (
              <span key={i} className="speed-line absolute top-0 w-[2px] rounded-full bg-white/70" style={{ left: `${8 + i * 13}%`, animationDelay: `${i * 0.07}s` }} />
            ))}
          </span>
        )}
        <span className="block h-full w-full transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-3">
          <RocketArt boost={boost} />
        </span>
      </button>

      {/* touchdown sparkle */}
      <AnimatePresence>
        {landed > 0 && (
          <motion.span
            key={landed}
            aria-hidden
            className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 text-xl"
            initial={{ opacity: 0, scale: 0.4, y: 10 }}
            animate={{ opacity: [0, 1, 0], scale: [0.4, 1.3, 1], y: -30 }}
            transition={{ duration: 1.2 }}
          >
           
          </motion.span>
        )}
      </AnimatePresence>

      <p className="mt-2 text-center font-hand text-lg font-bold text-purple [[data-theme=dark]_&]:text-lime">{flying ? 'deploying…' : 'tap to launch'}</p>
    </div>
  );
}
