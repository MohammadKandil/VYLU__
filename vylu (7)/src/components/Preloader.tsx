import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";

export const Preloader = ({ onComplete }: { onComplete: () => void }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(onComplete, 500);
          return 100;
        }
        return prev + Math.random() * 15;
      });
    }, 150);

    return () => clearInterval(timer);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, y: -100 }}
      transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#02040a] text-white"
    >
      <div className="relative flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-8 flex items-center gap-4"
        >
          <svg width="40" height="40" viewBox="0 0 120 100" fill="white" xmlns="http://www.w3.org/2000/svg">
            <path d="M10 15 H 30 C 45 15 50 30 50 50 L 50 85 H 40 L 40 55 C 40 45 35 35 20 35 H 10 V 15 Z" />
            <path d="M55 15 H 70 V 85 H 55 V 15 Z" />
            <path d="M110 85 H 90 C 75 85 70 70 70 50 L 70 15 H 80 L 80 45 C 80 55 85 65 100 65 H 110 V 85 Z" />
          </svg>
          <div className="text-2xl font-black tracking-tighter md:text-4xl">
            VYLU
          </div>
        </motion.div>
        
        <div className="h-[2px] w-64 overflow-hidden rounded-full bg-white/10 md:w-96">
          <motion.div
            className="h-full bg-gradient-to-r from-vylu-600 via-vylu-400 to-vylu-200"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.2 }}
          />
        </div>
        
        <div className="mt-4 font-mono text-sm opacity-50">
          {Math.round(progress)}%
        </div>
      </div>

      <div className="absolute bottom-10 left-10 overflow-hidden">
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-xs uppercase tracking-widest opacity-30"
        >
          Initializing AI Study Assistant...
        </motion.p>
      </div>
    </motion.div>
  );
};
