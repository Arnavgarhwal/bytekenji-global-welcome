import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState, useCallback } from "react";
import byteKenjiLogo from "@/assets/bytekenji-logo.asset.json";

const playStartupSound = () => {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    // Resume context if suspended (browser autoplay policy)
    if (ctx.state === "suspended") {
      ctx.resume();
    }
    const now = ctx.currentTime;

    // Master gain for overall volume
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.15, now);
    master.gain.linearRampToValueAtTime(0.0, now + 3.5);
    master.connect(ctx.destination);

    // Layer 1: Deep warm pad (foundation)
    const pad = ctx.createOscillator();
    const padGain = ctx.createGain();
    pad.type = "sine";
    pad.frequency.setValueAtTime(110, now);
    pad.frequency.exponentialRampToValueAtTime(165, now + 1.5);
    padGain.gain.setValueAtTime(0, now);
    padGain.gain.linearRampToValueAtTime(0.3, now + 0.5);
    padGain.gain.linearRampToValueAtTime(0.1, now + 2.5);
    padGain.gain.linearRampToValueAtTime(0, now + 3.5);
    pad.connect(padGain);
    padGain.connect(master);
    pad.start(now);
    pad.stop(now + 3.5);

    // Layer 2: Shimmering high tone
    const shimmer = ctx.createOscillator();
    const shimmerGain = ctx.createGain();
    shimmer.type = "sine";
    shimmer.frequency.setValueAtTime(880, now + 0.3);
    shimmer.frequency.exponentialRampToValueAtTime(1320, now + 2);
    shimmerGain.gain.setValueAtTime(0, now + 0.3);
    shimmerGain.gain.linearRampToValueAtTime(0.08, now + 0.8);
    shimmerGain.gain.linearRampToValueAtTime(0, now + 3);
    shimmer.connect(shimmerGain);
    shimmerGain.connect(master);
    shimmer.start(now + 0.3);
    shimmer.stop(now + 3);

    // Layer 3: Rising chime sequence (musical notes)
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      const noteStart = now + 0.4 + i * 0.35;
      gain.gain.setValueAtTime(0, noteStart);
      gain.gain.linearRampToValueAtTime(0.15, noteStart + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, noteStart + 0.8);
      osc.connect(gain);
      gain.connect(master);
      osc.start(noteStart);
      osc.stop(noteStart + 0.8);
    });

    // Layer 4: Soft whoosh (filtered noise)
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = "bandpass";
    noiseFilter.frequency.setValueAtTime(500, now);
    noiseFilter.frequency.exponentialRampToValueAtTime(3000, now + 1.5);
    noiseFilter.Q.setValueAtTime(1.5, now);
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0, now);
    noiseGain.gain.linearRampToValueAtTime(0.04, now + 0.3);
    noiseGain.gain.linearRampToValueAtTime(0, now + 2);
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(master);
    noise.start(now);
    noise.stop(now + 2);

    // Cleanup
    setTimeout(() => ctx.close(), 4000);
  } catch (e) {
    // Audio not supported, fail silently
  }
};

export const PageLoader = () => {
  const hasLoaded = sessionStorage.getItem("drizzl-loaded");
  const [progress, setProgress] = useState(0);
  const [showLoader, setShowLoader] = useState(!hasLoaded);

  // Play sound on mount (first visit only)
  useEffect(() => {
    if (!hasLoaded) playStartupSound();
  }, []);

  useEffect(() => {
    if (hasLoaded) return;
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            sessionStorage.setItem("drizzl-loaded", "1");
            setShowLoader(false);
          }, 400);
          return 100;
        }
        const increment = prev < 60 ? 3 : prev < 85 ? 2 : 1;
        return Math.min(prev + increment, 100);
      });
    }, 30);
    return () => clearInterval(interval);
  }, []);

  // Minimal spinner for subsequent route changes
  if (hasLoaded) {
    return (
      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-background">
        <motion.div
          className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent"
          animate={{ rotate: 360 }}
          transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
        />
      </div>
    );
  }

  return (
    <AnimatePresence>
      {showLoader && (
        <motion.div
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-background overflow-hidden"
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.5, ease: [0.25, 1, 0.5, 1] }}
        >
          {/* Animated background glow rings */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="absolute rounded-full border border-primary/10"
                style={{
                  width: `${300 + i * 200}px`,
                  height: `${300 + i * 200}px`,
                }}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{
                  opacity: [0, 0.3, 0],
                  scale: [0.8, 1.2, 0.8],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  delay: i * 0.6,
                  ease: "easeInOut",
                }}
              />
            ))}
          </div>

          {/* Floating particles – reduced for performance */}
          <div className="absolute inset-0 pointer-events-none">
            {Array.from({ length: 8 }).map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1 h-1 rounded-full bg-primary/40"
                style={{
                  left: `${12 + i * 11}%`,
                  top: `${15 + (i % 3) * 25}%`,
                }}
                animate={{
                  y: [0, -30, 0],
                  opacity: [0, 0.8, 0],
                }}
                transition={{
                  duration: 3 + i * 0.3,
                  repeat: Infinity,
                  delay: i * 0.4,
                  ease: "easeInOut",
                }}
              />
            ))}
          </div>

          {/* Central content */}
          <div className="relative flex flex-col items-center gap-8 z-10">
            {/* Logo mark with animated border */}
            <motion.div
              className="relative"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ duration: 0.8, ease: [0.25, 1, 0.5, 1] }}
            >
              {/* Spinning ring */}
              <motion.div
                className="absolute -inset-3 rounded-2xl"
                style={{
                  background: "conic-gradient(from 0deg, hsl(var(--primary)), hsl(var(--accent)), hsl(var(--primary) / 0.2), hsl(var(--primary)))",
                  padding: "2px",
                }}
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              >
                <div className="w-full h-full rounded-2xl bg-background" />
              </motion.div>

              {/* Logo container */}
              <motion.img
                src={byteKenjiLogo.url}
                alt="ByteKenji"
                className="relative w-20 h-20 rounded-2xl bg-background object-contain p-2 shadow-lg"
                animate={{
                  boxShadow: [
                    "0 0 20px hsl(var(--primary) / 0.3)",
                    "0 0 40px hsl(var(--primary) / 0.5)",
                    "0 0 20px hsl(var(--primary) / 0.3)",
                  ],
                }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              />
            </motion.div>

            {/* Brand name with staggered letter animation */}
            <motion.div
              className="flex items-center gap-0.5"
              initial="hidden"
              animate="visible"
            >
              {"ByteKenji".split("").map((letter, i) => (
                <motion.span
                  key={i}
                  className={`font-display font-bold text-3xl md:text-4xl ${
                    i >= 4 ? "gradient-text" : "text-foreground"
                  }`}
                  variants={{
                    hidden: { opacity: 0, y: 20, rotateX: -90 },
                    visible: {
                      opacity: 1,
                      y: 0,
                      rotateX: 0,
                      transition: {
                        delay: 0.4 + i * 0.08,
                        duration: 0.5,
                        ease: [0.25, 1, 0.5, 1],
                      },
                    },
                  }}
                >
                  {letter}
                </motion.span>
              ))}
            </motion.div>

            {/* Tagline */}
            <motion.p
              className="text-muted-foreground text-sm tracking-[0.3em] uppercase"
              initial={{ opacity: 0, letterSpacing: "0.5em" }}
              animate={{ opacity: 1, letterSpacing: "0.3em" }}
              transition={{ delay: 1.2, duration: 0.8, ease: "easeOut" }}
            >
              Building the Future
            </motion.p>

            {/* Progress bar */}
            <motion.div
              className="w-48 md:w-64 mt-4"
              initial={{ opacity: 0, scaleX: 0.5 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{ delay: 0.8, duration: 0.5 }}
            >
              <div className="relative h-1 w-full rounded-full bg-muted overflow-hidden">
                <motion.div
                  className="absolute inset-y-0 left-0 rounded-full"
                  style={{
                    background: "linear-gradient(90deg, hsl(var(--primary)), hsl(var(--accent)), hsl(var(--primary)))",
                    backgroundSize: "200% 100%",
                    width: `${progress}%`,
                  }}
                  animate={{ backgroundPosition: ["0% 0%", "200% 0%"] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                />
                {/* Glow on progress tip */}
                <motion.div
                  className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-primary/50 blur-md"
                  style={{ left: `${progress}%` }}
                />
              </div>

              {/* Percentage */}
              <motion.div className="flex justify-end mt-2">
                <span className="text-xs text-muted-foreground font-mono tabular-nums">
                  {progress}%
                </span>
              </motion.div>
            </motion.div>
          </div>

          {/* Bottom ambient light */}
          <div
            className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[140%] h-[40%] pointer-events-none"
            style={{
              background: "radial-gradient(ellipse at 50% 100%, hsl(var(--primary) / 0.08) 0%, transparent 60%)",
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};
