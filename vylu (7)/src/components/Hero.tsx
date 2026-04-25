import React, { useState, useRef } from "react";
import { Paperclip, Bot, ChevronRight } from "lucide-react";
import { motion } from "motion/react";

export const Hero = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSuggestion, setSelectedSuggestion] = useState<string | null>(null);
  const typingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const typeSuggestion = (text: string) => {
    if (typingIntervalRef.current) {
      clearTimeout(typingIntervalRef.current as unknown as number);
    }

    setSearchQuery("");
    let currentText = "";
    let i = 0;
    
    const type = () => {
      if (i < text.length) {
        const char = text.charAt(i);
        currentText += char;
        setSearchQuery(currentText);
        i++;
        
        let delay = Math.random() * 50 + 30; // Base human speed (30-80ms)

        // Longer pause for spaces and punctuation
        if (char === " ") {
          delay = Math.random() * 100 + 100;
        } else if ([",", ".", "!", "?"].includes(char)) {
          delay = Math.random() * 200 + 200;
        }

        // Occasional "thinking" pause (more subtle stutter)
        if (Math.random() > 0.96) {
          delay += Math.random() * 400 + 200;
        }

        // Occasional "burst" of speed
        if (Math.random() > 0.9) {
          delay = Math.random() * 20 + 10;
        }
        
        typingIntervalRef.current = setTimeout(type, delay) as unknown as NodeJS.Timeout;
      }
    };

    type();
  };

  return (
    <div className="relative flex min-h-[90vh] flex-col items-center justify-center px-6 pt-20 md:pt-32 pb-10 text-center w-full">
      {/* Background Gradients from Hero1 */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <div className="flex gap-[10rem] rotate-[-20deg] absolute top-[-40rem] right-[-30rem] z-[0] blur-[4rem] skew-[-40deg] opacity-40">
          <div className="w-[10rem] h-[20rem] bg-gradient-to-r from-white to-vylu-300"></div>
          <div className="w-[10rem] h-[20rem] bg-gradient-to-r from-white to-vylu-300"></div>
          <div className="w-[10rem] h-[20rem] bg-gradient-to-r from-white to-vylu-300"></div>
        </div>
        <div className="flex gap-[10rem] rotate-[-20deg] absolute top-[-50rem] right-[-50rem] z-[0] blur-[4rem] skew-[-40deg] opacity-40">
          <div className="w-[10rem] h-[20rem] bg-gradient-to-r from-white to-vylu-300"></div>
          <div className="w-[10rem] h-[20rem] bg-gradient-to-r from-white to-vylu-300"></div>
          <div className="w-[10rem] h-[20rem] bg-gradient-to-r from-white to-vylu-300"></div>
        </div>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto w-full">
        {/* Badge */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex justify-center mb-8"
        >
          <div className="bg-zinc-900/80 backdrop-blur-md border border-white/10 rounded-full px-4 py-2 flex items-center gap-2 w-fit">
            <span className="text-xs flex items-center gap-2 text-vylu-300">
              <motion.div 
                animate={{ 
                  scale: [1, 1.5, 1],
                  opacity: [0.5, 1, 0.5],
                }}
                transition={{ 
                  duration: 2, 
                  repeat: Infinity, 
                  ease: "easeInOut" 
                }}
                className="h-2 w-2 rounded-full bg-vylu-500 shadow-[0_0_8px_#2E5BFF]"
              />
              Introducing AI Study Assistant
            </span>
          </div>
        </motion.div>

        {/* Headline */}
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-4xl sm:text-5xl md:text-5xl lg:text-6xl font-bold leading-tight tracking-tighter break-words text-white mb-6 w-full text-center"
        >
          <span className="block">Master Your Courses with</span>
          <span className="block bg-gradient-to-r from-vylu-400 to-vylu-200 bg-clip-text text-transparent pb-2">
            AI-Powered Study Tools
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-base sm:text-lg md:text-xl text-white/60 max-w-2xl mx-auto mb-12 text-center px-4"
        >
          VYLU helps you organize your notes, prepare for exams, and learn faster with personalized AI guidance.
        </motion.p>

        {/* Command Center */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="relative z-10 max-w-3xl mx-auto w-full flex flex-col gap-4 bg-white/5 backdrop-blur-md md:backdrop-blur-lg border border-white/10 rounded-2xl p-4 md:p-6 shadow-[0_0_80px_-20px_rgba(46,91,255,0.2)] focus-within:shadow-[0_0_100px_-15px_rgba(46,91,255,0.4)] transition-shadow duration-500"
        >
          {/* Search bar */}
          <div className="relative z-10 bg-zinc-900/50 border border-white/10 rounded-2xl p-2 flex items-center transition-all focus-within:border-vylu-400/50 focus-within:ring-1 focus-within:ring-vylu-400/50">
            <div className="flex items-center gap-1 px-1 md:px-2">
              <button className="p-1.5 md:p-2 rounded-xl hover:bg-white/5 transition-all text-white/40 hover:text-white">
                <Paperclip className="w-4 h-4 md:w-5 md:h-5" />
              </button>
              <button className="p-1.5 md:p-2 rounded-xl hover:bg-white/5 transition-all text-vylu-400">
                <Bot className="w-4 h-4 md:w-5 md:h-5" />
              </button>
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="What are you studying today?"
              className="bg-transparent flex-1 outline-none text-white pl-2 placeholder:text-white/20 min-w-0 text-sm md:text-base"
            />
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="group relative flex items-center justify-center overflow-hidden rounded-xl bg-vylu-500 p-2 text-white transition-all hover:bg-vylu-400 ml-1 md:ml-2 shadow-[0_0_15px_rgba(46,91,255,0.5)] shrink-0"
            >
              <ChevronRight className="w-4 h-4 md:w-5 md:h-5" />
            </motion.button>
          </div>

          {/* Suggestion pills */}
          <div className="flex flex-nowrap overflow-x-auto gap-2 no-scrollbar snap-x w-full pb-2 md:pb-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {[
              "Explain Quantum Physics simply",
              "Create a study plan for Biology",
              "Summarize my Calculus notes",
              "Practice quiz for History",
              "Key concepts of Macroeconomics"
            ].map((suggestion, i) => (
              <button 
                key={i}
                onClick={() => {
                  setSelectedSuggestion(suggestion);
                  typeSuggestion(suggestion);
                }}
                className={`snap-center shrink-0 rounded-full px-4 py-1.5 text-sm md:text-base font-medium transition-all border ${
                  selectedSuggestion === suggestion 
                    ? "bg-vylu-500/20 text-vylu-400 border-vylu-400/50" 
                    : "bg-white/5 text-white/60 hover:text-vylu-300 border-white/10 hover:border-vylu-400/50"
                }`}
              >
                {suggestion}
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};
