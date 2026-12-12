import { Brain, Cloud, Database, Heart, KeyRound, Link2, ScanLine, Sparkles } from 'lucide-react';
import { AvatarBadge } from './Avatar';

/**
 * Project thumbnails built from code + Satyam's avatar: a themed scene per project
 * (no drawn character art). Uses only facts from the resume.
 * Every moving part is a CSS animation (.pc-* in index.css): it pauses off screen
 * with the rest of the section and stays still for visitors who prefer less motion.
 */

// neural network: 3 inputs → 4 hidden → 2 outputs
const IN = [[10, 15], [10, 45], [10, 75]];
const HID = [[60, 10], [60, 35], [60, 60], [60, 82]];
const OUT = [[110, 30], [110, 62]];
const edges = [...IN.flatMap((a) => HID.map((b) => [a, b, 0])), ...HID.flatMap((a) => OUT.map((b) => [a, b, 1]))] as [number[], number[], number][];

export function ProjectCover({ id }: { id: string }) {
  if (id === 'mri') {
    return (
      <div className="@container relative aspect-[16/10] w-full overflow-hidden bg-[#1D2A42] text-white">
        <div
          aria-hidden
          className="absolute inset-0 opacity-40"
          style={{ backgroundImage: 'linear-gradient(#2F4366 1px, transparent 1px), linear-gradient(90deg, #2F4366 1px, transparent 1px)', backgroundSize: '28px 28px' }}
        />
        <div aria-hidden className="pc-glow absolute left-[8%] top-[12%] h-[68%] w-[46%] rounded-full bg-[radial-gradient(circle,rgba(117,185,215,.45),transparent_70%)]" />
        {/* data pixels drifting up out of the scan */}
        {[14, 22, 31, 40, 27, 18].map((x, i) => (
          <span
            key={i}
            aria-hidden
            className="pc-pixel absolute bottom-[22%] aspect-square w-[1.2cqw] rounded-[2px]"
            style={{ left: `${x}%`, background: ['#B6FF1F', '#FF94C2', '#1FB2FF'][i % 3], animationDelay: `${-i * 0.55}s` }}
          />
        ))}
        {/* brain scan */}
        <div className="absolute left-[10%] top-[14%] grid aspect-square w-[34%] place-items-center rounded-full border-2 border-sky/70 bg-[#0F1626]/70">
          {/* radar ring */}
          <svg aria-hidden viewBox="0 0 100 100" className="pc-spin absolute -inset-[8%] h-[116%] w-[116%]">
            <circle cx="50" cy="50" r="48" fill="none" stroke="#1FB2FF" strokeWidth="1.4" strokeDasharray="7 6" opacity=".75" />
            <circle cx="50" cy="2" r="2.6" fill="#B6FF1F" />
          </svg>
          <Brain className="pc-brain h-[62%] w-[62%] text-pink" strokeWidth={1.6} />
          {/* the beam sweeps the whole scan, a glowing band trailing its line */}
          <span aria-hidden className="absolute inset-[5%] overflow-hidden rounded-full">
            <span className="pc-beam absolute inset-x-0 top-0 h-1/4 border-b-2 border-lime bg-gradient-to-b from-transparent to-lime/35" />
          </span>
          <ScanLine className="pc-ping absolute -right-2 -top-2 h-7 w-7 rounded-lg bg-lime p-1 text-charcoal" />
        </div>
        {/* four MRI classes: the model "picks" one after another */}
        <ul aria-hidden className="absolute bottom-[9%] left-[8%] flex gap-[1.6cqw]">
          {['#B6FF1F', '#1FB2FF', '#A07CFF', '#FF6B57'].map((c, i) => (
            <li
              key={c}
              className="pc-class grid aspect-square w-[9.5cqw] max-w-11 place-items-center rounded-lg border-2 border-sky/70 bg-[#0F1626]"
              style={{ ['--c' as string]: c, animationDelay: `${i}s` }}
            >
              <span className="pc-dot aspect-square w-[45%] rounded-full opacity-80" style={{ background: c, animationDelay: `${i}s` }} />
            </li>
          ))}
        </ul>
        {/* neural network with signals running through it */}
        <svg aria-hidden viewBox="0 0 120 90" className="absolute right-[3%] top-[11%] w-[16%] overflow-visible">
          {edges.map(([[x1, y1], [x2, y2]], i) => (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1FB2FF" strokeWidth="1.5" opacity=".7" />
          ))}
          {edges.map(([[x1, y1], [x2, y2], layer], i) => (
            <line
              key={`s${i}`}
              className="pc-signal"
              pathLength={100}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#B6FF1F"
              strokeWidth="2.4"
              strokeLinecap="round"
              style={{ animationDelay: `${layer * 0.6 + (i % 4) * 0.12}s` }}
            />
          ))}
          {[...IN, ...HID, ...OUT].map(([x, y], i) => (
            <circle
              key={i}
              className="pc-node"
              cx={x}
              cy={y}
              r="6"
              fill={['#B6FF1F', '#FF94C2', '#A07CFF'][i % 3]}
              stroke="#fff"
              strokeWidth="2"
              style={{ animationDelay: `${i < 3 ? 0 : i < 7 ? 0.55 : 1.15}s` }}
            />
          ))}
        </svg>
        <div className="absolute left-[45%] top-[11%] flex flex-col items-start gap-[1.4cqw] whitespace-nowrap text-[clamp(0.5625rem,2.7cqw,0.75rem)] font-extrabold leading-snug">
          <span className="pc-shine relative overflow-hidden rounded-full bg-lime px-[0.8em] py-[0.3em] text-charcoal">91% val. acc.</span>
          <span className="rounded-full bg-white/15 px-[0.8em] py-[0.3em]">6,400+ MRI images</span>
        </div>
        <AvatarBadge size="h-[44%] aspect-square w-auto" ring="var(--lime)" className="absolute bottom-[8%] right-[6%]" sticker={<Sparkles size={18} />} alt="" />
      </div>
    );
  }

  return (
    <div className="@container relative aspect-[16/10] w-full overflow-hidden bg-[#EFE8FB]">
      <div aria-hidden className="pc-breathe absolute -right-10 -top-10 h-[90%] aspect-square rounded-full bg-pink/60" />
      {/* little hearts and links floating up from the phone: people visiting the page */}
      {[
        { I: Heart, x: '44%', c: '#FF6B8B', d: 0 },
        { I: Link2, x: '52%', c: '#6B35FF', d: -1.4 },
        { I: Heart, x: '60%', c: '#FF94C2', d: -2.8 },
      ].map(({ I, x, c, d }, i) => (
        <I key={i} aria-hidden className="pc-float-up absolute top-[14%] h-[4cqw] w-[4cqw]" style={{ left: x, color: c, animationDelay: `${d}s` }} fill={I === Heart ? c : 'none'} />
      ))}
      {/* phone with link buttons, each one tapped in turn */}
      <div className="pc-bob absolute left-[38%] top-[8%] h-[84%] aspect-[9/17] rounded-[1.4rem] border-[3px] border-[#25354D] bg-[#25354D] p-1.5 shadow-[4px_4px_0_rgba(37,53,77,.25)]">
        <div className="flex h-full flex-col items-center gap-[6%] rounded-[1rem] bg-[#FDF7FB] px-[8%] pt-[12%]">
          <span className="pc-hop aspect-square w-[34%] rounded-full border-2 border-[#25354D] bg-lav" />
          <span className="h-[3%] w-[60%] rounded-full bg-[#25354D]/60" />
          {['#1FB2FF', '#FF94C2', '#B6FF1F', '#A07CFF'].map((c, i) => (
            <span
              key={c}
              className="pc-tap relative flex h-[9%] w-full items-center rounded-full border-2 border-[#25354D] px-[6%]"
              style={{ background: c, animationDelay: `${i * 1.5}s` }}
            >
              <Link2 className="h-3 w-3 text-[#25354D]" />
              <span aria-hidden className="pc-ripple absolute right-[14%] top-1/2 aspect-square h-[150%] rounded-full border-2 border-[#25354D]" style={{ animationDelay: `${i * 1.5}s` }} />
              <span aria-hidden className="pc-plus absolute -right-[12%] -top-[90%] text-[2.2cqw] font-black text-[#25354D]" style={{ animationDelay: `${i * 1.5}s` }}>
                +1
              </span>
            </span>
          ))}
        </div>
      </div>
      {/* stack chips */}
      {[
        { I: KeyRound, label: 'Google OAuth', cls: 'right-[3%] top-[12%]', bg: '#FFD23F' },
        { I: Database, label: 'MongoDB', cls: 'right-[3%] top-[42%]', bg: '#B9E6B5' },
        { I: Cloud, label: 'AWS', cls: 'right-[6%] top-[72%]', bg: '#fff' },
      ].map(({ I, label, cls, bg }, i) => (
        <span
          key={label}
          className={`pc-chip absolute ${cls} inline-flex items-center gap-[0.4em] whitespace-nowrap rounded-full border-2 border-[#25354D] px-[0.8em] py-[0.3em] text-[clamp(0.5625rem,2.8cqw,0.75rem)] font-extrabold leading-snug text-[#25354D] shadow-[2px_2px_0_rgba(37,53,77,.3)]`}
          style={{ background: bg, animationDelay: `${-i * 1.1}s` }}
        >
          <I className="pc-icon h-[1.15em] w-[1.15em]" style={{ animationDelay: `${i * 0.9}s` }} /> {label}
        </span>
      ))}
      <AvatarBadge size="h-[52%] aspect-square w-auto" ring="var(--pink)" className="absolute bottom-[10%] left-[6%]" sticker="" alt="" />
    </div>
  );
}
