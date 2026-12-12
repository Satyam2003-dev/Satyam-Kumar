// A gust of sakura petals that sweeps across the screen, right to left, while the page
// scrolls to another section. Plain DOM and Web Animations: no React re-render, and
// everything is removed as soon as the last petal has left the screen.

const PETAL = 'M12 22.5 C6 16.5 4 9.5 7.6 4 C9.2 2.2 10.9 2.8 12 5 C13.1 2.8 14.8 2.2 16.4 4 C20 9.5 18 16.5 12 22.5 Z';
const FILLS = [
  ['#FF94C2', '#E9779B'],
  ['#FBCFDC', '#EE8FAE'],
  ['#F7A9C0', '#DF6A90'],
  ['#FFF1F6', '#FF94C2'],
];

let busy = false;

export function petalGust() {
  if (busy || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  busy = true;
  // the same gust blows the petals already falling across the site (SakuraWind.tsx)
  dispatchEvent(new CustomEvent('sakura-gust', { detail: -460 }));
  const W = innerWidth;
  const H = innerHeight;
  const count = W < 640 ? 22 : 40;
  const layer = document.createElement('div');
  layer.className = 'gust-layer';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = Array.from({ length: count }, (_, i) => {
    const [fill, stroke] = FILLS[i % FILLS.length];
    const size = 6 + Math.round(Math.random() * 6); // small petals: 6–12 px
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}"><path d="${PETAL}" fill="${fill}" stroke="${stroke}" stroke-width=".7"/></svg>`;
  }).join('');
  document.body.appendChild(layer);

  let left = count;
  const done = () => {
    if (--left > 0) return;
    layer.remove();
    busy = false;
  };
  layer.querySelectorAll('svg').forEach((petal) => {
    const y0 = (Math.random() * 1.1 - 0.15) * H;
    const fall = (0.12 + Math.random() * 0.28) * H;
    const lift = 30 + Math.random() * 60;
    const spin = 360 + Math.random() * 540;
    const a = petal.animate(
      [
        { transform: `translate(${W + 40}px, ${y0}px) rotate(0deg) rotateX(0deg)` },
        { transform: `translate(${W * 0.5}px, ${y0 + fall * 0.4 - lift}px) rotate(${spin * 0.5}deg) rotateX(60deg)`, offset: 0.5 },
        { transform: `translate(-60px, ${y0 + fall}px) rotate(${spin}deg) rotateX(0deg)` },
      ],
      { duration: 1000 + Math.random() * 700, delay: Math.random() * 380, easing: 'cubic-bezier(.3,.15,.45,1)', fill: 'backwards' },
    );
    a.onfinish = done;
    a.oncancel = done;
  });
}
