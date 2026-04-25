/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Preloader } from "./components/Preloader";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { Features } from "./components/Features";
import { ScrollLinkedTextReveal } from "./components/ScrollLinkedTextReveal";
import { Pricing } from "./components/Pricing";
import { CursorBorderCard } from "./components/CursorBorderCard";
import { CursorGlow } from "./components/CursorGlow";
import { Twitter, Linkedin, MessageSquare } from "lucide-react";

export default function LandingPage() {
  const [loading, setLoading] = useState(() => {
    if (typeof window !== "undefined") {
      return !sessionStorage.getItem("vylu-preloader-shown");
    }
    return true;
  });
  const [footerHeight, setFooterHeight] = useState(0);
  const footerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!footerRef.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        setFooterHeight((entry.target as HTMLElement).offsetHeight);
      }
    });
    resizeObserver.observe(footerRef.current);
    return () => resizeObserver.disconnect();
  }, [loading]);

  const handleComplete = () => {
    setLoading(false);
    sessionStorage.setItem("vylu-preloader-shown", "true");
  };

  return (
    <main className="relative min-h-screen bg-[#050505] font-sans selection:bg-vylu-500/30">
      <AnimatePresence>
        {loading && <Preloader onComplete={handleComplete} />}
      </AnimatePresence>

      {!loading && (
        <>
          <CursorGlow />
          
          {/* Main Content Wrapper */}
          <div 
            className="relative z-10 bg-[#02040a] shadow-[0_20px_80px_rgba(0,0,0,0.8)] max-md:!mb-0"
            style={{ marginBottom: footerHeight }}
          >
            {/* Global Ambient Background Animation (Sticky to viewport) */}
            <div className="pointer-events-none sticky top-0 z-0 h-screen w-full overflow-hidden">
              {/* Blob 1 */}
              <motion.div
                animate={{
                  x: ["0%", "25%", "-15%", "0%"],
                  y: ["0%", "-25%", "15%", "0%"],
                  scale: [1, 1.5, 0.8, 1],
                  rotate: [0, 90, 180, 360],
                }}
                transition={{
                  duration: 12,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute -top-[20%] -left-[10%] h-[70vh] w-[70vw] rounded-[40%_60%_70%_30%] bg-[radial-gradient(circle_at_center,#2E5BFF_0%,#1A1A1A_60%,transparent_100%)] opacity-50 blur-[100px]"
              />
              {/* Blob 2 */}
              <motion.div
                animate={{
                  x: ["0%", "-30%", "20%", "0%"],
                  y: ["0%", "25%", "-20%", "0%"],
                  scale: [1, 0.8, 1.4, 1],
                  rotate: [360, 180, 90, 0],
                }}
                transition={{
                  duration: 14,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute top-[10%] -right-[20%] h-[80vh] w-[80vw] rounded-[60%_40%_30%_70%] bg-[radial-gradient(circle_at_center,#2E5BFF_0%,#1A1A1A_60%,transparent_100%)] opacity-40 blur-[100px]"
              />
              {/* Blob 3 */}
              <motion.div
                animate={{
                  x: ["0%", "20%", "-30%", "0%"],
                  y: ["0%", "-15%", "30%", "0%"],
                  scale: [1, 1.3, 0.9, 1],
                  rotate: [0, -90, -180, -360],
                }}
                transition={{
                  duration: 18,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute -bottom-[20%] left-[10%] h-[75vh] w-[75vw] rounded-[50%_50%_60%_40%] bg-[radial-gradient(circle_at_center,#2E5BFF_0%,#1A1A1A_60%,transparent_100%)] opacity-50 blur-[100px]"
              />
              <div className="absolute inset-0 bg-grid opacity-[0.35]" />
            </div>

            {/* Content (Negative margin to pull it up over the sticky backgrounds) */}
            <div className="relative z-10 -mt-[100vh]">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1 }}
              >
                <Navbar />
                
                <Hero />
                
                <Features />
                
                <ScrollLinkedTextReveal />
                
                <Pricing />
              </motion.div>
            </div>
          </div>

          {/* Reveal Footer */}
          <div 
            ref={footerRef}
            className="relative md:fixed md:bottom-0 md:left-0 w-full z-0"
          >
            <footer className="relative border-t border-white/5 bg-[#050505] py-12 md:py-20 px-6 overflow-hidden">
              {/* Background Watermark Logo (Animated Window Effect) */}
              <div 
                className="absolute -left-20 top-1/2 -translate-y-1/2 opacity-20 pointer-events-none select-none w-[400px] h-[400px]"
                style={{
                  maskImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 120 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M10 15 H 30 C 45 15 50 30 50 50 L 50 85 H 40 L 40 55 C 40 45 35 35 20 35 H 10 V 15 Z'/%3E%3Cpath d='M55 15 H 70 V 85 H 55 V 15 Z'/%3E%3Cpath d='M110 85 H 90 C 75 85 70 70 70 50 L 70 15 H 80 L 80 45 C 80 55 85 65 100 65 H 110 V 85 Z'/%3E%3C/svg%3E")`,
                  maskSize: 'contain',
                  maskRepeat: 'no-repeat',
                  WebkitMaskImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 120 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M10 15 H 30 C 45 15 50 30 50 50 L 50 85 H 40 L 40 55 C 40 45 35 35 20 35 H 10 V 15 Z'/%3E%3Cpath d='M55 15 H 70 V 85 H 55 V 15 Z'/%3E%3Cpath d='M110 85 H 90 C 75 85 70 70 70 50 L 70 15 H 80 L 80 45 C 80 55 85 65 100 65 H 110 V 85 Z'/%3E%3C/svg%3E")`,
                  WebkitMaskSize: 'contain',
                  WebkitMaskRepeat: 'no-repeat',
                }}
              >
                <motion.div
                  animate={{
                    backgroundPosition: ["0% 0%", "100% 100%", "0% 0%"],
                  }}
                  transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                  className="w-[200%] h-[200%] -ml-[50%] -mt-[50%] bg-[radial-gradient(circle_at_center,#2E5BFF_0%,#829DFF_25%,#0A1B4D_50%,#2E5BFF_75%,#829DFF_100%)] bg-[length:50%_50%]"
                />
              </div>

              <div className="relative z-10 mx-auto max-w-7xl">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 mb-12 md:mb-16">
                  {/* Column 1 */}
                  <div className="flex flex-col gap-3">
                    <h4 className="text-white font-bold mb-3 md:mb-4">Product</h4>
                    <a href="#" className="text-sm text-white/50 hover:text-vylu-500 transition-colors duration-200">Features</a>
                    <a href="#" className="text-sm text-white/50 hover:text-vylu-500 transition-colors duration-200">Arena Mode</a>
                    <a href="#" className="text-sm text-white/50 hover:text-vylu-500 transition-colors duration-200">Mock Tests</a>
                    <a href="#" className="text-sm text-white/50 hover:text-vylu-500 transition-colors duration-200">Pricing</a>
                  </div>
                  {/* Column 2 */}
                  <div className="flex flex-col gap-3">
                    <h4 className="text-white font-bold mb-3 md:mb-4">Company</h4>
                    <a href="#" className="text-sm text-white/50 hover:text-vylu-500 transition-colors duration-200">About Vylu</a>
                    <a href="#" className="text-sm text-white/50 hover:text-vylu-500 transition-colors duration-200">Our Mission</a>
                    <a href="#" className="text-sm text-white/50 hover:text-vylu-500 transition-colors duration-200">Careers</a>
                    <a href="#" className="text-sm text-white/50 hover:text-vylu-500 transition-colors duration-200">Brand Kit</a>
                  </div>
                  {/* Column 3 */}
                  <div className="flex flex-col gap-3">
                    <h4 className="text-white font-bold mb-3 md:mb-4">Resources</h4>
                    <a href="#" className="text-sm text-white/50 hover:text-vylu-500 transition-colors duration-200">Help Center</a>
                    <a href="#" className="text-sm text-white/50 hover:text-vylu-500 transition-colors duration-200">API Docs</a>
                    <a href="#" className="text-sm text-white/50 hover:text-vylu-500 transition-colors duration-200">Student Blog</a>
                    <a href="#" className="text-sm text-white/50 hover:text-vylu-500 transition-colors duration-200">Community</a>
                  </div>
                  {/* Column 4 */}
                  <div className="flex flex-col gap-3">
                    <h4 className="text-white font-bold mb-3 md:mb-4">Legal</h4>
                    <a href="#" className="text-sm text-white/50 hover:text-vylu-500 transition-colors duration-200">Privacy Policy</a>
                    <a href="#" className="text-sm text-white/50 hover:text-vylu-500 transition-colors duration-200">Terms of Service</a>
                    <a href="#" className="text-sm text-white/50 hover:text-vylu-500 transition-colors duration-200">Cookie Policy</a>
                    <a href="#" className="text-sm text-white/50 hover:text-vylu-500 transition-colors duration-200">Security</a>
                  </div>
                </div>

                <div className="flex flex-col md:flex-row items-center justify-between gap-6 border-t border-white/5 pt-8">
                  <div className="flex flex-col md:flex-row items-center gap-4 md:gap-6">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-vylu-500/10 text-white">
                        <svg width="16" height="16" viewBox="0 0 120 100" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                          <path d="M10 15 H 30 C 45 15 50 30 50 50 L 50 85 H 40 L 40 55 C 40 45 35 35 20 35 H 10 V 15 Z" />
                          <path d="M55 15 H 70 V 85 H 55 V 15 Z" />
                          <path d="M110 85 H 90 C 75 85 70 70 70 50 L 70 15 H 80 L 80 45 C 80 55 85 65 100 65 H 110 V 85 Z" />
                        </svg>
                      </div>
                      <span className="text-lg font-bold tracking-tighter text-white">
                        VYLU
                      </span>
                    </div>
                    <div className="text-xs md:text-sm text-white/40 text-center md:text-left">
                      © 2026 VYLU AI. All rights reserved.
                    </div>
                    
                    {/* System Status */}
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/5 mt-2 md:mt-0">
                      <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                      <span className="text-[10px] md:text-xs text-white/60 font-medium uppercase tracking-wider">All Systems Operational</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 mt-2 md:mt-0">
                    <a href="#" className="text-white/40 hover:text-vylu-500 transition-colors duration-200">
                      <Twitter className="h-5 w-5" />
                    </a>
                    <a href="#" className="text-white/40 hover:text-vylu-500 transition-colors duration-200">
                      <MessageSquare className="h-5 w-5" />
                    </a>
                    <a href="#" className="text-white/40 hover:text-vylu-500 transition-colors duration-200">
                      <Linkedin className="h-5 w-5" />
                    </a>
                  </div>
                </div>
              </div>
            </footer>
          </div>
        </>
      )}
    </main>
  );
}
