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

  // play only once the source is attached and the section is on screen
  useEffect(() => {
    const v = ref.current;
    if (!v || !near) return;
    if (visible) void v.play().catch(() => {});
    else v.pause();
  }, [near, visible]);

  return (
    <div aria-hidden className={`absolute inset-0 overflow-hidden ${className}`}>
      <img src={fallback} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" decoding="async" />
      {allowed && (
        <video
          ref={ref}
          className="absolute inset-0 h-full w-full object-cover"
          src={near ? src : undefined}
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
