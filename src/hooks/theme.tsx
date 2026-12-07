import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';

type Theme = 'light' | 'dark';
const KEY = 'satyam.theme'; // plain string, also read by the inline script in index.html
/** `from` is the point (viewport px) the new theme spreads out from, usually the switch itself. */
type Toggle = (from?: { x: number; y: number }) => void;
const ThemeCtx = createContext<{ theme: Theme; toggle: Toggle }>({ theme: 'light', toggle: () => {} });

const saved = (): string | null => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'));

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#171922' : '#C8E5F2');
  }, [theme]);

  // follow the OS setting until the visitor picks a theme themselves
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      if (saved() === null) setTheme(mq.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const current = useRef(theme);
  current.current = theme;

  const toggle = useCallback<Toggle>((from) => {
    const next: Theme = current.current === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* storage blocked: the choice lasts for this visit only */
    }
    const root = document.documentElement;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!from || calm || typeof document.startViewTransition !== 'function') {
      setTheme(next);
      return;
    }
    // The new theme opens in a circle from the switch (View Transitions API).
    // Colour transitions are held for the swap so the snapshot is already the finished theme.
    const r = Math.hypot(Math.max(from.x, innerWidth - from.x), Math.max(from.y, innerHeight - from.y));
    root.style.setProperty('--vt-x', `${from.x}px`);
    root.style.setProperty('--vt-y', `${from.y}px`);
    root.style.setProperty('--vt-r', `${Math.ceil(r)}px`);
    root.classList.add('theme-swap');
    const done = () => root.classList.remove('theme-swap');
    try {
      document
        .startViewTransition(() => {
          flushSync(() => setTheme(next));
          root.dataset.theme = next;
        })
        .finished.then(done, done);
    } catch {
      done();
      setTheme(next);
    }
  }, []);

  return <ThemeCtx.Provider value={{ theme, toggle }}>{children}</ThemeCtx.Provider>;
}

export const useTheme = () => useContext(ThemeCtx);
