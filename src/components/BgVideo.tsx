import { useEffect, useRef, useState } from 'react';

/**
 * Muted, looping background video. Nothing downloads until the section is near the
 * viewport; it pauses off-screen, and visitors who prefer reduced motion or have
 * data saver on get the still fallback image instead.
 */
export function BgVideo({ src, fallback, className = '' }: { src: string; fallback: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [allowed] = useState(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    return !calm && !saveData;
  });

  useEffect(() => {
    const v = ref.current;
    if (!v || !allowed) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setNear(true);
        setVisible(e.isIntersecting);
      },
      { rootMargin: '200px' }
    );
    io.observe(v);
    return () => io.disconnect();
  }, [allowed]);

  // H.264 first (hardware decoded almost everywhere); the WebM copy is for builds
  // without it, such as plain Chromium on some Linux systems
  const [source] = useState(() =>
    document.createElement('video').canPlayType('video/mp4; codecs="avc1.640028"') ? src : src.replace(/\.mp4$/, '.webm'),
  );

  // play only once the source is attached and the section is on screen
  // a video far from the screen for a while gives its decoder and buffers back
  useEffect(() => {
    if (!near || visible) return;
    const id = setTimeout(() => {
      const v = ref.current;
      if (v) {
        v.removeAttribute('src');
        v.load();
      }
      setNear(false);
    }, 12000);
    return () => clearTimeout(id);
  }, [near, visible]);

  useEffect(() => {
    const v = ref.current;
    if (!v || !near) return;
    if (!visible) return v.pause();
    // some browsers (iOS low power mode, strict autoplay settings) refuse until the
    // visitor has touched the page: try again on the first tap, click or key press
    const events = ['pointerup', 'keydown'] as const;
    const retry = () => void v.play().catch(() => {});
    v.muted = true;
    v.play().catch(() => events.forEach((e) => addEventListener(e, retry, { once: true })));
    return () => events.forEach((e) => removeEventListener(e, retry));
  }, [near, visible]);

  return (
    <div aria-hidden className={`absolute inset-0 overflow-hidden ${className}`}>
      <img src={fallback} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" decoding="async" />
      {allowed && (
        <video
          ref={ref}
          className="absolute inset-0 h-full w-full object-cover"
          src={near ? source : undefined}
          muted
          loop
          playsInline
          preload="none"
          disablePictureInPicture
        />
      )}
    </div>
  );
}
