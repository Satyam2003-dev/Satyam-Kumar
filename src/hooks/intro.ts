import { useSyncExternalStore } from 'react';

// The opening has two routes, chosen once, when this file first runs.
//
// The HTML already holds a curtain and, under it, a still copy of the hero
// (vite-first-paint.ts). The curtain lifts by itself, in CSS, 350 ms after first paint.
//
//  - JavaScript ready before that (fast connection, repeat visit): the animated intro
//    plays. components/Loader.tsx takes over from the HTML curtain, which looks the
//    same, and the hero makes its entrance as the curtain lifts.
//  - JavaScript ready later (slow connection): the CSS curtain has lifted, or is about
//    to, and the visitor is looking at the still hero. Replaying the entrance over
//    content they are already reading would be a flash, so the live hero replaces the
//    copy in place and only the decorations animate in.
const curtain = document.querySelector<HTMLElement>('.boot-curtain');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
// 250 ms leaves React time to mount its own curtain before the CSS one moves at 350 ms
export const skipIntro = curtain !== null && !calm && (performance.now() > 250 || document.visibilityState !== 'visible');
if (skipIntro) document.documentElement.classList.add('intro-skip');

/** Remove the HTML curtain: at once when React shows its own, else when its lift ends. */
export function retireBootCurtain(now: boolean) {
  // The app is running, so drop the "not loaded" note from the HTML. It sits outside
  // #root and reveals itself by CSS after 12 s unless it is removed here.
  document.querySelector('.boot-old')?.remove();
  if (!curtain) return;
  // its lift may be over already: the scripts can arrive long after the first paint
  const lifted = curtain.getAnimations().every((a) => a.playState === 'finished');
  if (now || lifted) return curtain.remove();
  const gone = () => curtain.remove();
  curtain.addEventListener('animationend', gone, { once: true });
  setTimeout(gone, 1500);
}

let done = false;
const listeners = new Set<() => void>();

export function finishIntro() {
  if (done) return;
  done = true;
  listeners.forEach((l) => l());
}

/** True once the opening curtain has started to lift. */
export function useIntroDone() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => done,
  );
}
