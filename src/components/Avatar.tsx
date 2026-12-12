import { useRef, useState, type ReactNode } from 'react';
import { motion } from 'motion/react';
import faceUrl from '../assets/images/portrait/satyam-face.webp';
import bustUrl from '../assets/images/portrait/satyam-bust.webp';
import portraitSmall from '../assets/images/portrait/satyam-hero-480.webp';
import portraitLarge from '../assets/images/portrait/satyam-hero-736.webp';
import { TechIcon } from './TechIcon';

// Every picture of Satyam on the site comes from avatar.jpg (see `npm run photo`),
// framed differently per section so it never feels repeated.

type Crop = 'face' | 'bust' | 'portrait';
const crops: Record<Crop, { src: string; srcSet?: string; w: number; h: number }> = {
  face: { src: faceUrl, w: 440, h: 440 },
  bust: { src: bustUrl, w: 696, h: 560 },
  portrait: { src: portraitLarge, srcSet: `${portraitSmall} 480w, ${portraitLarge} 736w`, w: 736, h: 1104 },
};

export const PHOTO_ALT = 'Anime-style portrait of Satyam smiling and waving, in a red jacket over a white hoodie with headphones';

export function Photo({ crop, className = '', alt = PHOTO_ALT, sizes, eager }: { crop: Crop; className?: string; alt?: string; sizes?: string; eager?: boolean }) {
  const c = crops[crop];
  return (
    <img
      src={c.src}
      srcSet={c.srcSet}
      sizes={c.srcSet ? (sizes ?? '(min-width: 1800px) 26vw, (min-width: 1024px) 420px, 80vw') : undefined}
      width={c.w}
      height={c.h}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      className={`block object-cover ${className}`}
    />
  );
}

/** Taped instant-photo frame with a handwritten caption. */
export function Polaroid({
  crop,
  src,
  srcSet,
  sizes,
  caption,
  tilt = -3,
  aspect,
  imgClass = '',
  tape = 'var(--lime)',
  className = '',
  alt,
  children,
}: {
  crop?: Crop;
  /** any other image instead of an avatar crop */
  src?: string;
  /** smaller and larger copies of `src`, with the width it is shown at */
  srcSet?: string;
  sizes?: string;
  caption?: string;
  tilt?: number;
  /** CSS aspect-ratio for the photo window, e.g. "4 / 3" */
  aspect?: string;
  /** extra classes for the image, e.g. object-top */
  imgClass?: string;
  tape?: string;
  className?: string;
  alt?: string;
  children?: ReactNode;
}) {
  return (
    <figure
      className={`group relative m-0 rounded-[1.6rem] border-[2.5px] border-border bg-surface p-3 shadow-[7px_7px_0_var(--shadow)] transition-transform duration-500 hover:scale-[1.03] ${className}`}
      style={{ rotate: `${tilt}deg` }}
    >
      <span aria-hidden className="absolute -top-4 left-1/2 z-20 h-8 w-24 -translate-x-1/2 -rotate-3 rounded-sm opacity-90" style={{ background: tape }} />
      <div className="relative overflow-hidden rounded-[1.1rem] border-2 border-border" style={{ aspectRatio: aspect }}>
        {src ? (
          <img src={src} srcSet={srcSet} sizes={sizes} alt={alt ?? ''} loading="lazy" decoding="async" draggable={false} className={`${aspect ? 'absolute inset-0' : ''} block h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05] ${imgClass}`} />
        ) : (
          <Photo crop={crop ?? 'face'} alt={alt} className={`h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.05] ${imgClass}`} />
        )}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-1000 group-hover:translate-x-full"
        />
      </div>
      {caption && <figcaption className="break-words px-1 pt-2.5 text-center font-hand text-[clamp(1.2rem,5.4vw,1.55rem)] font-bold leading-none text-ink">{caption}</figcaption>}
      {children}
    </figure>
  );
}

/** Round avatar with a coloured ring and an optional sticker in the corner. */
export function AvatarBadge({
  size = 'h-28 w-28',
  ring = 'var(--lime)',
  sticker,
  className = '',
  alt,
  glow = false,
}: {
  size?: string;
  ring?: string;
  sticker?: ReactNode;
  className?: string;
  alt?: string;
  glow?: boolean;
}) {
  return (
    // callers may position the badge absolutely; only default to relative when they do not
    <div className={`${className.split(' ').includes('absolute') ? '' : 'relative'} ${size} ${className}`}>
      {glow && <span aria-hidden className="absolute -inset-6 rounded-full bg-[radial-gradient(circle,#FFE7A8_0%,transparent_70%)] motion-safe:animate-pulse" />}
      <div className="relative h-full w-full rounded-full p-1.5 shadow-[4px_4px_0_var(--shadow)]" style={{ background: ring, border: '2.5px solid var(--border)' }}>
        <Photo crop="face" alt={alt} className="h-full w-full rounded-full border-2 border-border" />
      </div>
      {sticker && (
        <span className="absolute -bottom-1 -right-1 grid h-10 w-10 place-items-center rounded-full border-[2.5px] border-border bg-surface text-lg shadow-[2px_2px_0_var(--shadow)]">
          {sticker}
        </span>
      )}
    </div>
  );
}

const orbitIcons = ['aws', 'githubactions', 'linux', 'python', 'iam', 'git', 'mongodb', 'monitor'];

/** Satyam in the middle, his tools orbiting around him. */
export function AvatarOrbit() {
  // hover pushes the icons outwards; a click makes them burst out and spring back
  const [burst, setBurst] = useState(false);
  const timer = useRef(0);
  const pop = () => {
    clearTimeout(timer.current);
    setBurst(true);
    timer.current = window.setTimeout(() => setBurst(false), 380);
  };
  return (
    <div className={`orbit relative mx-auto aspect-square w-full max-w-[20.625rem] ${burst ? 'is-burst' : ''}`}>
      <div aria-hidden className="absolute inset-[6%] rounded-full border-[3px] border-dashed border-lav" />
      <div aria-hidden className="absolute inset-[20%] rounded-full border-[2.5px] border-dotted border-sky" />
      <button
        type="button"
        onClick={pop}
        aria-label="Make the skill icons burst out"
        className="absolute inset-[24%] z-10 cursor-pointer rounded-full transition-transform duration-200 active:scale-95"
      >
        <div className="h-full w-full rounded-full border-[2.5px] border-border bg-lime p-1.5 shadow-[5px_5px_0_var(--shadow)]">
          <Photo crop="face" className="h-full w-full rounded-full border-2 border-border" />
        </div>
      </button>
      {/* the ring rotates; each icon counter-rotates so it stays upright */}
      <ul aria-hidden className="absolute inset-0 motion-safe:animate-[spin_40s_linear_infinite]">
        {orbitIcons.map((icon, i) => {
          const a = (i / orbitIcons.length) * Math.PI * 2;
          return (
            <li
              key={icon}
              className="orbit-item absolute h-[15%] w-[15%]"
              style={{ left: `${50 + Math.cos(a) * 44}%`, top: `${50 + Math.sin(a) * 44}%`, ['--dx' as string]: Math.cos(a).toFixed(3), ['--dy' as string]: Math.sin(a).toFixed(3) }}
            >
              <span className="grid h-full w-full place-items-center rounded-full border-[2.5px] border-[#25354D] bg-white shadow-[2px_2px_0_var(--shadow)] motion-safe:animate-[spin_40s_linear_infinite_reverse]">
                <TechIcon icon={icon} size={22} />
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Small floating chip used around the photos. */
export function PhotoChip({ children, className = '', tone = 'var(--lime)' }: { children: ReactNode; className?: string; tone?: string }) {
  return (
    <motion.span
      className={`absolute z-20 inline-flex items-center gap-1.5 rounded-full border-2 border-border px-3 py-1 text-xs font-extrabold text-charcoal shadow-[2px_2px_0_var(--shadow)] ${className}`}
      style={{ background: tone }}
      initial={{ scale: 0, rotate: -12 }}
      whileInView={{ scale: 1, rotate: -4 }}
      viewport={{ once: true }}
      transition={{ type: 'spring', stiffness: 300, damping: 14, delay: 0.3 }}
    >
      {children}
    </motion.span>
  );
}
