"use client";

import React, { useEffect, useState } from "react";
import { motion, useSpring, useMotionValue } from "motion/react";

export const CursorGlow = () => {
  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const springConfig1 = { damping: 30, stiffness: 500 };
  const springConfig2 = { damping: 20, stiffness: 300 };
  const springConfig3 = { damping: 15, stiffness: 150 };

  const springX1 = useSpring(mouseX, springConfig1);
  const springY1 = useSpring(mouseY, springConfig1);
  const springX2 = useSpring(mouseX, springConfig2);
  const springY2 = useSpring(mouseY, springConfig2);
  const springX3 = useSpring(mouseX, springConfig3);
  const springY3 = useSpring(mouseY, springConfig3);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX, mouseY]);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Layer 1: Sharpest */}
      <motion.div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(800px circle at ${springX1}px ${springY1}px, rgba(46, 91, 255, 0.6), transparent 80%)`,
        }}
      />
      {/* Layer 2: Medium */}
      <motion.div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(1000px circle at ${springX2}px ${springY2}px, rgba(46, 91, 255, 0.5), transparent 80%)`,
        }}
      />
      {/* Layer 3: Broadest/Slowest (The Wave) */}
      <motion.div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(1500px circle at ${springX3}px ${springY3}px, rgba(46, 91, 255, 0.4), transparent 80%)`,
        }}
      />
    </div>
  );
};
