import { useEffect, useRef, useState } from 'react';
import type { AnimationItem } from 'lottie-web';
import { useReducedMotion } from 'motion/react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../hooks/theme';
import { loadLottie } from './Lottie';

// Frame ranges from the animation's own markers.
const DAY = 0;
const DAY_TO_NIGHT: [number, number] = [20, 80];
const NIGHT = 81;
const NIGHT_TO_DAY: [number, number] = [120, 199];

/** Day/night switch animated with the LottieFiles "toggle" animation. */
export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const reduce = useReducedMotion();
  const box = useRef<HTMLSpanElement>(null);
  const anim = useRef<AnimationItem | null>(null);
  const [ready, setReady] = useState(false);
  const first = useRef(true);

  // load the animation once the page is idle so it never delays first paint
  useEffect(() => {
    let cancelled = false;
    const start = () =>
      loadLottie().then((lottie) => {
        if (cancelled || !box.current) return;
        const a = lottie.loadAnimation({ container: box.current, renderer: 'svg', loop: false, autoplay: false, path: '/lottie/toggle.json' });
        anim.current = a;
        a.addEventListener('DOMLoaded', () => {
          // snappier switch: the day↔night transition plays in about half a second
          a.setSpeed(2.2);
          a.goToAndStop(document.documentElement.dataset.theme === 'dark' ? NIGHT : DAY, true);
          setReady(true);
        });
      });
    const idle = typeof requestIdleCallback === 'function';
    const id = idle ? requestIdleCallback(start, { timeout: 2500 }) : setTimeout(start, 1200);
    return () => {
      cancelled = true;
      if (idle) cancelIdleCallback(id as number);
      else clearTimeout(id);
      anim.current?.destroy();
    };
  }, []);

  useEffect(() => {
    const a = anim.current;
    if (!a || !ready) return;
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduce) a.goToAndStop(theme === 'dark' ? NIGHT : DAY, true);
    else a.playSegments(theme === 'dark' ? DAY_TO_NIGHT : NIGHT_TO_DAY, true);
  }, [theme, ready, reduce]);

  const dark = theme === 'dark';
  return (
    <button
      type="button"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        toggle({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }}
      className="relative h-9 w-[4.125rem] shrink-0 overflow-hidden rounded-full transition-transform hover:scale-105 active:scale-95"
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-pressed={dark}
      title={dark ? 'Light mode' : 'Dark mode'}
    >
      <span ref={box} aria-hidden className={`absolute inset-0 transition-opacity duration-300 ${ready ? 'opacity-100' : 'opacity-0'}`} />
      {!ready && (
        <span aria-hidden className={`absolute inset-0 flex items-center rounded-full border-2 border-border px-1 ${dark ? 'justify-end bg-navy' : 'justify-start bg-light-blue'}`}>
          <span className="grid h-6 w-6 place-items-center rounded-full bg-surface">{dark ? <Moon size={14} /> : <Sun size={14} />}</span>
        </span>
      )}
    </button>
  );
}
