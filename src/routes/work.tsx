import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { motion, useScroll, useTransform, useInView, AnimatePresence } from "framer-motion";
import { ArrowRight, ExternalLink, Eye } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ChatBot } from "@/components/ChatBot";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/router-compat";
import { VideoTestimonials } from "@/components/VideoTestimonials";
import sudarshanNikamAsset from "@/assets/sudarshan-nikam.png.asset.json";
const sudarshanNikam = sudarshanNikamAsset.url;

// Animation variants
const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 }
  }
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5 } }
};

// Section Badge Component
const SectionBadge = ({ children }: { children: React.ReactNode }) => (
  <motion.span 
    variants={fadeInUp}
    className="inline-block px-4 py-2 rounded-full border border-border/50 bg-secondary/50 text-sm font-medium text-muted-foreground mb-6"
  >
    {children}
  </motion.span>
);

// Animated Section Wrapper
const AnimatedSection = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  
  return (
    <motion.section
      ref={ref}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={staggerContainer}
      className={className}
    >
      {children}
    </motion.section>
  );
};

import { projects, getFeaturedProjects } from "@/data/projects";

// Categories for filter
const categories = ["All", "Web App", "Website", "Web Design", "UI/UX Design", "Brand Identity", "App Development"];

// Testimonials
const testimonials = [
  {
    quote: "ByteKenji brought our creative vision to life with exceptional quality and professionalism. Their understanding of storytelling and digital craft is truly outstanding.",
    author: "Sudarshan Mohan Nikam",
    role: "CEO & Founder, Linecraft Studios",
    image: sudarshanNikam,
  },
];

const Work = () => {
  const heroRef = useRef(null);
  const [activeFilter, setActiveFilter] = useState("All");
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  });
  
  // Parallax transforms
  const heroOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.5], [1, 0.95]);
  const heroY = useTransform(scrollYProgress, [0, 0.5], [0, 100]);
  const layer1Y = useTransform(scrollYProgress, [0, 1], [0, 300]);
  const layer2Y = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const layer3Y = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const layer4Y = useTransform(scrollYProgress, [0, 1], [0, 100]);
  const rotate1 = useTransform(scrollYProgress, [0, 1], [0, 45]);
  const rotate2 = useTransform(scrollYProgress, [0, 1], [0, -30]);

  const filteredProjects = activeFilter === "All" 
    ? projects 
    : projects.filter(p => p.category === activeFilter);

  return (
    <div className="min-h-screen text-foreground overflow-x-hidden relative">
      <Navbar />
      
      {/* Hero Section */}
      <motion.section 
        ref={heroRef}
        style={{ opacity: heroOpacity, scale: heroScale, y: heroY }}
        className="min-h-screen flex items-center justify-center relative overflow-hidden"
      >
        {/* Parallax Background Layers */}
        <motion.div style={{ y: layer1Y }} className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[10%] left-[5%] w-[600px] h-[600px] bg-primary/5 rounded-full blur-[200px]" />
          <div className="absolute bottom-[10%] right-[5%] w-[500px] h-[500px] bg-accent/5 rounded-full blur-[180px]" />
        </motion.div>

        <motion.div style={{ y: layer2Y }} className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/3 left-1/4 w-[400px] h-[400px] bg-primary/10 rounded-full blur-[150px] animate-pulse" />
          <div className="absolute bottom-1/3 right-1/4 w-[350px] h-[350px] bg-accent/10 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: "1s" }} />
        </motion.div>

        <motion.div style={{ y: layer3Y }} className="absolute inset-0 bg-[linear-gradient(hsl(var(--border)/0.15)_1px,transparent_1px),linear-gradient(90deg,hsl(var(--border)/0.15)_1px,transparent_1px)] bg-[size:80px_80px] [mask-image:radial-gradient(ellipse_at_center,black_10%,transparent_60%)] pointer-events-none" />

        {/* Floating Elements */}
        <motion.div 
          style={{ y: layer4Y, rotate: rotate1 }}
          animate={{ y: [-20, 20, -20] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/4 left-[10%] w-24 h-24 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 border border-primary/30 backdrop-blur-sm"
        />
        <motion.div 
          style={{ y: layer4Y, rotate: rotate2 }}
          animate={{ y: [20, -20, 20] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/3 right-[12%] w-20 h-20 rounded-xl bg-gradient-to-br from-accent/25 to-primary/25 border border-accent/30 backdrop-blur-sm"
        />
        <motion.div 
          style={{ y: layer3Y }}
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[15%] left-[40%] w-4 h-4 rounded-full bg-primary shadow-[0_0_20px_10px_hsl(var(--primary)/0.3)]"
        />
        <motion.div 
          style={{ y: layer2Y }}
          animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0.7, 0.4] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute bottom-[20%] right-[35%] w-3 h-3 rounded-full bg-accent shadow-[0_0_15px_8px_hsl(var(--accent)/0.3)]"
        />

        <div className="container mx-auto px-6 relative z-10 text-center">
          <motion.span 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-block px-4 py-2 rounded-full border border-border/50 bg-secondary/50 text-sm font-medium text-muted-foreground mb-8"
          >
            Our Work
          </motion.span>
          
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="font-display text-5xl md:text-7xl lg:text-8xl font-bold leading-tight mb-8"
          >
            Featured
            <span className="gradient-text block">Projects</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto"
          >
            Explore our portfolio of successful projects that showcase our expertise and creativity.
          </motion.p>
        </div>

        {/* Scroll Indicator */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="absolute bottom-12 left-1/2 -translate-x-1/2"
        >
          <motion.div 
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-6 h-10 rounded-full border-2 border-muted-foreground/30 flex items-start justify-center p-2"
          >
            <div className="w-1.5 h-3 bg-primary rounded-full" />
          </motion.div>
        </motion.div>
      </motion.section>

      {/* Filter & Projects Grid */}
      <AnimatedSection className="py-32 relative">
        <div className="container mx-auto px-6">
          {/* Filter Tabs */}
          <motion.div 
            variants={fadeInUp}
            className="flex flex-wrap justify-center gap-3 mb-16"
          >
            {categories.map((category) => (
              <motion.button
                key={category}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setActiveFilter(category)}
                className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${
                  activeFilter === category
                    ? "bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg shadow-primary/30"
                    : "bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground border border-border/50"
                }`}
              >
                {category}
              </motion.button>
            ))}
          </motion.div>

          {/* Projects Grid */}
          <motion.div 
            layout
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project) => (
                <motion.div
                  key={project.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                  whileHover={{ y: -10 }}
                  className="group relative"
                >
                  <Link to={`/work/${project.id}`}>
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-accent/10 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="relative bg-card/60 backdrop-blur-sm border border-border/50 rounded-2xl overflow-hidden hover:border-primary/30 transition-all duration-300">
                      {/* Image */}
                      <div className="aspect-[4/3] relative overflow-hidden">
                        <img 
                          src={project.image} 
                          alt={project.title}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        
                        {/* Overlay Actions */}
                        <div className="absolute inset-0 flex items-center justify-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                          <motion.div 
                            whileHover={{ scale: 1.1 }}
                            className="w-12 h-12 rounded-full bg-background/90 backdrop-blur-sm flex items-center justify-center"
                          >
                            <Eye className="w-5 h-5 text-foreground" />
                          </motion.div>
                          <motion.div 
                            whileHover={{ scale: 1.1 }}
                            className="w-12 h-12 rounded-full bg-primary flex items-center justify-center"
                          >
                            <ExternalLink className="w-5 h-5 text-primary-foreground" />
                          </motion.div>
                        </div>

                        {/* Category Badge */}
                        <div className="absolute top-4 left-4">
                          <span className="px-3 py-1 rounded-full bg-background/80 backdrop-blur-sm text-xs font-medium">
                            {project.category}
                          </span>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-6">
                        <h3 className="font-display text-xl font-semibold mb-2">{project.title}</h3>
                        <p className="text-muted-foreground text-sm mb-4">{project.description}</p>
                        <div className="flex flex-wrap gap-2">
                          {project.tags.map((tag) => (
                            <span 
                              key={tag}
                              className="px-2 py-1 rounded-md bg-secondary/50 text-xs text-muted-foreground"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </AnimatedSection>

      {/* Testimonials Section - Floating Infinite Carousel */}
      <AnimatedSection className="py-32 relative bg-secondary/20 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
        
        <div className="container mx-auto px-6 mb-16">
          <div className="text-center max-w-3xl mx-auto">
            <SectionBadge>Testimonials</SectionBadge>
            <motion.h2 variants={fadeInUp} className="font-display text-4xl md:text-5xl font-bold mb-6">
              What Our Clients Say
            </motion.h2>
            <motion.p variants={fadeInUp} className="text-muted-foreground text-lg">
              Don't just take our word for it — hear from some of our amazing clients.
            </motion.p>
          </div>
        </div>

        {/* Single Testimonial Card */}
        <div className="container mx-auto px-6">
          <div className="max-w-2xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              whileHover={{ scale: 1.02, y: -5 }}
              className="bg-card/60 backdrop-blur-sm border border-border/50 rounded-2xl p-8 hover:border-primary/30 transition-all group"
            >
              <div className="flex items-center gap-5 mb-6">
                <img 
                  src={testimonials[0]?.image} 
                  alt={testimonials[0]?.author}
                  className="w-16 h-16 rounded-full object-cover ring-2 ring-primary/20 group-hover:ring-primary/50 transition-all"
                />
                <div>
                  <div className="font-semibold text-lg text-foreground">{testimonials[0]?.author}</div>
                  <div className="text-sm text-muted-foreground">{testimonials[0]?.role}</div>
                </div>
              </div>
              <p className="text-muted-foreground text-base leading-relaxed">"{testimonials[0]?.quote}"</p>
            </motion.div>
          </div>
        </div>
      </AnimatedSection>

      {/* Video Testimonials Gallery */}
      <VideoTestimonials />

      {/* CTA Section */}
      <AnimatedSection className="py-32 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-secondary/50 to-background" />
        
        <div className="container mx-auto px-6 relative z-10">
          <motion.div variants={fadeInUp} className="max-w-3xl mx-auto text-center">
            <h2 className="font-display text-3xl md:text-5xl font-bold mb-6">
              Have a Project in <span className="gradient-text">Mind?</span>
            </h2>
            <p className="text-muted-foreground text-lg mb-8">
              Let's create something amazing together. We'd love to hear about your ideas.
            </p>
            <Link to="/#contact">
              <Button variant="hero" size="lg">
                Start Your Project
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </AnimatedSection>

      <Footer />
      <ChatBot />
    </div>
  );
};



export const Route = createFileRoute("/work")({ component: Work, head: () => ({ meta: [{ title: "Work | ByteKenji" }, { name: "description", content: "Explore ByteKenji work." }, { property: "og:title", content: "Work | ByteKenji" }, { property: "og:description", content: "Explore ByteKenji work." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }) });
