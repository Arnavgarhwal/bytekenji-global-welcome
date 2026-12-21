import { useRef, ReactNode } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";

interface Scroll3DSectionProps {
  children: ReactNode;
  className?: string;
  effect?: "tiltIn" | "rotateX" | "rotateY" | "zoomTunnel" | "flipIn" | "spiralIn";
  intensity?: number;
}

export const Scroll3DSection = ({
  children,
  className = "",
  effect = "tiltIn",
  intensity = 1,
}: Scroll3DSectionProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const springConfig = { stiffness: 80, damping: 25, restDelta: 0.001 };

  // Progress mapped: 0 = section entering from bottom, 0.5 = centered, 1 = exiting top
  const rotateX = useSpring(
    useTransform(scrollYProgress, [0, 0.3, 0.5, 0.7, 1], [12 * intensity, 3 * intensity, 0, -3 * intensity, -12 * intensity]),
    springConfig
  );
  const rotateY = useSpring(
    useTransform(scrollYProgress, [0, 0.3, 0.5, 0.7, 1], [8 * intensity, 2 * intensity, 0, -2 * intensity, -8 * intensity]),
    springConfig
  );
  const translateZ = useSpring(
    useTransform(scrollYProgress, [0, 0.3, 0.5, 0.7, 1], [-200 * intensity, -50 * intensity, 0, -50 * intensity, -200 * intensity]),
    springConfig
  );
  const scale = useSpring(
    useTransform(scrollYProgress, [0, 0.3, 0.5, 0.7, 1], [0.85, 0.95, 1, 0.95, 0.85]),
    springConfig
  );
  const opacity = useTransform(scrollYProgress, [0, 0.12, 0.22, 0.78, 0.88, 1], [1, 1, 1, 1, 1, 1]);

  const flipRotateX = useSpring(
    useTransform(scrollYProgress, [0, 0.3, 0.5, 0.7, 1], [45 * intensity, 10 * intensity, 0, -10 * intensity, -45 * intensity]),
    springConfig
  );

  const spiralRotateZ = useSpring(
    useTransform(scrollYProgress, [0, 0.3, 0.5, 0.7, 1], [15 * intensity, 5 * intensity, 0, -5 * intensity, -15 * intensity]),
    springConfig
  );

  const getEffectStyle = () => {
    switch (effect) {
      case "rotateX":
        return { rotateX, translateZ, scale, opacity };
      case "rotateY":
        return { rotateY, translateZ, scale, opacity };
      case "zoomTunnel":
        return { translateZ, scale, opacity };
      case "flipIn":
        return { rotateX: flipRotateX, translateZ, scale, opacity };
      case "spiralIn":
        return { rotateX, rotateY, rotateZ: spiralRotateZ, translateZ, scale, opacity };
      case "tiltIn":
      default:
        return { rotateX, rotateY, translateZ, scale, opacity };
    }
  };

  return (
    <div ref={ref} className="scroll-3d-perspective">
      <motion.div
        style={getEffectStyle()}
        className={`will-change-transform ${className}`}
      >
        {children}
      </motion.div>
    </div>
  );
};

// Parallax depth layer that moves at different speeds
interface DepthLayerProps {
  children: ReactNode;
  depth?: number; // 0 = foreground, 1 = far background
  className?: string;
}

export const DepthLayer = ({ children, depth = 0.5, className = "" }: DepthLayerProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const y = useSpring(
    useTransform(scrollYProgress, [0, 1], [100 * depth, -100 * depth]),
    { stiffness: 60, damping: 20 }
  );

  const scale = useSpring(
    useTransform(scrollYProgress, [0, 0.5, 1], [1 - depth * 0.1, 1, 1 - depth * 0.1]),
    { stiffness: 60, damping: 20 }
  );

  return (
    <motion.div ref={ref} style={{ y, scale }} className={`will-change-transform ${className}`}>
      {children}
    </motion.div>
  );
};
