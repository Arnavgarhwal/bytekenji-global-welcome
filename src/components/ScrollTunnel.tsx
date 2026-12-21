import { useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";

export const ScrollTunnel = () => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();

  const springConfig = { stiffness: 40, damping: 20 };

  // Grid lines that rush past like a tunnel
  const gridZ = useSpring(
    useTransform(scrollYProgress, [0, 1], [0, -2000]),
    springConfig
  );

  const gridOpacity = useTransform(scrollYProgress, [0, 0.05, 0.95, 1], [0.4, 0.15, 0.15, 0.4]);

  return (
    <div ref={ref} className="fixed inset-0 pointer-events-none z-0 overflow-hidden" style={{ perspective: "800px" }}>
      {/* Tunnel grid floor */}
      <motion.div
        className="absolute w-[200%] h-[200%] left-[-50%] top-[-50%]"
        style={{
          translateZ: gridZ,
          opacity: gridOpacity,
          rotateX: 60,
          backgroundImage: `
            linear-gradient(hsl(var(--primary) / 0.08) 1px, transparent 1px),
            linear-gradient(90deg, hsl(var(--primary) / 0.08) 1px, transparent 1px)
          `,
          backgroundSize: "80px 80px",
          transformOrigin: "center center",
        }}
      />

      {/* Side perspective lines */}
      {[...Array(6)].map((_, i) => {
        const offset = (i - 2.5) * 18;
        return (
          <motion.div
            key={i}
            className="absolute top-0 bottom-0 w-px"
            style={{
              left: `${50 + offset}%`,
              background: `linear-gradient(to bottom, transparent, hsl(var(--primary) / ${0.04 + Math.abs(2.5 - i) * 0.01}), transparent)`,
              translateZ: gridZ,
            }}
          />
        );
      })}
    </div>
  );
};
