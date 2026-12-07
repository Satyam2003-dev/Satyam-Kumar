import { site } from '../data/profile';

/** Typographic logo: playful tilted letters, a lime full stop and a tiny spark. */
export function Logo({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const tilt = [-6, 4, -3, 5, -4, 3];
  return (
    <span className={`display group relative inline-flex select-none items-end ${size === 'lg' ? 'text-5xl md:text-6xl' : 'text-[1.35rem] sm:text-[1.6rem]'}`} role="img" aria-label={`${site.brand}.`}>
      {site.brand.split('').map((ch, i) => (
        <span
          key={i}
          aria-hidden
          className="inline-block transition-transform duration-300 ease-out group-hover:-translate-y-1"
          style={{ transform: `rotate(${tilt[i % tilt.length]}deg)`, transitionDelay: `${i * 30}ms`, color: i === 3 ? 'var(--logo-accent)' : undefined }}
        >
          {ch}
        </span>
      ))}
      <span aria-hidden className="mb-[0.12em] ml-[0.06em] inline-block h-[0.32em] w-[0.32em] rounded-full border-2 border-border bg-lime" />
      <svg aria-hidden viewBox="0 0 20 20" className="absolute -right-3 -top-2 h-[0.45em] w-[0.45em] text-coral transition-transform duration-500 group-hover:rotate-180">
        <path d="M10 0 C11 7 13 9 20 10 C13 11 11 13 10 20 C9 13 7 11 0 10 C7 9 9 7 10 0Z" fill="currentColor" />
      </svg>
    </span>
  );
}
