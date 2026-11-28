import { siGithub, siMedium, siPexels, siUnsplash } from 'simple-icons';

type P = { size?: number; className?: string };

/** GitHub mark from Simple Icons, drawn in the current text colour. */
export const Github = ({ size = 18, className }: P) => (
  <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden focusable="false">
    <path d={siGithub.path} fill="currentColor" />
  </svg>
);

/** Simple "in" glyph for LinkedIn (its logo is not distributed in Simple Icons). */
export const Linkedin = ({ size = 18, className }: P) => (
  <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden focusable="false">
    <rect x="2" y="2" width="20" height="20" rx="4.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
    <path d="M7.5 10.5v6M7.5 7.4v.1M11.5 16.5v-6M11.5 13c0-1.6 1-2.6 2.4-2.6s2.3 1 2.3 2.6v3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

const brand = (path: string) =>
  function BrandIcon({ size = 18, className }: P) {
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden focusable="false">
        <path d={path} fill="currentColor" />
      </svg>
    );
  };

/** Medium, Unsplash and Pexels marks from Simple Icons. */
export const Medium = brand(siMedium.path);
export const Unsplash = brand(siUnsplash.path);
export const Pexels = brand(siPexels.path);
