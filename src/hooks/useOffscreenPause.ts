import { useEffect } from 'react';

const ZONES = 'section, footer, [data-anim-zone]';

/**
 * CSS animations keep costing style and paint time after they scroll away.
 * This holds each zone still while it is far off screen (see index.css); on the way
 * back every animation carries on from where it stopped, so nothing visible changes.
 */
export function useOffscreenPause() {
  useEffect(() => {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.target.toggleAttribute('data-offscreen', !e.isIntersecting)), {
      rootMargin: '150px 0px',
    });
    document.querySelectorAll(ZONES).forEach((zone) => io.observe(zone));
    return () => io.disconnect();
  }, []);
}
