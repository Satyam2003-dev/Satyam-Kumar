import { useEffect } from 'react';
import { About } from './About';
import { Experience } from './Experience';
import { Skills } from './Skills';
import { Projects } from './Projects';
import { Interests } from './Interests';
import { Education } from './Education';
import { Achievements } from './Achievements';
import { Contact } from './Contact';
import { Footer } from './Footer';
import { scrollToId } from '../hooks/smoothScroll';
import { useOffscreenPause } from '../hooks/useOffscreenPause';
import { SlangMarquee } from '../components/SlangMarquee';
import { SceneBanner } from '../components/SceneBanner';
import { DevMode } from './DevMode';
import starryCity from '../assets/images/scenes/starry-city.webp';

/** Everything after the hero, loaded as its own chunk so the first screen paints sooner. */
export default function BelowFold() {
  // these sections only exist now, so they are watched from here
  useOffscreenPause();
  // honour a deep link such as /#projects once these sections exist
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (id && id !== 'home') requestAnimationFrame(() => scrollToId(id, { gust: false }));
  }, []);

  return (
    <>
      <main>
        <About />
        <DevMode />
        <Experience />
        <Skills />
        <SlangMarquee above="var(--s-skills-b)" below="var(--s-proj-a)" />
        <Projects />
        <SceneBanner image={starryCity} kicker="where creativity meets security" title="CREATING. BUILDING. SECURING." />
        <Interests />
        <SlangMarquee tone="pink" reverse above="var(--s-int-b)" below="var(--s-edu-a)" />
        <Education />
        <Achievements />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
