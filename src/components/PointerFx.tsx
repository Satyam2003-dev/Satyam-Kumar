import { useEffect } from 'react';

const HOVERABLE = 'a[href], button, [role="button"], summary, label[for], input, textarea, select, [tabindex="0"]';
const MAGNETIC = '.btn, [data-magnetic]';

/**
 * Mouse-only flourishes, one animation-frame loop for all of them:
 *  - a soft ring that trails the pointer and swells over anything clickable
 *    (the real cursor stays, so nothing about pointing gets harder);
 *  - magnetic buttons: `.btn` and `[data-magnetic]` lean towards the pointer;
 *  - marquees (`[data-marquee]`) speed up, lean and even reverse with the scroll.
 * Nothing runs for touch screens or for visitors who prefer reduced motion.
 */
export function PointerFx() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const stops: (() => void)[] = [];

    /* ---------- marquees follow the scroll ---------- */
    {
      // the track slides (CSS animation); the strip around it takes the lean
      type Track = { el: HTMLElement; strip: HTMLElement; anim: Animation };
      let tracks: Track[] = [];
      let lastY = scrollY;
      let lastT = performance.now();
      let rate = 1;
      let target = 1;
      let frame = 0;
      const collect = () => {
        tracks = [];
        document.querySelectorAll<HTMLElement>('[data-marquee]').forEach((el) => {
          const anim = el.getAnimations()[0];
          if (!anim) return;
          // far from zero, so running backwards never reaches the start and stops
          const dur = Number(anim.effect?.getComputedTiming().duration) || 0;
          if (dur && Number(anim.currentTime ?? 0) < dur * 200) anim.currentTime = Number(anim.currentTime ?? 0) + dur * 400;
          tracks.push({ el, strip: el.parentElement ?? el, anim });
        });
      };
      const tick = (now: number) => {
        const dt = Math.max(now - lastT, 1);
        const v = ((scrollY - lastY) / dt) * 1000; // px per second
        lastY = scrollY;
        lastT = now;
        target = Math.abs(v) < 40 ? 1 : Math.sign(v) * (1 + Math.min(Math.abs(v) / 260, 7));
        rate += (target - rate) * 0.12;
        const idle = Math.abs(rate - 1) < 0.02 && target === 1;
        if (idle) rate = 1;
        const skew = Math.max(-7, Math.min(7, (rate - 1) * -1.6));
        for (const t of tracks) {
          t.anim.playbackRate = rate;
          t.strip.style.transform = idle ? '' : `skewX(${skew.toFixed(2)}deg)`;
        }
        frame = idle ? 0 : requestAnimationFrame(tick);
      };
      const onScroll = () => {
        if (frame) return;
        if (!tracks.length || tracks.some((t) => !t.el.isConnected) || tracks.length !== document.querySelectorAll('[data-marquee]').length) collect();
        lastY = scrollY;
        lastT = performance.now();
        frame = requestAnimationFrame(tick);
      };
      addEventListener('scroll', onScroll, { passive: true });
      stops.push(() => {
        removeEventListener('scroll', onScroll);
        cancelAnimationFrame(frame);
        for (const t of tracks) {
          t.anim.playbackRate = 1;
          t.strip.style.transform = '';
        }
      });
    }

    if (fine) {
      /* ---------- trailing ring ---------- */
      const ring = document.createElement('div');
      ring.className = 'cursor-ring';
      ring.setAttribute('aria-hidden', 'true');
      document.body.appendChild(ring);
      let tx = -100;
      let ty = -100;
      let x = tx;
      let y = ty;
      let frame = 0;
      let seen = false;
      const loop = () => {
        x += (tx - x) * 0.2;
        y += (ty - y) * 0.2;
        ring.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(loop) : 0;
      };

      /* ---------- magnetic buttons ---------- */
      let pulled: HTMLElement | null = null;
      const release = () => {
        if (pulled) pulled.style.translate = '';
        pulled = null;
      };

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        tx = e.clientX;
        ty = e.clientY;
        if (!seen) {
          seen = true;
          x = tx;
          y = ty;
          ring.classList.add('is-on');
        }
        if (!frame) frame = requestAnimationFrame(loop);
        const target = e.target instanceof Element ? e.target : null;
        ring.classList.toggle('is-hover', !!target?.closest(HOVERABLE));
        const m = target?.closest<HTMLElement>(MAGNETIC) ?? null;
        if (m !== pulled) release();
        if (m) {
          const r = m.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2);
          const dy = e.clientY - (r.top + r.height / 2);
          m.style.translate = `${(dx * 0.22).toFixed(1)}px ${(dy * 0.3).toFixed(1)}px`;
          pulled = m;
        }
      };
      const onDown = () => ring.classList.add('is-down');
      const onUp = () => ring.classList.remove('is-down');
      const onOut = (e: PointerEvent) => {
        if (e.relatedTarget) return;
        ring.classList.remove('is-on');
        seen = false;
        release();
      };
      addEventListener('pointermove', onMove, { passive: true });
      addEventListener('pointerdown', onDown, { passive: true });
      addEventListener('pointerup', onUp, { passive: true });
      document.addEventListener('pointerout', onOut);
      stops.push(() => {
        removeEventListener('pointermove', onMove);
        removeEventListener('pointerdown', onDown);
        removeEventListener('pointerup', onUp);
        document.removeEventListener('pointerout', onOut);
        cancelAnimationFrame(frame);
        release();
        ring.remove();
      });
    }
    return () => stops.forEach((s) => s());
  }, []);
  return null;
}
