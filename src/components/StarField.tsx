import { useEffect, useRef } from "react";

const STAR_COUNT = 60;
const PARALLAX_FACTOR = 0.12;

interface Star {
  x: number;
  y: number;
  size: number;
  opacity: number;
  speed: number;
  twinkleSpeed: number;
  twinkleOffset: number;
  color: [number, number, number]; // RGB
}

interface ShootingStar {
  x: number;
  y: number;
  length: number;
  speed: number;
  angle: number;
  curve: number;
  opacity: number;
  life: number;
  maxLife: number;
  size: number;
}

const starColors: [number, number, number][] = [
  [180, 230, 255], // ice blue
  [255, 255, 255], // white
  [200, 220, 255], // soft blue
  [255, 240, 220], // warm white
  [160, 210, 255], // sky blue
];

const spawnShootingStar = (w: number, h: number): ShootingStar => {
  const angle = Math.random() * 0.5 + 0.2;
  return {
    x: Math.random() * w * 0.7,
    y: Math.random() * h * 0.25,
    length: Math.random() * 140 + 80,
    speed: Math.random() * 7 + 4,
    angle,
    curve: (Math.random() - 0.5) * 0.012,
    opacity: 1,
    life: 0,
    maxLife: Math.random() * 45 + 30,
    size: Math.random() * 1.8 + 1,
  };
};

export const StarField = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<Star[]>([]);
  const shootingRef = useRef<ShootingStar[]>([]);
  const rafRef = useRef<number>(0);
  const scrollYRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const onScroll = () => { scrollYRef.current = window.scrollY; };
    window.addEventListener("scroll", onScroll, { passive: true });

    starsRef.current = Array.from({ length: STAR_COUNT }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height * 0.75,
      size: Math.random() * 2.2 + 0.5,
      opacity: Math.random() * 0.7 + 0.3,
      speed: Math.random() * 0.15 + 0.02,
      twinkleSpeed: Math.random() * 0.005 + 0.002,
      twinkleOffset: Math.random() * Math.PI * 2,
      color: starColors[Math.floor(Math.random() * starColors.length)] ?? [255, 255, 255],
    }));

    let lastShootingSpawn = 0;
    let isVisible = true;

    const onVisibility = () => {
      isVisible = !document.hidden;
      if (isVisible) rafRef.current = requestAnimationFrame(animate);
    };
    document.addEventListener("visibilitychange", onVisibility);

    const animate = (time: number) => {
      if (!isVisible) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // === Static stars ===
      for (const star of starsRef.current) {
        // More dramatic twinkle: sharp pulses
        const twinkleBase = Math.sin(time * star.twinkleSpeed + star.twinkleOffset);
        const twinkleSharp = Math.pow(Math.abs(twinkleBase), 0.6) * Math.sign(twinkleBase);
        const alpha = star.opacity * (0.3 + twinkleSharp * 0.7);

        star.y -= star.speed;
        if (star.y < -5) {
          star.y = canvas.height * 0.75;
          star.x = Math.random() * canvas.width;
        }

        const depthFactor = star.size / 2.2;
        const parallaxY = scrollYRef.current * PARALLAX_FACTOR * depthFactor;
        const [r, g, b] = star.color;
        const drawY = star.y - parallaxY;

        // Outer glow
        const glowRadius = star.size * (3 + twinkleSharp * 2);
        const glow = ctx.createRadialGradient(star.x, drawY, 0, star.x, drawY, glowRadius);
        glow.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${alpha * 0.6})`);
        glow.addColorStop(0.4, `rgba(${r}, ${g}, ${b}, ${alpha * 0.15})`);
        glow.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
        ctx.beginPath();
        ctx.arc(star.x, drawY, glowRadius, 0, Math.PI * 2);
        ctx.fillStyle = glow;
        ctx.fill();

        // Core
        ctx.beginPath();
        ctx.arc(star.x, drawY, star.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        ctx.fill();
      }

      // === Shooting stars – spawn every 1.5–3s ===
      if (time - lastShootingSpawn > (Math.random() * 1500 + 1500)) {
        shootingRef.current.push(spawnShootingStar(canvas.width, canvas.height));
        lastShootingSpawn = time;
      }

      shootingRef.current = shootingRef.current.filter((s) => {
        s.life++;
        const progress = s.life / s.maxLife;
        const fade = progress < 0.2 ? progress / 0.2 : 1 - (progress - 0.2) / 0.8;
        const alpha = s.opacity * Math.max(0, fade);

        // Curve the trajectory
        s.angle += s.curve;
        s.x += Math.cos(s.angle) * s.speed;
        s.y += Math.sin(s.angle) * s.speed;

        // Trail
        const tailLen = s.length * (1 - progress * 0.5);
        const tailX = s.x - Math.cos(s.angle) * tailLen;
        const tailY = s.y - Math.sin(s.angle) * tailLen;

        const grad = ctx.createLinearGradient(tailX, tailY, s.x, s.y);
        grad.addColorStop(0, `rgba(0, 210, 255, 0)`);
        grad.addColorStop(0.6, `rgba(150, 230, 255, ${alpha * 0.4})`);
        grad.addColorStop(1, `rgba(220, 245, 255, ${alpha})`);

        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(s.x, s.y);
        ctx.strokeStyle = grad;
        ctx.lineWidth = s.size;
        ctx.lineCap = "round";
        ctx.shadowBlur = 14;
        ctx.shadowColor = `rgba(0, 210, 255, ${alpha * 0.6})`;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Bright head
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 1.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.fill();

        return s.life < s.maxLife;
      });

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
};
