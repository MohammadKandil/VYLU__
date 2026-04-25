import React from "react";
import { motion } from "motion/react";
import { BrainCircuit, ScanText, Target, Users } from "lucide-react";
import { CursorBorderCard } from "./CursorBorderCard";

const features = [
  {
    title: "AI Tutor Support",
    description: "Get instant, personalized help with complex topics and difficult concepts across any subject.",
    icon: <BrainCircuit className="text-vylu-400" />,
    className: "md:col-span-6",
  },
  {
    title: "Smart Flashcards",
    description: "Automatically generate optimized flashcards from your notes and study materials.",
    icon: <ScanText className="text-vylu-400" />,
    className: "md:col-span-6",
  },
  {
    title: "Exam Readiness",
    description: "Track your progress and identify exactly where you need more focus before the big day.",
    icon: <Target className="text-vylu-400" />,
    className: "md:col-span-6",
  },
  {
    title: "Collaborative Groups",
    description: "Connect with peers, share resources, and study together in real-time virtual environments.",
    icon: <Users className="text-vylu-400" />,
    className: "md:col-span-6",
  },
];

export const Features = () => {
  return (
    <section id="features" className="pt-10 pb-10 w-full px-4">
      <div className="mx-auto w-full max-w-full">
        <div className="mb-12 text-center">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl font-bold tracking-tighter text-white md:text-6xl"
          >
            The Future of <span className="inline-block bg-gradient-to-r from-vylu-400 to-vylu-200 bg-clip-text text-transparent py-4 px-4">Learning</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="mt-4 text-lg text-white/40"
          >
            Stop struggling. Start mastering.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          {features.map((feature, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.5, ease: "easeOut" }}
              className={`${feature.className} will-change-transform`}
            >
              <CursorBorderCard 
                glowColor="rgba(46, 91, 255, 0.7)" 
                className="h-auto md:h-full rounded-2xl"
              >
                {/* Internal Glow */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(46,91,255,0.1)_0%,transparent_60%)] pointer-events-none rounded-[inherit]" />
                
                <div className="relative z-10">
                  <div className="mb-4 md:mb-6 flex h-12 w-12 md:h-14 md:w-14 items-center justify-center rounded-2xl bg-white/5 transition-colors group-hover:bg-vylu-400/10">
                    {React.cloneElement(feature.icon as React.ReactElement<{ className?: string }>, { className: "w-5 h-5 md:w-6 md:h-6" })}
                  </div>
                  <h3 className="mb-2 md:mb-3 text-xl md:text-2xl font-medium text-white tracking-tight">{feature.title}</h3>
                  <p className="text-sm md:text-base leading-relaxed text-white/80">{feature.description}</p>
                </div>
              </CursorBorderCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
