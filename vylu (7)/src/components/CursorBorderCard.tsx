"use client";

import React, { useRef, useEffect, useState } from "react";
import { cn } from "../lib/utils";

interface CursorBorderCardProps {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
  glowSize?: number;
  key?: string | number;
}

export const CursorBorderCard = ({
  children,
  className,
  glowColor = "rgba(46, 91, 255, 0.7)", // Blue glow
  glowSize = 260, // Reduced size (350 * 0.75 ≈ 260)
}: CursorBorderCardProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: -1000, y: -1000 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setMousePos({ x, y });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div
      ref={containerRef}
      className={cn(
        "group relative rounded-2xl border border-white/10 bg-transparent p-[1px] transition-all duration-500",
        className
      )}
    >
      {/* 
        The "Flashlight" Border Glow 
        Adding rounded-[inherit] ensures the mask respects the corner radius.
      */}
      <div
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-500"
        style={{
          background: `radial-gradient(${glowSize}px circle at ${mousePos.x}px ${mousePos.y}px, ${glowColor}, transparent 80%)`,
          WebkitMaskImage: `linear-gradient(black, black), linear-gradient(black, black)`,
          WebkitMaskClip: "content-box, border-box",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
          padding: "1px",
        }}
      />
      
      {/* 
        The Content Container 
        Semi-transparent dark background for the Bento Box aesthetic.
      */}
      <div className="relative z-10 h-full w-full rounded-[inherit] bg-black/50 backdrop-blur-md md:backdrop-blur-lg p-5 md:p-8 overflow-hidden">
        {children}
      </div>
    </div>
  );
};
