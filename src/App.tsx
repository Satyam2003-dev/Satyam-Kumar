import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { MotionConfig } from 'motion/react';
import { ThemeProvider } from './hooks/theme';
import { startSmoothScroll } from './hooks/smoothScroll';
import { useOffscreenPause } from './hooks/useOffscreenPause';
import { usePowerUpKeys } from './hooks/powerUp';
import { Nav } from './components/Nav';
import { ScrollProgress } from './components/ScrollProgress';
import { Loader } from './components/Loader';
import { ClickSparks, Repel } from './components/Ambient';
import { SakuraWind } from './components/SakuraWind';
import { PointerFx } from './components/PointerFx';
import { Hero } from './sections/Hero';

// sections below the first screen arrive in a separate chunk
const BelowFold = lazy(() => import('./sections/BelowFold'));

/** Decorative layers sit inside this: if one ever fails, the page carries on without it. */
class Decor extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** False until the browser has a quiet moment after the first paint. */
function useIdle() {
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    const go = () => setIdle(true);
    if (typeof requestIdleCallback === 'function') {
      const id = requestIdleCallback(go, { timeout: 1500 });
      return () => cancelIdleCallback(id);
    }
    const id = setTimeout(go, 600);
    return () => clearTimeout(id);
  }, []);
  return idle;
}

export function App() {
  useEffect(() => startSmoothScroll(), []);
  useOffscreenPause();
  usePowerUpKeys();
  // decoration only: mounted once the hero is up, so it never competes with the first paint
  const idle = useIdle();
  // Vercel Web Analytics (page views only, no cookies). Loaded once the page is idle;
  // it only reports on the live site, and only once Analytics is enabled in the Vercel dashboard.
  useEffect(() => {
    if (idle) void import('@vercel/analytics').then(({ inject }) => inject());
  }, [idle]);

  return (
    <ThemeProvider>
      {/* reducedMotion="user" turns transform animations off for visitors who ask for less motion */}
      <MotionConfig reducedMotion="user">
        <a
          href="#about"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[300] focus:rounded-full focus:bg-lime focus:px-4 focus:py-2 focus:font-bold focus:text-charcoal"
        >
          Skip to content
        </a>
        <Loader />
        <ScrollProgress />
        {idle && (
          <>
            <Decor>
              <ClickSparks />
              <Repel />
              <SakuraWind />
              <PointerFx />
            </Decor>
          </>
        )}
        <Nav />
        <main>
          <Hero />
        </main>
        <Suspense fallback={<div className="min-h-[100vh] bg-bg" aria-busy="true" />}>
          <BelowFold />
        </Suspense>
      </MotionConfig>
    </ThemeProvider>
  );
}
