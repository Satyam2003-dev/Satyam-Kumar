import { useSyncExternalStore } from 'react';

// The opening curtain (components/Loader.tsx) and the hero entrance are one sequence:
// the hero waits for this flag, so its animation is seen instead of playing behind the curtain.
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
