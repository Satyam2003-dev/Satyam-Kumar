// Original hand-drawn style decorations. They inherit color from `currentColor`
// so they follow the theme, and they are hidden from assistive technology.
type D = { className?: string; style?: React.CSSProperties };
const base = { 'aria-hidden': true, focusable: false, 'data-repel': true } as const;

export const Sparkle = ({ className, style }: D) => (
  <svg {...base} viewBox="0 0 40 40" className={className} style={style}>
    <path d="M20 2 C22 14 26 18 38 20 C26 22 22 26 20 38 C18 26 14 22 2 20 C14 18 18 14 20 2Z" fill="currentColor" stroke="var(--border)" strokeWidth="2.5" strokeLinejoin="round" />
  </svg>
);

export const Star = ({ className, style }: D) => (
  <svg {...base} viewBox="0 0 48 48" className={className} style={style}>
    <path
      d="M24 3 L29.5 17.5 L45 18 L33 27.6 L37.2 43 L24 34.2 L10.8 43 L15 27.6 L3 18 L18.5 17.5 Z"
      fill="currentColor"
      stroke="var(--border)"
      strokeWidth="3"
      strokeLinejoin="round"
    />
  </svg>
);

export const Plus = ({ className, style }: D) => (
  <svg {...base} viewBox="0 0 24 24" className={className} style={style}>
    <path d="M12 3v18M3 12h18" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
  </svg>
);

/** Curvy hand-drawn arrow. Points to the bottom-right by default. */
export const Arrow = ({ className, style }: D) => (
  <svg {...base} viewBox="0 0 120 90" className={className} style={style} fill="none">
    <path d="M6 10 C30 4 58 12 62 34 C66 56 38 60 40 44 C42 30 70 36 84 52 C92 61 98 70 104 80" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" />
    <path d="M90 76 L105 82 L106 66" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ArrowShort = ({ className, style }: D) => (
  <svg {...base} viewBox="0 0 90 50" className={className} style={style} fill="none">
    <path d="M4 36 C24 10 52 6 80 18" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" />
    <path d="M66 8 L82 18 L68 30" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Squiggle = ({ className, style }: D) => (
  <svg {...base} viewBox="0 0 140 24" className={className} style={style} fill="none">
    <path d="M3 14 C13 2 21 2 29 12 C37 22 45 22 53 12 C61 2 69 2 77 12 C85 22 93 22 101 12 C109 2 117 2 125 12 C129 17 133 18 137 16" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" />
  </svg>
);

/** Sketchy double underline for headings. */
export const Underline = ({ className, style }: D) => (
  <svg {...base} viewBox="0 0 300 26" preserveAspectRatio="none" className={className} style={style} fill="none">
    <path d="M4 15 C70 7 160 5 296 10" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
    <path d="M24 22 C100 15 190 14 270 17" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity=".7" />
  </svg>
);

/** Loose sketched circle, drawn twice slightly offset. */
export const SketchCircle = ({ className, style }: D) => (
  <svg {...base} viewBox="0 0 200 120" preserveAspectRatio="none" className={className} style={style} fill="none">
    <path d="M100 8 C160 6 194 28 192 60 C190 96 146 114 96 112 C44 110 8 92 8 60 C8 28 46 10 110 12 C150 14 178 26 186 40" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
  </svg>
);

export const Heart = ({ className, style }: D) => (
  <svg {...base} viewBox="0 0 40 36" className={className} style={style}>
    <path d="M20 33 L6 19 C0 13 3 3 11 3 C15 3 18 6 20 9 C22 6 25 3 29 3 C37 3 40 13 34 19 Z" fill="currentColor" stroke="var(--border)" strokeWidth="2.6" strokeLinejoin="round" />
  </svg>
);

export const Flower = ({ className, style }: D) => (
  <svg {...base} viewBox="0 0 60 60" className={className} style={style}>
    {[0, 72, 144, 216, 288].map((r) => (
      <ellipse key={r} cx="30" cy="15" rx="9" ry="13" fill="currentColor" stroke="var(--border)" strokeWidth="2.5" transform={`rotate(${r} 30 30)`} />
    ))}
    <circle cx="30" cy="30" r="8" fill="#FFE7A8" stroke="var(--border)" strokeWidth="2.5" />
  </svg>
);

export const Spiral = ({ className, style }: D) => (
  <svg {...base} viewBox="0 0 60 60" className={className} style={style} fill="none">
    <path d="M30 30 C30 26 36 26 36 31 C36 38 25 38 24 30 C23 20 40 18 42 31 C44 44 22 48 18 32 C14 16 36 8 48 22" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
  </svg>
);

export const Blob = ({ className, style }: D) => (
  <svg aria-hidden focusable={false} viewBox="0 0 200 200" className={className} style={style}>
    <path d="M152 46 C182 76 184 128 152 158 C120 188 64 186 36 152 C8 118 18 64 52 38 C86 12 122 16 152 46Z" fill="currentColor" />
  </svg>
);

/** Speech bubble with a tail at the bottom-left. Children are the text. */
export const SpeechBubble = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={`relative ${className ?? ''}`}>
    <div className="sticker-sm relative z-10 px-4 py-3 text-center" style={{ borderRadius: '1.4rem' }}>
      {children}
    </div>
    <svg aria-hidden viewBox="0 0 40 30" className="absolute -bottom-[22px] left-8 z-20 h-[30px] w-[40px]">
      <path d="M2 0 L10 26 L30 0" fill="var(--surface)" stroke="var(--border)" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="0" y="-4" width="34" height="5" fill="var(--surface)" />
    </svg>
  </div>
);
