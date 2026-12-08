"use client";

import { motion, MotionConfig } from "motion/react";
import type { ReactNode } from "react";

export function Reveal({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={false}
        whileHover={{ y: -2 }}
        className="motion-reveal"
        transition={{ duration: 0.18 }}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}
