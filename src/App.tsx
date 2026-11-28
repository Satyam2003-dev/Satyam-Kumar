import { lazy, Suspense, useEffect } from 'react';
import { MotionConfig } from 'motion/react';
import { ThemeProvider } from './hooks/theme';
import { startSmoothScroll } from './hooks/smoothScroll';
import { useOffscreenPause } from './hooks/useOffscreenPause';
import { Nav } from './components/Nav';
import { ScrollProgress } from './components/ScrollProgress';
import { Loader } from './components/Loader';
import { AmbientPetals, ClickSparks, Repel } from './components/Ambient';
import { Hero } from './sections/Hero';

// sections below the first screen arrive in a separate chunk
const BelowFold = lazy(() => import('./sections/BelowFold'));

export function App() {
  useEffect(() => startSmoothScroll(), []);
  useOffscreenPause();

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
        <ClickSparks />
        <Repel />
        <AmbientPetals />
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
