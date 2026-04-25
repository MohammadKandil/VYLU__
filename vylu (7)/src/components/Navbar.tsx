import React from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { Menu } from "lucide-react";
import { Link } from "react-router-dom";

const Logo = () => (
  <svg width="40" height="40" viewBox="0 0 120 100" fill="white" xmlns="http://www.w3.org/2000/svg">
    {/* Left Shape */}
    <path d="M10 15 H 30 C 45 15 50 30 50 50 L 50 85 H 40 L 40 55 C 40 45 35 35 20 35 H 10 V 15 Z" />
    {/* Middle Shape */}
    <path d="M55 15 H 70 V 85 H 55 V 15 Z" />
    {/* Right Shape */}
    <path d="M110 85 H 90 C 75 85 70 70 70 50 L 70 15 H 80 L 80 45 C 80 55 85 65 100 65 H 110 V 85 Z" />
  </svg>
);

export const Navbar = () => {
  const { scrollY } = useScroll();

  // Continuous interpolation from 0 to 100px scroll
  const width = useTransform(scrollY, [0, 100], ["100%", "90%"]);
  const maxWidth = useTransform(scrollY, [0, 100], ["1400px", "1000px"]);
  const borderRadius = useTransform(scrollY, [0, 100], ["0px", "9999px"]);
  const backgroundColor = useTransform(
    scrollY,
    [0, 100],
    ["rgba(0, 0, 0, 0)", "rgba(0, 0, 0, 0.6)"]
  );
  const backdropFilter = useTransform(
    scrollY,
    [0, 100],
    ["blur(0px)", "blur(20px)"]
  );
  const border = useTransform(
    scrollY,
    [0, 100],
    ["1px solid rgba(255, 255, 255, 0)", "1px solid rgba(255, 255, 255, 0.1)"]
  );
  const y = useTransform(scrollY, [0, 100], [0, 20]);
  const padding = useTransform(scrollY, [0, 100], ["24px 40px", "12px 32px"]);
  const shadow = useTransform(
    scrollY,
    [0, 100],
    ["none", "0 20px 50px rgba(0,0,0,0.5)"]
  );

  return (
    <div className="fixed top-0 left-0 z-50 flex w-full justify-center">
      <motion.nav
        style={{
          width,
          maxWidth,
          borderRadius,
          backgroundColor,
          backdropFilter,
          border,
          y,
          padding,
          boxShadow: shadow,
        }}
        className="mx-auto flex items-center justify-between overflow-hidden relative"
      >
        {/* Left Logo */}
        <div className="flex items-center gap-2 md:gap-4 z-10">
          <div className="flex h-8 w-8 md:h-10 md:w-10 shrink-0 items-center justify-center rounded-xl bg-black/20 text-white shadow-[0_0_20px_rgba(255,255,255,0.1)]">
            <Logo />
          </div>
          <span className="text-xl md:text-2xl font-black tracking-tighter text-white">
            VYLU
          </span>
        </div>

        {/* Center Links (Desktop only) */}
        <div className="hidden md:flex items-center justify-center gap-10 absolute left-1/2 -translate-x-1/2 z-10">
          <a href="#features" className="text-[10px] font-black uppercase tracking-[0.25em] text-white/60 transition-colors hover:text-vylu-400">
            Features
          </a>
          <a href="#showcase" className="text-[10px] font-black uppercase tracking-[0.25em] text-white/60 transition-colors hover:text-vylu-400">
            Showcase
          </a>
          <a href="#pricing" className="text-[10px] font-black uppercase tracking-[0.25em] text-white/60 transition-colors hover:text-vylu-400">
            Pricing
          </a>
        </div>

        {/* Right Button */}
        <div className="flex items-center justify-end z-10">
          <Link to="/login">
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="group relative flex items-center justify-center overflow-hidden rounded-full bg-white px-4 py-2 md:px-8 md:py-3 text-[10px] font-black uppercase tracking-widest text-black transition-colors hover:bg-vylu-100 hover:text-vylu-700 whitespace-nowrap"
            >
              Launch App
            </motion.button>
          </Link>
        </div>
      </motion.nav>
    </div>
  );
};
