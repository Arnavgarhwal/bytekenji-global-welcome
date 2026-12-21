import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/ScrollReveal";
import { FloatingParticles } from "@/components/ParallaxBackground";
import { Link } from "@/lib/router-compat";

export const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* Dot Grid Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(hsl(var(--primary)/0.15)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />

      <FloatingParticles count={12} />

      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-3xl mx-auto text-center space-y-8 rounded-[2rem] border border-border/40 bg-background/90 px-8 py-12 shadow-2xl shadow-background/40 md:px-14 md:py-16">
          {/* Heading */}
          <ScrollReveal revealImmediately animation="scale" duration={0.8}>
            <h1 className="font-display text-5xl md:text-7xl font-bold leading-tight">
              <span className="gradient-text">ByteKenji</span>
            </h1>
          </ScrollReveal>

          {/* Subheading */}
          <ScrollReveal revealImmediately animation="slideUp" delay={0.2}>
            <p className="text-lg md:text-xl text-foreground max-w-xl mx-auto leading-relaxed">
              Built with Precision. Designed for Performance.
            </p>
          </ScrollReveal>

          {/* Single CTA */}
          <ScrollReveal revealImmediately animation="slideUp" delay={0.4}>
            <Link to="/get-started">
              <Button variant="hero" size="lg">
                Get Started
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          </ScrollReveal>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-float">
        <div className="w-6 h-10 rounded-full border-2 border-muted-foreground/30 flex items-start justify-center p-2">
          <div className="w-1.5 h-3 bg-primary rounded-full animate-pulse" />
        </div>
      </div>
    </section>
  );
};
