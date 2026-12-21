import { createFileRoute } from "@tanstack/react-router";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { Link } from "@/lib/router-compat";
import { useRef } from "react";
import { ArrowRight, Sparkles, BookOpen } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ChatBot } from "@/components/ChatBot";

import { FloatingParticles } from "@/components/ParallaxBackground";
import { blogPosts } from "@/data/blogPosts";

const featuredPost = blogPosts.find((p) => p.featured)!;
const latestPosts = blogPosts.filter((p) => !p.featured);

/* ─── Cinematic Hero Card ─── */
const HeroCard = ({ post }: { post: typeof blogPosts[0] }) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["-10%", "10%"]);
  const imgScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.15, 1.05, 1]);

  return (
    <Link to={`/blog/${post.slug}`}>
      <motion.div
        ref={ref}
        className="group relative rounded-3xl overflow-hidden border border-border/30 bg-card/30 backdrop-blur-sm cursor-pointer"
        initial={{ opacity: 0, y: 60, rotateX: 8 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        style={{ perspective: "1200px" }}
      >
        {/* Parallax Image */}
        <div className="relative h-[50vh] md:h-[60vh] overflow-hidden">
          <motion.img
            src={post.image}
            alt={post.title}
            className="w-full h-full object-cover"
            style={{ y: imgY, scale: imgScale }}
          />
          {/* Cinematic overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-transparent to-accent/10 mix-blend-overlay" />

          {/* Film grain effect */}
          <div className="absolute inset-0 opacity-[0.03] bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIj48ZmlsdGVyIGlkPSJhIj48ZmVUdXJidWxlbmNlIHR5cGU9ImZyYWN0YWxOb2lzZSIgYmFzZUZyZXF1ZW5jeT0iLjgiLz48L2ZpbHRlcj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWx0ZXI9InVybCgjYSkiIG9wYWNpdHk9IjEiLz48L3N2Zz4=')]" />
        </div>

        {/* Content */}
        <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.7 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <span className="px-3 py-1 rounded-full bg-primary/20 border border-primary/30 text-primary text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3 h-3" /> Featured
              </span>
              <span className="text-muted-foreground text-sm">{post.date}</span>
            </div>

            <h1 className="font-display text-3xl md:text-5xl lg:text-6xl font-bold mb-4 leading-tight">
              <span className="gradient-text">{post.title}</span>
            </h1>

            <p className="text-muted-foreground text-base md:text-lg max-w-2xl mb-6 line-clamp-2">
              {post.content.substring(0, 150)}...
            </p>

            <motion.span
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary/10 border border-primary/30 text-primary font-medium group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-500"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
            >
              Read Story <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </motion.span>
          </motion.div>
        </div>

        {/* Corner glow on hover */}
        <div className="absolute -top-20 -right-20 w-60 h-60 bg-primary/20 rounded-full blur-[100px] opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
      </motion.div>
    </Link>
  );
};

/* ─── 3D Blog Card ─── */
const BlogCard3D = ({
  post,
  index,
  variant = "default",
}: {
  post: typeof blogPosts[0];
  index: number;
  variant?: "large" | "default" | "wide";
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: cardRef, offset: ["start end", "end start"] });
  const parallaxY = useTransform(scrollYProgress, [0, 1], [30, -30]);
  const springY = useSpring(parallaxY, { stiffness: 100, damping: 30 });

  const imageHeight = variant === "large" ? "h-64 md:h-80" : variant === "wide" ? "h-52" : "h-44";
  const titleSize = variant === "large" ? "text-xl md:text-2xl" : variant === "wide" ? "text-lg" : "text-base";

  return (
    <Link to={`/blog/${post.slug}`}>
      <motion.article
        ref={cardRef}
        className="group relative rounded-2xl overflow-hidden border border-border/40 bg-card/40 backdrop-blur-sm cursor-pointer h-full"
        initial={{ opacity: 0, y: 50, rotateY: index % 2 === 0 ? -5 : 5 }}
        whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.7, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
        whileHover={{ y: -8, scale: 1.02, rotateY: index % 2 === 0 ? 2 : -2 }}
        style={{ perspective: "800px", transformStyle: "preserve-3d" }}
      >
        {/* Parallax Image */}
        <div className={`relative ${imageHeight} overflow-hidden`}>
          <motion.img
            src={post.image}
            alt={post.title}
            className="w-full h-full object-cover transition-transform duration-700"
            style={{ y: springY, scale: 1.1 }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
          
          {/* Cinematic light streak */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        </div>

        {/* Content */}
        <div className="p-5 relative">
          {/* Floating date pill */}
          <div className="flex items-center gap-2 mb-3">
            <BookOpen className="w-3.5 h-3.5 text-primary/60" />
            <span className="text-muted-foreground text-xs">{post.date}</span>
          </div>

          <h3 className={`font-display ${titleSize} font-bold text-foreground mb-3 group-hover:text-primary transition-colors duration-300 leading-tight`}>
            {post.title}
          </h3>

          <p className="text-muted-foreground text-sm line-clamp-2 mb-4">
            {post.content.substring(0, 100)}...
          </p>

          <motion.span
            className="inline-flex items-center gap-1.5 text-primary text-sm font-medium opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0"
          >
            Read more <ArrowRight className="w-3.5 h-3.5" />
          </motion.span>

          {/* Bottom glow */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        </div>

        {/* 3D shine effect */}
        <div className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br from-white/[0.03] via-transparent to-transparent" />
      </motion.article>
    </Link>
  );
};

/* ─── Main Blog Page ─── */
const Blog = () => {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const headerOpacity = useTransform(heroScroll, [0, 0.3], [1, 0]);
  const headerScale = useTransform(heroScroll, [0, 0.3], [1, 0.95]);

  return (
    <div className="min-h-screen text-foreground overflow-hidden relative">
      <Navbar />

      {/* ── Cinematic Hero ── */}
      <section ref={heroRef} className="relative pt-28 pb-20">
        <FloatingParticles count={8} />

        {/* Background cinematic glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/3 left-1/4 w-[500px] h-[500px] bg-primary/8 rounded-full blur-[150px]" />
          <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-accent/6 rounded-full blur-[120px]" />
        </div>

        <div className="container mx-auto px-6 relative z-10">
          {/* Section header */}
          <motion.div
            className="text-center mb-14"
            style={{ opacity: headerOpacity, scale: headerScale }}
          >
            <motion.span
              className="text-primary font-semibold text-sm uppercase tracking-wider"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              Our Blog
            </motion.span>
            <motion.h2
              className="font-display text-4xl md:text-6xl font-bold mt-4"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.7 }}
            >
              Stories & <span className="gradient-text">Insights</span>
            </motion.h2>
            <motion.p
              className="text-muted-foreground mt-4 max-w-xl mx-auto"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
            >
              Dive into our world of design, development, and digital innovation
            </motion.p>
          </motion.div>

          {/* Featured Hero Card */}
          <HeroCard post={featuredPost} />
        </div>
      </section>

      {/* ── Latest Stories Grid ── */}
      <section className="py-20 relative">
        <FloatingParticles count={5} />

        {/* Section glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[180px]" />
        </div>

        <div className="container mx-auto px-6 relative z-10">
          <motion.div
            className="flex items-center gap-4 mb-12"
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="w-1 h-10 bg-gradient-to-b from-primary to-primary/20 rounded-full" />
            <h2 className="font-display text-3xl md:text-4xl font-bold">
              Latest <span className="gradient-text">Stories</span>
            </h2>
          </motion.div>

          {/* Bento Grid - Row 1 */}
          <div className="grid md:grid-cols-5 gap-6 mb-6" style={{ perspective: "1000px" }}>
            <div className="md:col-span-3">
              {latestPosts[0] && <BlogCard3D post={latestPosts[0]} index={0} variant="large" />}
            </div>
            <div className="md:col-span-2 flex flex-col gap-6">
              {latestPosts.slice(1, 3).map((post, i) => (
                <BlogCard3D key={post.id} post={post} index={i + 1} />
              ))}
            </div>
          </div>

          {/* Row 2 */}
          <div className="grid md:grid-cols-2 gap-6" style={{ perspective: "1000px" }}>
            {latestPosts.slice(3).map((post, i) => (
              <BlogCard3D key={post.id} post={post} index={i + 3} variant="wide" />
            ))}
          </div>
        </div>
      </section>

      <Footer />
      <ChatBot />
    </div>
  );
};



export const Route = createFileRoute("/blog")({ component: Blog, head: () => ({ meta: [{ title: "Blog | ByteKenji" }, { name: "description", content: "Explore ByteKenji blog." }, { property: "og:title", content: "Blog | ByteKenji" }, { property: "og:description", content: "Explore ByteKenji blog." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }) });
