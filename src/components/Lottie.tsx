import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import type { AnimationItem } from 'lottie-web';

// The light SVG build has no expression support, so animation files can never
// run code. It is loaded on demand, the first time an animation nears the viewport.
let loader: Promise<typeof import('lottie-web').default> | null = null;
export const loadLottie = () => (loader ??= import('lottie-web/build/player/lottie_light').then((m) => m.default));

type Props = {
  /** File name in /public/lottie without the extension, e.g. "hello" */
  name: string;
  className?: string;
  loop?: boolean;
  /** Accessible label. Leave empty for purely decorative animations. */
  label?: string;
  /** Frame shown when the visitor prefers reduced motion. */
  stillFrame?: number;
  /** Start playing as soon as it is visible (default) or wait for play() via onReady. */
  autoplay?: boolean;
  /** Playback speed, 1 = normal, 0.5 = half speed */
  speed?: number;
  /** Crop the artwork to this part of the composition, e.g. "170 250 470 300" (x y w h) */
  viewBox?: string;
  onReady?: (anim: AnimationItem) => void;
  onComplete?: () => void;
};

export function Lottie({ name, className, loop = true, label, stillFrame, autoplay = true, speed = 1, viewBox, onReady, onComplete }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const anim = useRef<AnimationItem | null>(null);
  const onScreen = useRef(false);
  const reduce = useReducedMotion();
  const [near, setNear] = useState(false);
  const cbs = useRef({ onReady, onComplete });
  cbs.current = { onReady, onComplete };

  // Build the animation when its box is close to the viewport, and tear it down again once it is
  // far away: a long page then never holds every animation's thousands of SVG nodes at once.
  // Two margins (near / far) so it never flaps at the edge; coming back rebuilds it from the
  // browser-cached file, long before it is on screen.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const nearIo = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '500px' });
    const farIo = new IntersectionObserver(([e]) => !e.isIntersecting && setNear(false), { rootMargin: '2200px' });
    nearIo.observe(el);
    farIo.observe(el);
    return () => {
      nearIo.disconnect();
      farIo.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!near || !ref.current) return;
    let cancelled = false;
    const el = ref.current;
    loadLottie().then((lottie) => {
      if (cancelled) return;
      const a = lottie.loadAnimation({
        container: el,
        renderer: 'svg',
        loop: reduce ? false : loop,
        autoplay: false,
        path: `/lottie/${name}.json`,
        rendererSettings: {
          preserveAspectRatio: 'xMidYMid meet',
          progressiveLoad: true,
        },
      });
      anim.current = a;
      // draw the frames the artist made, not extra in-between ones on every screen refresh
      a.setSubframe(false);
      a.addEventListener('DOMLoaded', () => {
        if (viewBox) el.querySelector('svg')?.setAttribute('viewBox', viewBox);
        if (speed !== 1) a.setSpeed(speed);
        if (reduce) a.goToAndStop(stillFrame ?? Math.floor(a.totalFrames / 2), true);
        // loading starts before the box is visible: play only once it really is on screen
        else if (autoplay && onScreen.current) a.play();
        cbs.current.onReady?.(a);
      });
      a.addEventListener('complete', () => cbs.current.onComplete?.());
    });
    return () => {
      cancelled = true;
      anim.current?.destroy();
      anim.current = null;
    };
  }, [near, name, loop, reduce, stillFrame, autoplay, speed, viewBox]);

  // pause while scrolled out of view to save battery
  useEffect(() => {
    const el = ref.current;
    if (!el || reduce || !autoplay) return;
    const io = new IntersectionObserver(([e]) => {
      onScreen.current = e.isIntersecting;
      const a = anim.current;
      if (!a) return;
      if (e.isIntersecting) {
        if (loop || a.currentFrame < a.totalFrames - 1) a.play();
      } else a.pause();
    });
    io.observe(el);
    return () => io.disconnect();
  }, [reduce, loop, autoplay]);

  return <div ref={ref} className={className} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} />;
}
