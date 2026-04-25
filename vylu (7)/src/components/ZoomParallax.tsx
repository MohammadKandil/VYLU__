import React, { useRef } from "react";
import { motion, useScroll, useTransform, MotionValue } from "framer-motion";

interface ZoomImageProps {
  src: string;
  scale: MotionValue<number>;
  x?: MotionValue<string | number>;
  y?: MotionValue<string | number>;
  className?: string;
  isCenter?: boolean;
  shadowOpacity?: MotionValue<number>;
  key?: React.Key;
}

const ZoomImage = ({ src, scale, x, y, className, isCenter, shadowOpacity }: ZoomImageProps) => {
  return (
    <motion.div
      style={{ scale, x, y }}
      className={`absolute flex items-center justify-center will-change-transform ${className}`}
    >
      <div className="relative h-full w-full overflow-hidden rounded-2xl">
        {isCenter && shadowOpacity && (
          <motion.div
            style={{ opacity: shadowOpacity }}
            className="absolute inset-0 rounded-2xl shadow-[0_0_60px_rgba(46,91,255,0.3)] pointer-events-none z-10"
          />
        )}
        <img
          src={src}
          alt="Parallax"
          className="h-full w-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>
    </motion.div>
  );
};

export const ZoomParallax = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const centerShadowOpacity = useTransform(scrollYProgress, [0, 0.5, 1], [0, 0.5, 1]);

  const images = [
    {
      src: "https://harlequin-delicate-swan-47.mypinata.cloud/ipfs/bafybeibk5seiz5begy5nrc66eqsiulvbpe66lna4spwo6vukhyfylolcce",
      scale: useTransform(scrollYProgress, [0, 1], [1, 4]),
      className: "w-[25vw] h-[25vh] z-50",
      isCenter: true,
      shadowOpacity: centerShadowOpacity,
    },
    {
      src: "https://picsum.photos/seed/vylu2/800/600",
      scale: useTransform(scrollYProgress, [0, 1], [1, 2]),
      x: useTransform(scrollYProgress, [0, 1], [0, "-15vw"]),
      y: useTransform(scrollYProgress, [0, 1], [0, "-25vh"]),
      className: "w-[20vw] h-[20vh] top-[10%] left-[15%] z-40",
    },
    {
      src: "https://picsum.photos/seed/vylu3/800/600",
      scale: useTransform(scrollYProgress, [0, 1], [1, 2.5]),
      x: useTransform(scrollYProgress, [0, 1], [0, "15vw"]),
      y: useTransform(scrollYProgress, [0, 1], [0, "-20vh"]),
      className: "w-[15vw] h-[25vh] top-[5%] right-[10%] z-30",
    },
    {
      src: "https://picsum.photos/seed/vylu4/800/600",
      scale: useTransform(scrollYProgress, [0, 1], [1, 1.8]),
      x: useTransform(scrollYProgress, [0, 1], [0, "-20vw"]),
      y: useTransform(scrollYProgress, [0, 1], [0, "10vh"]),
      className: "w-[20vw] h-[15vh] bottom-[20%] left-[5%] z-20",
    },
    {
      src: "https://picsum.photos/seed/vylu5/800/600",
      scale: useTransform(scrollYProgress, [0, 1], [1, 2.2]),
      x: useTransform(scrollYProgress, [0, 1], [0, "20vw"]),
      y: useTransform(scrollYProgress, [0, 1], [0, "15vh"]),
      className: "w-[18vw] h-[22vh] bottom-[10%] right-[15%] z-10",
    },
    {
      src: "https://picsum.photos/seed/vylu6/800/600",
      scale: useTransform(scrollYProgress, [0, 1], [1, 1.5]),
      x: useTransform(scrollYProgress, [0, 1], [0, "0vw"]),
      y: useTransform(scrollYProgress, [0, 1], [0, "-35vh"]),
      className: "w-[12vw] h-[12vh] top-[0%] left-[44%] z-5",
    },
    {
      src: "https://picsum.photos/seed/vylu7/800/600",
      scale: useTransform(scrollYProgress, [0, 1], [1, 1.6]),
      x: useTransform(scrollYProgress, [0, 1], [0, "0vw"]),
      y: useTransform(scrollYProgress, [0, 1], [0, "35vh"]),
      className: "w-[14vw] h-[14vh] bottom-[0%] left-[43%] z-5",
    },
  ];

  return (
    <section style={{ isolation: 'isolate', zIndex: 1 }} className="relative w-full">
      <div ref={containerRef} className="relative h-[300vh] w-full mt-[25vh] mb-0">
        <div className="sticky top-0 h-screen w-full overflow-hidden bg-transparent z-10">
          <div className="relative flex h-full w-full items-center justify-center">
            {images.map((img, index) => (
              <ZoomImage
                key={index}
                src={img.src}
                scale={img.scale}
                x={img.x}
                y={img.y}
                className={img.className}
                isCenter={img.isCenter}
                shadowOpacity={img.shadowOpacity}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
