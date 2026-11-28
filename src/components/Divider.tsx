// Playful edges between sections. Each one is painted in the colour of the
// section above, so the two blend like a torn page or a wave.
type Variant = 'wave' | 'scallop' | 'zigzag' | 'drip';

const paths: Record<Variant, string> = {
  wave: 'M0 0 H1440 V22 C1320 58 1200 4 1080 26 C960 50 840 6 720 28 C600 50 480 4 360 28 C240 52 120 8 0 34 Z',
  scallop:
    'M0 0 H1440 V18 ' +
    Array.from({ length: 24 }, (_, i) => `A30 30 0 0 1 ${1440 - (i + 1) * 60} 18`).join(' ') +
    ' Z',
  zigzag: 'M0 0 H1440 V20 ' + Array.from({ length: 36 }, (_, i) => `L${1440 - i * 40 - 20} ${i % 2 ? 20 : 40} L${1440 - (i + 1) * 40} 20`).join(' ') + ' Z',
  drip: 'M0 0 H1440 V16 C1380 16 1370 52 1330 52 C1290 52 1290 16 1200 16 C1060 16 1040 40 980 40 C920 40 920 16 800 16 C700 16 690 58 640 58 C590 58 590 16 480 16 C380 16 370 36 320 36 C270 36 260 16 160 16 C90 16 80 46 40 46 C10 46 10 16 0 16 Z',
};

export function Divider({ color, variant = 'wave', flip = false }: { color: string; variant?: Variant; flip?: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 60"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute inset-x-0 top-0 z-[1] h-8 w-full -translate-y-px md:h-12 ${flip ? '-scale-x-100' : ''}`}
    >
      <path d={paths[variant]} fill={color} />
    </svg>
  );
}
