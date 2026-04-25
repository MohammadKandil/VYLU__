import React, { useRef } from "react";
import { motion, useScroll, useTransform, MotionValue, useSpring } from "framer-motion";

interface WordProps {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
  key?: React.Key;
}

const Word = ({ children, progress, range }: WordProps) => {
  const opacity = useTransform(progress, range, [0.2, 1]);
  const y = useTransform(progress, range, [20, 0]);
  const glowOpacity = useTransform(progress, [range[1] - 0.05, range[1]], [0, 1]);
  
  const filter = useTransform(
    glowOpacity,
    (val) => `drop-shadow(0 0 ${val * 15}px rgba(46, 91, 255, ${val * 0.6}))`
  );

  return (
    <span className="relative inline-block mr-[0.25em] mt-[0.25em]">
      <motion.span
        style={{ opacity, y, filter }}
        className="inline-block will-change-transform bg-gradient-to-r from-vylu-400 to-vylu-200 bg-clip-text text-transparent py-4 px-1"
      >
        {children}
      </motion.span>
    </span>
  );
};

export const ScrollLinkedTextReveal = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  const text = "Your notes are chaos. Vylu is the cure.";
  const words = text.split(" ");

  return (
    <section ref={containerRef} className="relative w-full h-[150vh] md:h-[300vh]">
      <div className="sticky top-0 h-screen w-full flex items-center justify-center overflow-hidden bg-transparent">
        <div className="max-w-5xl mx-auto px-6 text-center flex flex-wrap justify-center">
          <h1 className="text-5xl md:text-8xl font-bold tracking-tighter leading-none flex flex-wrap justify-center">
            {words.map((word, i) => {
              // Finish the animation at 80% of the scroll so it stays fully revealed before scrolling away
              const totalAnimationProgress = 0.8;
              const start = (i / words.length) * totalAnimationProgress;
              const end = ((i + 1) / words.length) * totalAnimationProgress;
              return (
                <Word key={i} progress={smoothProgress} range={[start, end]}>
                  {word}
                </Word>
              );
            })}
          </h1>
        </div>
      </div>
    </section>
  );
};
