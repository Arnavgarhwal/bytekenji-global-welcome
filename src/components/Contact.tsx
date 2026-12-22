import { ArrowRight, Mail, MapPin, Instagram, Linkedin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/ScrollReveal";
import { ParallaxBackground, FloatingParticles } from "@/components/ParallaxBackground";

// X (formerly Twitter) icon component
const XIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

export const Contact = () => {
  return (
    <section id="contact" className="py-32 relative overflow-hidden">
      {/* Parallax Backgrounds */}
      <div className="absolute inset-0 bg-linear-to-b from-secondary/50 to-background" />
      <ParallaxBackground variant="shapes" intensity={0.7} />
      <FloatingParticles count={10} />
      
      <div className="absolute top-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-primary/50 to-transparent" />
      
      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-5xl mx-auto">
          {/* CTA Card */}
          <ScrollReveal animation="scale">
            <div className="relative rounded-3xl overflow-hidden">
              {/* Gradient Border Effect */}
              <div className="absolute inset-0 bg-linear-to-r from-primary via-accent to-primary p-px rounded-3xl">
                <div className="w-full h-full bg-card rounded-[23px]" />
              </div>
              
              <div className="relative p-12 md:p-16 text-center">
                <ScrollReveal animation="slideUp">
                  <span className="text-primary font-semibold text-sm uppercase tracking-wider">Get In Touch</span>
                  <h2 className="font-display text-4xl md:text-6xl font-bold mt-4 mb-6">
                    Ready to Start
                    <span className="gradient-text block">Your Project?</span>
                  </h2>
                </ScrollReveal>
                
                <ScrollReveal animation="slideUp" delay={0.1}>
                  <p className="text-muted-foreground text-lg max-w-2xl mx-auto mb-10">
                    Let's collaborate to bring your vision to life. Whether you need a new website, 
                    a complete redesign, or ongoing support – we're here to help.
                  </p>
                </ScrollReveal>
                
                <ScrollReveal animation="slideUp" delay={0.2}>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
                    <Button variant="hero" size="lg" onClick={() => window.dispatchEvent(new CustomEvent("open-booking"))}>
                      Schedule a Call
                      <ArrowRight className="w-5 h-5" />
                    </Button>
                  </div>
                </ScrollReveal>

                {/* Contact Info */}
                <StaggerContainer className="grid md:grid-cols-5 gap-8 pt-10 border-t border-border/50 max-w-5xl mx-auto" staggerDelay={0.15}>
                  <StaggerItem>
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center">
                        <Mail className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">Email Us</div>
                        <div className="font-medium">team@bytekenji.in</div>
                      </div>
                    </div>
                  </StaggerItem>
                  <StaggerItem>
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center">
                        <MapPin className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">Location</div>
                        <div className="font-medium">Mumbai, India</div>
                      </div>
                    </div>
                  </StaggerItem>
                  <StaggerItem>
                    <a 
                      href="https://www.instagram.com/bytekenji/" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex flex-col items-center gap-3 group"
                    >
                      <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                        <Instagram className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">Instagram</div>
                        <div className="font-medium group-hover:text-primary transition-colors">@bytekenji</div>
                      </div>
                    </a>
                  </StaggerItem>
                  <StaggerItem>
                    <a 
                      href="https://www.linkedin.com/company/bytekenji/" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex flex-col items-center gap-3 group"
                    >
                      <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                        <Linkedin className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">LinkedIn</div>
                        <div className="font-medium group-hover:text-primary transition-colors">ByteKenji</div>
                      </div>
                    </a>
                  </StaggerItem>
                  <StaggerItem>
                    <a 
                      href="https://x.com/Byte_Kenji" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex flex-col items-center gap-3 group"
                    >
                      <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                        <XIcon className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">Twitter/X</div>
                        <div className="font-medium group-hover:text-primary transition-colors">@Byte_Kenji</div>
                      </div>
                    </a>
                  </StaggerItem>
                </StaggerContainer>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};
