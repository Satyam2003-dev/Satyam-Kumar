import { useEffect, useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, usePresence } from 'motion/react';
import { X } from 'lucide-react';
import { lockScroll } from '../hooks/smoothScroll';

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /**
   * The element the dialog grows out of (and shrinks back into), such as the card
   * that opened it. Without it the dialog rises from the bottom.
   */
  origin?: () => HTMLElement | null | undefined;
  /** Called once the closing animation has finished. */
  onClosed?: () => void;
};

const RADIUS = 28; // --radius-card, 1.75rem
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Where the dialog would have to be to sit exactly on `from`: moved and scaled to its
 * width, and cut to its height, so its picture and title line up with the card's.
 * Uniform scale plus a clip, never a squash, so the text never stretches mid-way.
 */
function cardFrame(from: HTMLElement, panel: HTMLElement): Keyframe {
  const c = from.getBoundingClientRect();
  const p = panel.getBoundingClientRect();
  const s = c.width / p.width;
  const cut = Math.max(0, p.height - c.height / s);
  return {
    transform: `translate(${c.left - p.left}px, ${c.top - p.top}px) scale(${s})`,
    clipPath: `inset(0px 0px ${cut}px 0px round ${RADIUS / s}px)`,
  };
}
const OPEN: Keyframe = { transform: 'none', clipPath: `inset(0px 0px 0px 0px round ${RADIUS}px)` };

function Panel({ panel, title, onClose, origin, children }: { panel: RefObject<HTMLDivElement | null>; title: string; onClose: () => void; origin?: Props['origin']; children: ReactNode }) {
  const [present, safeToRemove] = usePresence();
  const morphed = useRef(false);

  // opening: before the first paint, so the dialog is never seen in its final place first
  useLayoutEffect(() => {
    const el = panel.current;
    if (!el) return;
    const from = origin?.();
    if (from && !calm()) {
      morphed.current = true;
      el.style.transformOrigin = '0 0';
      el.animate([cardFrame(from, el), OPEN], { duration: 620, easing: 'cubic-bezier(.2,.85,.22,1)' });
    } else if (!calm()) {
      el.animate([{ opacity: 0, transform: 'translateY(60px) scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1.15)' });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // closing: back into the card, then let AnimatePresence remove it
  useEffect(() => {
    if (present) return;
    const el = panel.current;
    const from = origin?.();
    if (!el || calm()) return void safeToRemove?.();
    el.scrollTop = 0;
    const a =
      morphed.current && from
        ? el.animate([OPEN, cardFrame(from, el)], { duration: 440, easing: 'cubic-bezier(.55,0,.75,.2)', fill: 'forwards' })
        : el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(40px) scale(.96)' }], { duration: 200, fill: 'forwards' });
    a.onfinish = () => safeToRemove?.();
  }, [present]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      data-lenis-prevent
      className="sticker relative max-h-[90dvh] w-full max-w-3xl overflow-y-auto overscroll-contain"
    >
      <button
        type="button"
        onClick={onClose}
        data-autofocus
        className="sticker-sm absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center !rounded-full bg-lime text-charcoal transition-transform hover:rotate-90"
        aria-label="Close"
      >
        <X size={20} strokeWidth={3} />
      </button>
      {children}
    </div>
  );
}

/** Accessible dialog: focus moves in, Tab stays inside, Esc closes, focus returns. */
export function Modal({ open, onClose, title, children, origin, onClosed }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement as HTMLElement;
    lockScroll(true);
    const t = setTimeout(() => panel.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true }), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener('keydown', onKey);
      lockScroll(false);
      opener.current?.focus({ preventScroll: true });
    };
  }, [open, onClose]);

  return createPortal(
    <AnimatePresence onExitComplete={onClosed}>
      {open && (
        <div key="dialog" className="fixed inset-0 z-[100] flex items-end justify-center p-3 sm:items-center sm:p-6">
          <motion.div
            className="absolute inset-0 bg-[#171922]/60 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          />
          <Panel panel={panel} title={title} onClose={onClose} origin={origin}>
            {children}
          </Panel>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
