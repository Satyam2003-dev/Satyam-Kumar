import { Sparkle } from './Doodles';

const lines = [
  'no cap, I ship secure',
  "it's giving least privilege",
  'vibe check: pipeline green',
  'main character energy',
  'rotate your keys, bestie',
  'living rent-free in my terminal',
  'W deploy, zero drama',
  'touch grass after the release',
];

/** A tilted sticker strip of Gen Z one-liners between sections. */
/**
 * `above` / `below` are the colours the neighbouring sections end and start on: the strip's
 * wrapper blends from one to the other, so there is no step at either edge.
 */
export function SlangMarquee({
  tone = 'lime',
  reverse = false,
  above = 'var(--bg)',
  below = 'var(--bg)',
}: {
  tone?: 'lime' | 'pink';
  reverse?: boolean;
  above?: string;
  below?: string;
}) {
  return (
    <div aria-hidden data-anim-zone className="relative z-[2] overflow-hidden py-6" style={{ background: `linear-gradient(180deg, ${above}, ${below})` }}>
      <div
        className={`${reverse ? 'rotate-1' : '-rotate-1'} -mx-[4vw] w-[calc(100%+8vw)] overflow-hidden border-y-[2.5px] border-border py-2.5 text-charcoal [[data-theme=dark]_&]:bg-[#141416] ${tone === 'lime' ? 'bg-lime [[data-theme=dark]_&]:text-lime' : 'bg-pink [[data-theme=dark]_&]:text-pink'}`}
      >
        <div data-marquee className="flex w-max motion-safe:[animation:marquee_68s_linear_infinite]" style={{ animationDirection: reverse ? 'reverse' : 'normal' }}>
          {[0, 1].map((k) => (
            <div key={k} className="flex shrink-0 items-center">
              {[...lines, ...lines].map((l, i) => (
                <span key={i} className="flex items-center gap-5 px-5 font-hand text-2xl font-bold md:text-[1.7rem]">
                  {l}
                  <Sparkle className="h-5 w-5 text-white" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
