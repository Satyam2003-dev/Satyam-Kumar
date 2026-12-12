import { useEffect, useRef } from 'react';
import { currentSeason, type Season } from './AnimeSky';

/**
 * Sakura on the wind, over the whole site: a small physics simulation on one canvas.
 *
 * Each petal has its own weight and falls against air drag, sways, and tumbles (it
 * falls faster while it is edge-on). A steady breeze blows from the right; every few
 * seconds a gust rolls across the screen as a wave and lifts the petals it passes.
 * Moving the mouse or a finger pushes petals along; scrolling stirs them, and they
 * drift up with the page a little, so they feel like they are in the scene. Clicking
 * a menu link sends a strong gust (see petalGust.ts).
 *
 * It is the weather of the whole site, and the calendar decides it (see data/seasons.ts):
 * snow in winter, sakura petals in spring, fireflies in summer, rain in the monsoon and
 * flower petals in autumn. Every kind is pushed by the same wind and the visitor's pointer.
 *
 * Few particles, on purpose. Nothing is drawn for visitors who prefer reduced motion,
 * and nothing runs while the tab is hidden.
 */

type Kind = 'sakura' | 'blossom' | 'snow' | 'maple' | 'leaf' | 'ginkgo' | 'oak' | 'rain' | 'fly';

const PETAL = 'M12 22.5 C6 16.5 4 9.5 7.6 4 C9.2 2.2 10.9 2.8 12 5 C13.1 2.8 14.8 2.2 16.4 4 C20 9.5 18 16.5 12 22.5 Z';
const MAPLE =
  'M12 1 L13.6 6 L17.2 4 L16.3 8.4 L21.5 7.2 L18.8 11.2 L22.5 13.2 L17.2 14.2 L18.2 18.4 L13.2 16.4 L12.6 21 L11.4 21 L10.8 16.4 L5.8 18.4 L6.8 14.2 L1.5 13.2 L5.2 11.2 L2.5 7.2 L7.7 8.4 L6.8 4 L10.4 6 Z';
const LEAF = 'M3.5 20.5 C3.5 10 10 3.5 20.5 3.5 C20.5 14 14 20.5 3.5 20.5 Z';
const GINKGO = 'M12 22.5 L11.2 14.5 C5 13.5 2.2 9 3.2 4.2 C5.5 3 8.5 3.6 11 6 L12 4.5 L13 6 C15.5 3.6 18.5 3 20.8 4.2 C21.8 9 19 13.5 12.8 14.5 Z';
const OAK = 'M12 22.5 L12 20 C8 20 6 17 7.5 15 C4.5 14.5 4 11.5 6.5 10 C4.5 8 6 5 9 5.5 C9.5 3 12 1.5 12 1.5 C12 1.5 14.5 3 15 5.5 C18 5 19.5 8 17.5 10 C20 11.5 19.5 14.5 16.5 15 C18 17 16 20 12 20 Z';

const SPRITE = 48; // sprites are drawn once at this size, then scaled down

/** Draws one shape into its own small canvas: front and (paler) back side. */
function sprite(kind: Kind, variant: number, back: boolean) {
  const c = document.createElement('canvas');
  c.width = c.height = SPRITE;
  const g = c.getContext('2d')!;
  if (kind === 'rain') return c; // rain is drawn as lines, it has no sprite
  g.scale(SPRITE / 24, SPRITE / 24);
  // strong enough to show on the white sections
  const pinks = [
    ['#FFA8C5', '#E8507F'],
    ['#FFBDD3', '#EC6A95'],
    ['#FF94B8', '#D9406F'],
  ];
  if (kind === 'sakura' || kind === 'blossom') {
    const [light, deep] = pinks[variant % pinks.length];
    const fill = (rot: number, scale: number, dx: number) => {
      g.save();
      g.translate(12, 12);
      g.rotate(rot);
      g.translate(dx, 0);
      g.scale(scale, scale);
      g.translate(-12, -12);
      const grad = g.createRadialGradient(12, 19, 1, 12, 12, 13);
      grad.addColorStop(0, back ? '#FFF6FA' : '#FFF1F6');
      grad.addColorStop(0.55, back ? '#FFE3EE' : light);
      grad.addColorStop(1, back ? light : deep);
      g.fillStyle = grad;
      g.fill(new Path2D(PETAL));
      g.strokeStyle = deep;
      g.lineWidth = 0.6;
      g.stroke(new Path2D(PETAL));
      g.restore();
    };
    if (kind === 'sakura') {
      fill(0, 1, 0);
      g.strokeStyle = 'rgba(255,255,255,.75)';
      g.lineWidth = 0.7;
      g.beginPath();
      g.moveTo(12, 21);
      g.quadraticCurveTo(11.6, 13, 12, 6.5);
      g.stroke();
    } else {
      for (let k = 0; k < 5; k++) fill((k * Math.PI * 2) / 5, 0.5, 0);
      g.fillStyle = '#F9D86B';
      g.beginPath();
      g.arc(12, 12, 2.2, 0, Math.PI * 2);
      g.fill();
    }
  } else if (kind === 'fly') {
    // a firefly: a warm glowing dot
    const grad = g.createRadialGradient(12, 12, 0, 12, 12, 12);
    grad.addColorStop(0, '#FFFDE0');
    grad.addColorStop(0.2, '#F4FF6B');
    grad.addColorStop(0.5, 'rgba(190,240,50,.5)');
    grad.addColorStop(1, 'rgba(190,240,50,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 24, 24);
  } else if (kind === 'snow') {
    g.strokeStyle = back ? '#EDE7FF' : '#FFFFFF';
    g.lineCap = 'round';
    g.lineWidth = 2.4;
    g.shadowColor = 'rgba(80,60,200,.9)';
    g.shadowBlur = 4;
    g.stroke(new Path2D('M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7'));
    g.lineWidth = 1.8;
    g.stroke(new Path2D('M12 5.5 9.8 3.4M12 5.5l2.2-2.1M12 18.5l-2.2 2.1M12 18.5l2.2 2.1'));
  } else {
    // autumn leaves in the colours of an anime October: maple red, ginkgo gold, oak amber, fresh green
    const look = {
      maple: { tones: ['#FF4B3A', '#FF7A2F', '#E0312A'], path: MAPLE, vein: 'M12 21 L12 23.5 M12 16 L12 7 M12 13 L7 9.5 M12 13 L17 9.5' },
      ginkgo: { tones: ['#FFD21F', '#FFC107', '#FFE45C'], path: GINKGO, vein: 'M12 22.5 L12 7 M12 15 L7 8 M12 15 L17 8' },
      oak: { tones: ['#D9731A', '#B85A12', '#EDA02A'], path: OAK, vein: 'M12 21 L12 4 M12 15 L8 12 M12 15 L16 12 M12 9.5 L9.5 7.5 M12 9.5 L14.5 7.5' },
      leaf: { tones: ['#8FCB4B', '#B6E01F', '#6FBF3D'], path: LEAF, vein: 'M3.5 20.5 L16 8 M9 15 L9 11 M12.5 11.5 L16 11.5' },
    }[kind as 'maple' | 'ginkgo' | 'oak' | 'leaf'];
    g.fillStyle = look.tones[variant % look.tones.length];
    if (back) g.globalAlpha = 0.8;
    g.fill(new Path2D(look.path));
    g.globalAlpha = 1;
    g.strokeStyle = 'rgba(80,35,20,.5)';
    g.lineWidth = 0.8;
    g.stroke(new Path2D(look.vein));
  }
  return c;
}

/** What each season puts in the air. */
function pick(season: Season, r: number): Kind {
  if (season === 'winter') return 'snow';
  if (season === 'monsoon') return 'rain';
  if (season === 'summer') return 'fly';
  if (season === 'autumn') {
    // a mix of leaves and the last sakura petals
    return r < 0.24 ? 'maple' : r < 0.4 ? 'ginkgo' : r < 0.54 ? 'oak' : r < 0.66 ? 'leaf' : r < 0.86 ? 'sakura' : 'blossom';
  }
  return r < 0.25 ? 'blossom' : 'sakura'; // spring: flower petals
}

/** How many of them: rain and snow need more than petals; all scale with the screen. */
function amount(season: Season, area: number) {
  if (season === 'winter') return Math.round(Math.min(80, Math.max(40, area / 21000)));
  if (season === 'monsoon') return Math.round(Math.min(95, Math.max(55, area / 15000)));
  if (season === 'summer') return Math.round(Math.min(30, Math.max(16, area / 42000)));
  if (season === 'autumn') return Math.round(Math.min(34, Math.max(18, area / 36000)));
  return Math.round(Math.min(26, Math.max(14, area / 45000)));
}

type Petal = {
  mode: 'fall' | 'rain' | 'fly';
  len: number; // rain streak length
  phase: number; // firefly glow and wander
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  spin: number;
  flip: number;
  flipSpeed: number;
  sway: number;
  swayAmp: number;
  swayFreq: number;
  size: number;
  depth: number; // 0.55 (far, small, slow) … 1 (near)
  fall: number; // terminal falling speed, px/s
  front: HTMLCanvasElement;
  back: HTMLCanvasElement;
};

export function SakuraWind() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const season = currentSeason();
    const sprites = new Map<string, [HTMLCanvasElement, HTMLCanvasElement]>();
    const spriteFor = (kind: Kind, v: number) => {
      const key = `${kind}${v}`;
      if (!sprites.has(key)) sprites.set(key, [sprite(kind, v, false), sprite(kind, v, true)]);
      return sprites.get(key)!;
    };

    let W = 0;
    let H = 0;
    let dpr = 1;
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      W = innerWidth;
      H = innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    };
    resize();

    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    const make = (anywhere: boolean): Petal => {
      const kind = pick(season, Math.random());
      const mode = kind === 'rain' ? 'rain' : kind === 'fly' ? 'fly' : 'fall';
      const depth = rand(0.55, 1);
      const [front, back] = spriteFor(kind, Math.floor(Math.random() * 3));
      const small = kind === 'snow' ? 1.45 : kind === 'blossom' ? 1.15 : kind === 'sakura' ? 1 : 1.12; // leaves stay small, but readable
      return {
        mode,
        len: 12 + depth * 16,
        phase: rand(0, Math.PI * 2),
        // new petals come in at the top, mostly on the right: the breeze carries them left
        x: anywhere ? rand(0, W) : rand(W * 0.1, W * 1.15),
        y: anywhere ? rand(0, H) : rand(-40, -12),
        vx: 0,
        vy: 0,
        rot: rand(0, Math.PI * 2),
        spin: rand(-1.2, 1.2),
        flip: rand(0, Math.PI * 2),
        flipSpeed: rand(1.6, 3.4),
        sway: rand(0, Math.PI * 2),
        swayAmp: rand(14, 34),
        swayFreq: rand(0.6, 1.3),
        // small but readable: the petal itself is about 8–11 px, the far ones a little smaller
        size: kind === 'fly' ? rand(20, 30) : rand(12.5, 16) * small * (0.72 + depth * 0.28),
        depth,
        fall: kind === 'rain' ? rand(560, 780) * (0.65 + depth * 0.45) : kind === 'fly' ? 0 : rand(28, 46) * (0.6 + depth * 0.5) * (kind === 'snow' ? 0.8 : 1),
        front,
        back,
      };
    };
    const count = () => amount(season, W * H);
    let petals = Array.from({ length: count() }, () => make(true));

    // ---- wind ----
    const BREEZE = -22; // px/s, from the right
    type Gust = { start: number; strength: number; speed: number; width: number };
    let gust: Gust | null = null;
    let nextGust = performance.now() + rand(3000, 6000);
    const startGust = (now: number, strength: number) => {
      // a wave front that rolls across the screen, right to left
      gust = { start: now, strength, speed: rand(700, 1000), width: rand(420, 650) };
    };
    const onGust = (e: Event) => startGust(performance.now(), (e as CustomEvent<number>).detail ?? -380);
    addEventListener('sakura-gust', onGust);

    // ---- the visitor's own wind: pointer and scroll ----
    let px = -9999;
    let py = -9999;
    let pvx = 0;
    let pvy = 0;
    let lastMove = 0;
    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      const dt = Math.max(now - lastMove, 8) / 1000;
      if (px > -9000 && now - lastMove < 100) {
        // smoothed pointer velocity, px/s
        pvx += ((e.clientX - px) / dt - pvx) * 0.35;
        pvy += ((e.clientY - py) / dt - pvy) * 0.35;
      }
      px = e.clientX;
      py = e.clientY;
      lastMove = now;
    };
    const onLeave = () => {
      px = py = -9999;
    };
    addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    let lastScroll = scrollY;
    let scrollVel = 0;

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const t = now / 1000;

      // scrolling: petals rise with the page a little (they are in front of it) and get stirred
      // a long jump (a menu click scrolls a whole page at once) must not sweep the sky clean
      const dy = Math.max(-40, Math.min(40, scrollY - lastScroll));
      lastScroll = scrollY;
      scrollVel += (dy / Math.max(dt, 0.001) - scrollVel) * 0.2;

      if (!gust && now > nextGust) {
        startGust(now, -rand(140, 260));
        nextGust = now + rand(6000, 11000);
      }
      let front = 0;
      let g: Gust | null = gust;
      if (g) {
        front = W + 200 - ((now - g.start) / 1000) * g.speed;
        if (front < -g.width * 2) gust = g = null;
      }

      // pointer wind fades when the pointer stops
      const still = now - lastMove > 80;
      if (still) {
        pvx *= 0.85;
        pvy *= 0.85;
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of petals) {
        // wind at this petal: breeze + slow swirls + the passing gust
        let wx = BREEZE + Math.sin(p.y * 0.006 + t * 0.5) * 14 + Math.sin(p.x * 0.004 - t * 0.35) * 9;
        let wy = Math.sin(p.x * 0.005 + t * 0.7) * 6;
        if (g) {
          const k = Math.exp(-(((p.x - front) / g.width) ** 2));
          wx += g.strength * k;
          wy += g.strength * 0.28 * k; // gusts lift (strength is negative)
        }
        // the pointer pushes nearby petals along the way it moves, and a little aside
        const ddx = p.x - px;
        const ddy = p.y - py;
        const d = Math.hypot(ddx, ddy);
        if (d < 150) {
          const k = (1 - d / 150) ** 2;
          wx += pvx * k * 0.9 + (ddx / (d || 1)) * 70 * k;
          wy += pvy * k * 0.9 + (ddy / (d || 1)) * 70 * k;
        }
        wy -= scrollVel * 0.06 * p.depth;

        if (p.mode === 'rain') {
          // drops are heavy: they fall almost straight, only leaning with the wind
          p.vx += (wx * 1.6 * p.depth - p.vx) * Math.min(4 * dt, 1);
          p.vy += (p.fall - p.vy) * Math.min(3 * dt, 1);
          p.x += p.vx * dt;
          p.y += p.vy * dt - dy * 0.3 * p.depth;
          if (p.y > H + 30 || p.y < -H) Object.assign(p, make(false));
          else if (p.x < -60) p.x = W + 40;
          else if (p.x > W + 80) p.x = -40;
          const sp = Math.hypot(p.vx, p.vy) || 1;
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.globalAlpha = 0.35 + p.depth * 0.35;
          ctx.strokeStyle = '#4F9CFF';
          ctx.lineCap = 'round';
          ctx.lineWidth = 1 + p.depth * 0.9;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - (p.vx / sp) * p.len, p.y - (p.vy / sp) * p.len);
          ctx.stroke();
          continue;
        }
        if (p.mode === 'fly') {
          // fireflies wander slowly, glow and fade, and are carried a little by the wind
          p.sway += dt;
          const ax = Math.sin(t * 0.7 + p.phase) * 26 + Math.cos(t * 0.31 + p.phase * 2) * 14;
          const ay = Math.cos(t * 0.6 + p.phase * 1.7) * 22 - 4;
          p.vx += (ax + wx * 0.5 * p.depth - p.vx) * Math.min(1.2 * dt, 1);
          p.vy += (ay + wy - p.vy) * Math.min(1.2 * dt, 1);
          p.x += p.vx * dt;
          p.y += p.vy * dt - dy * 0.3 * p.depth;
          if (p.x < -40) p.x = W + 30;
          else if (p.x > W + 40) p.x = -30;
          if (p.y < -40) p.y = H + 30;
          else if (p.y > H + 40) p.y = -30;
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.globalAlpha = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 1.9 + p.phase * 3));
          ctx.drawImage(p.front, p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
          continue;
        }
        // tumbling: a petal edge-on to the air falls faster than one lying flat
        const flat = Math.abs(Math.cos(p.flip));
        const fall = p.fall * (1.25 - flat * 0.5);
        // drag pulls the petal's speed towards the wind's (light petals follow it faster)
        const drag = 1.6 / (0.6 + p.depth * 0.6);
        p.vx += (wx * p.depth - p.vx) * Math.min(drag * dt, 1);
        p.vy += (fall + wy - p.vy) * Math.min(drag * 0.8 * dt, 1);

        p.sway += p.swayFreq * dt;
        p.x += (p.vx + Math.cos(p.sway) * p.swayAmp * p.depth) * dt;
        p.y += p.vy * dt - dy * 0.3 * p.depth;
        p.flip += p.flipSpeed * dt * (1 + Math.abs(p.vx) / 180);
        p.rot += (p.spin + p.vx * 0.006) * dt;

        // off the bottom: start again at the top; off a side: come back on the other
        if (p.y > H + 30 || p.y < -H) Object.assign(p, make(false));
        else if (p.x < -40) p.x = W + 30;
        else if (p.x > W + 60) p.x = -30;

        const cos = Math.cos(p.flip);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        // squash on one axis to fake the 3D tumble; show the paler back when it turns over
        ctx.scale(0.85 + 0.15 * Math.abs(Math.sin(p.flip)), Math.max(Math.abs(cos), 0.18));
        ctx.globalAlpha = 0.75 + p.depth * 0.25;
        ctx.drawImage(cos >= 0 ? p.front : p.back, -p.size / 2, -p.size / 2, p.size, p.size);
      }
      ctx.globalAlpha = 1;
    };
    raf = requestAnimationFrame(tick);

    const onResize = () => {
      resize();
      const n = count();
      if (n > petals.length) petals = petals.concat(Array.from({ length: n - petals.length }, () => make(true)));
      else petals.length = n;
    };
    addEventListener('resize', onResize);
    // a hidden tab gets no frames; don't let the first one back jump
    const onVis = () => {
      last = performance.now();
      lastScroll = scrollY;
    };
    document.addEventListener('visibilitychange', onVis);

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('sakura-gust', onGust);
      removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[35] h-full w-full" />;
}
