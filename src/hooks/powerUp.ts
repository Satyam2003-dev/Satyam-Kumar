import { useEffect } from 'react';

// Secret "power-up" mode: neon outlines and glowing headings (see html.power-up in index.css).
// Three ways in: the Konami code (↑ ↑ ↓ ↓ ← → ← → B A), tapping the logo five times,
// or typing `powerup` in the Dev Mode terminal. The same again turns it off.

const CODE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export const isPoweredUp = () => document.documentElement.classList.contains('power-up');

function announce(text: string) {
  const toast = document.createElement('p');
  toast.className = 'power-toast';
  toast.setAttribute('role', 'status');
  toast.textContent = text;
  document.body.appendChild(toast);
  const a = toast.animate(
    [
      { opacity: 0, transform: 'translateY(20px)' },
      { opacity: 1, transform: 'none', offset: 0.12 },
      { opacity: 1, transform: 'none', offset: 0.85 },
      { opacity: 0, transform: 'translateY(10px)' },
    ],
    { duration: 3200, easing: 'ease-out' },
  );
  a.onfinish = () => toast.remove();
}

/** The manga "POWER UP!" burst: radial speed lines and a big word that slams in. */
function flash() {
  if (calm()) return;
  const lines = document.createElement('div');
  lines.className = 'power-flash';
  lines.setAttribute('aria-hidden', 'true');
  const word = document.createElement('span');
  word.className = 'power-word';
  word.setAttribute('aria-hidden', 'true');
  word.textContent = 'POWER UP!';
  document.body.append(lines, word);
  lines.animate(
    [
      { opacity: 0, transform: 'scale(1.4) rotate(0deg)' },
      { opacity: 1, transform: 'scale(1) rotate(8deg)', offset: 0.25 },
      { opacity: 0, transform: 'scale(1.1) rotate(16deg)' },
    ],
    { duration: 1000, easing: 'ease-out' },
  ).onfinish = () => lines.remove();
  word.animate(
    [
      { opacity: 0, transform: 'translate(-50%, -50%) scale(3) rotate(-14deg)' },
      { opacity: 1, transform: 'translate(-50%, -50%) scale(.92) rotate(-6deg)', offset: 0.22 },
      { opacity: 1, transform: 'translate(-50%, -50%) scale(1) rotate(-6deg)', offset: 0.75 },
      { opacity: 0, transform: 'translate(-50%, -50%) scale(1.15) rotate(-6deg)' },
    ],
    { duration: 1200, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'forwards' },
  ).onfinish = () => word.remove();
}

export function togglePowerUp(on = !isPoweredUp()) {
  document.documentElement.classList.toggle('power-up', on);
  if (on) flash();
  announce(on ? 'Power-up mode: ON ✦ do it again to turn it off' : 'Power-up mode: off');
  return on;
}

/** Listens for the Konami code anywhere on the page (not while typing in a field). */
export function usePowerUpKeys() {
  useEffect(() => {
    let pos = 0;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      pos = k === CODE[pos] ? pos + 1 : k === CODE[0] ? 1 : 0;
      if (pos === CODE.length) {
        pos = 0;
        togglePowerUp();
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);
}

/** Five quick taps (within 2 s) on the logo. Returns a click handler; true means it fired. */
export function makeTapCounter(times = 5, within = 2000) {
  let taps: number[] = [];
  return () => {
    const now = Date.now();
    taps = [...taps.filter((t) => now - t < within), now];
    if (taps.length < times) return false;
    taps = [];
    togglePowerUp();
    return true;
  };
}
