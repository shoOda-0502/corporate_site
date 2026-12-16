"use client";

import { motion, useScroll, useSpring } from "framer-motion";

/**
 * ヒーロー映像の「光の線」を、ページ全体に通す。
 * 読み進めた分だけ、左端の線に光が灯っていく。
 */
export default function LightLine() {
  const { scrollYProgress } = useScroll();
  const scaleY = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed bottom-0 left-6 top-0 z-30 hidden w-px bg-stone/20 lg:block xl:left-8"
    >
      <motion.div
        className="h-full w-full origin-top bg-light shadow-[0_0_12px_rgba(228,173,102,0.55)]"
        style={{ scaleY }}
      />
    </div>
  );
}
