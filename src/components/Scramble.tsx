import { useEffect, useRef, type ElementType } from 'react';

// Hacker-style "decode": each letter flickers through random glyphs, then settles,
// left to right. Letters keep their real width the whole time (the glyph is drawn by
// CSS over the hidden letter, see .scr-ch in index.css), so nothing around them moves.

const GLYPHS = '!<>-_\\/[]{}=+*^?#$%&01ABCDEFGHKXZ';
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const glyph = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];

/** Decode every `.scr-ch` letter inside `root`. Returns a function that stops it. */
export function scrambleLetters(root: Element, duration = 900) {
  const letters = Array.from(root.querySelectorAll<HTMLElement>('.scr-ch'));
  if (!letters.length || calm()) return () => {};
  const n = letters.length;
  const settle = letters.map((_, i) => 120 + (i / Math.max(n - 1, 1)) * (duration - 120) + Math.random() * 60);
  letters.forEach((el) => (el.dataset.ch = glyph()));
  const start = performance.now();
  let last = start;
  let raf = 0;
  const tick = (now: number) => {
    const t = now - start;
    // a new glyph about 20 times a second reads as flicker; every frame is just noise
    const swap = now - last > 50;
    if (swap) last = now;
    let busy = false;
    letters.forEach((el, i) => {
      if (t >= settle[i]) {
        if (el.dataset.ch !== undefined) delete el.dataset.ch;
        return;
      }
      busy = true;
      if (swap) el.dataset.ch = glyph();
    });
    raf = busy ? requestAnimationFrame(tick) : 0;
  };
  raf = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(raf);
    letters.forEach((el) => delete el.dataset.ch);
  };
}

/** The letters of `text` as `.scr-ch` spans; words stay whole so the line still wraps between them. */
export function ScrambleLetters({ text }: { text: string }) {
  const words = text.split(' ');
  return (
    <>
      {words.map((w, i) => (
        <span key={i}>
          <span className="inline-block whitespace-nowrap">
            {[...w].map((ch, k) => (
              <span key={k} className="scr-ch">
                {ch}
              </span>
            ))}
          </span>
          {i < words.length - 1 && ' '}
        </span>
      ))}
    </>
  );
}

type Props = {
  text: string;
  className?: string;
  as?: ElementType;
  /** Decode when this turns true. Leave out to decode when it scrolls into view. */
  trigger?: boolean;
  duration?: number;
  /** Seconds to wait after the trigger before decoding. */
  delay?: number;
  style?: React.CSSProperties;
};

/** Text that decodes itself from random glyphs. Screen readers get the plain text. */
export function Scramble({ text, className, as: Tag = 'span', trigger, duration = 900, delay = 0, style }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || calm()) return;
    if (trigger === false) {
      // still waiting: show it encrypted
      el.querySelectorAll<HTMLElement>('.scr-ch').forEach((c) => (c.dataset.ch = glyph()));
      return;
    }
    let stop = () => {};
    let timer = 0;
    const run = () => {
      timer = window.setTimeout(() => (stop = scrambleLetters(el, duration)), delay * 1000);
    };
    if (trigger === true) {
      run();
      return () => {
        clearTimeout(timer);
        stop();
      };
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        run();
      },
      { rootMargin: '0px 0px -40px 0px' },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(timer);
      stop();
    };
  }, [trigger, duration, delay, text]);

  return (
    <Tag ref={ref} className={className} style={style}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        <ScrambleLetters text={text} />
      </span>
    </Tag>
  );
}
