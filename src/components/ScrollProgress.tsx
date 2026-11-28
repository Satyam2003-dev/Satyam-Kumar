import { motion, useScroll, useSpring } from 'motion/react';

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden
      className="fixed inset-x-0 top-0 z-[60] h-1.5 origin-left"
      style={{ scaleX, background: 'linear-gradient(90deg, var(--sky), var(--lav), var(--pink), var(--lime))' }}
    />
  );
}
