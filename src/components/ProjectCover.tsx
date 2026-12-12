import { Brain, Cloud, Database, KeyRound, Link2, ScanLine, Sparkles } from 'lucide-react';
import { AvatarBadge } from './Avatar';

/**
 * Project thumbnails built from code + Satyam's avatar: a themed scene per project
 * (no drawn character art). Uses only facts from the resume.
 */
export function ProjectCover({ id }: { id: string }) {
  if (id === 'mri') {
    return (
      <div className="@container relative aspect-[16/10] w-full overflow-hidden bg-[#1D2A42] text-white">
        <div
          aria-hidden
          className="absolute inset-0 opacity-40"
          style={{ backgroundImage: 'linear-gradient(#2F4366 1px, transparent 1px), linear-gradient(90deg, #2F4366 1px, transparent 1px)', backgroundSize: '28px 28px' }}
        />
        <div aria-hidden className="absolute left-[8%] top-[12%] h-[68%] w-[46%] rounded-full bg-[radial-gradient(circle,rgba(117,185,215,.45),transparent_70%)]" />
        {/* brain scan */}
        <div className="absolute left-[10%] top-[14%] grid aspect-square w-[34%] place-items-center rounded-full border-2 border-sky/70 bg-[#0F1626]/70">
          <Brain className="h-[62%] w-[62%] text-pink" strokeWidth={1.6} />
          <span aria-hidden className="absolute inset-x-[8%] top-1/2 h-0.5 bg-lime/80 motion-safe:animate-[scanline_3.2s_ease-in-out_infinite]" />
          <ScanLine className="absolute -right-2 -top-2 h-7 w-7 rounded-lg bg-lime p-1 text-charcoal" />
        </div>
        {/* four MRI classes */}
        <ul aria-hidden className="absolute bottom-[9%] left-[8%] flex gap-[1.6cqw]">
          {['#B6FF1F', '#1FB2FF', '#A07CFF', '#FF6B57'].map((c) => (
            <li key={c} className="grid aspect-square w-[9.5cqw] max-w-11 place-items-center rounded-lg border-2 border-sky/70 bg-[#0F1626]">
              <span className="aspect-square w-[45%] rounded-full opacity-80" style={{ background: c }} />
            </li>
          ))}
        </ul>
        {/* neural network */}
        <svg aria-hidden viewBox="0 0 120 90" className="absolute right-[3%] top-[11%] w-[16%]">
          {[[10, 15], [10, 45], [10, 75]].flatMap(([x1, y1]) =>
            [[60, 10], [60, 35], [60, 60], [60, 82]].map(([x2, y2]) => <line key={`${x1}${y1}${x2}${y2}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1FB2FF" strokeWidth="1.5" opacity=".7" />)
          )}
          {[[60, 10], [60, 35], [60, 60], [60, 82]].flatMap(([x1, y1]) =>
            [[110, 30], [110, 62]].map(([x2, y2]) => <line key={`b${x1}${y1}${x2}${y2}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1FB2FF" strokeWidth="1.5" opacity=".7" />)
          )}
          {[[10, 15], [10, 45], [10, 75], [60, 10], [60, 35], [60, 60], [60, 82], [110, 30], [110, 62]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="6" fill={['#B6FF1F', '#FF94C2', '#A07CFF'][i % 3]} stroke="#fff" strokeWidth="2" />
          ))}
        </svg>
        <div className="absolute left-[45%] top-[11%] flex flex-col items-start gap-[1.4cqw] whitespace-nowrap text-[clamp(0.5625rem,2.7cqw,0.75rem)] font-extrabold leading-snug">
          <span className="rounded-full bg-lime px-[0.8em] py-[0.3em] text-charcoal">91% val. acc.</span>
          <span className="rounded-full bg-white/15 px-[0.8em] py-[0.3em]">6,400+ MRI images</span>
        </div>
        <AvatarBadge size="h-[44%] aspect-square w-auto" ring="var(--lime)" className="absolute bottom-[8%] right-[6%]" sticker={<Sparkles size={18} />} alt="" />
      </div>
    );
  }

  return (
    <div className="@container relative aspect-[16/10] w-full overflow-hidden bg-[#EFE8FB]">
      <div aria-hidden className="absolute -right-10 -top-10 h-[90%] aspect-square rounded-full bg-pink/60" />
      {/* phone with link buttons */}
      <div className="absolute left-[38%] top-[8%] h-[84%] aspect-[9/17] rounded-[1.4rem] border-[3px] border-[#25354D] bg-[#25354D] p-1.5 shadow-[4px_4px_0_rgba(37,53,77,.25)]">
        <div className="flex h-full flex-col items-center gap-[6%] rounded-[1rem] bg-[#FDF7FB] px-[8%] pt-[12%]">
          <span className="aspect-square w-[34%] rounded-full border-2 border-[#25354D] bg-lav" />
          <span className="h-[3%] w-[60%] rounded-full bg-[#25354D]/60" />
          {['#1FB2FF', '#FF94C2', '#B6FF1F', '#A07CFF'].map((c) => (
            <span key={c} className="flex h-[9%] w-full items-center rounded-full border-2 border-[#25354D] px-[6%]" style={{ background: c }}>
              <Link2 className="h-3 w-3 text-[#25354D]" />
            </span>
          ))}
        </div>
      </div>
      {/* stack chips */}
      {[
        { I: KeyRound, label: 'Google OAuth', cls: 'right-[3%] top-[12%]', bg: '#FFD23F' },
        { I: Database, label: 'MongoDB', cls: 'right-[3%] top-[42%]', bg: '#B9E6B5' },
        { I: Cloud, label: 'AWS', cls: 'right-[6%] top-[72%]', bg: '#fff' },
      ].map(({ I, label, cls, bg }) => (
        <span key={label} className={`absolute ${cls} inline-flex items-center gap-[0.4em] whitespace-nowrap rounded-full border-2 border-[#25354D] px-[0.8em] py-[0.3em] text-[clamp(0.5625rem,2.8cqw,0.75rem)] font-extrabold leading-snug text-[#25354D] shadow-[2px_2px_0_rgba(37,53,77,.3)]`} style={{ background: bg }}>
          <I className="h-[1.15em] w-[1.15em]" /> {label}
        </span>
      ))}
      <AvatarBadge size="h-[52%] aspect-square w-auto" ring="var(--pink)" className="absolute bottom-[10%] left-[6%]" sticker="" alt="" />
    </div>
  );
}
