import { createFileRoute } from "@tanstack/react-router";
import { useParams, Link } from "@/lib/router-compat";
import { ArrowLeft, Twitter, Linkedin, LinkIcon, Check, Clock } from "lucide-react";
import { motion, useScroll, useSpring } from "framer-motion";
import { useRef, useState, useCallback } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ChatBot } from "@/components/ChatBot";

import { blogPosts } from "@/data/blogPosts";
import { toast } from "sonner";

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};

const fadeSlideUp = {
  hidden: { opacity: 0, y: 30, filter: "blur(8px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

const scaleReveal = {
  hidden: { opacity: 0, scale: 0.92, y: 40 },
  show: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } },
};

/* ─── Reading Progress Bar ─── */
const ReadingProgressBar = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-primary via-primary/80 to-accent origin-left z-[100]"
      style={{ scaleX }}
    />
  );
};

/* ─── Share Buttons ─── */
const ShareButtons = ({ title, slug }: { title: string; slug: string }) => {
  const [copied, setCopied] = useState(false);
  const url = `${typeof window === "undefined" ? "" : window.location.origin}/blog/${slug}`;
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const copyLink = useCallback(() => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    toast.success("Link copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  }, [url]);

  const buttons = [
    {
      label: "Twitter",
      icon: Twitter,
      href: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`,
      hoverClass: "hover:bg-[hsl(203,89%,53%)]/10 hover:text-[hsl(203,89%,53%)] hover:border-[hsl(203,89%,53%)]/30",
    },
    {
      label: "LinkedIn",
      icon: Linkedin,
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      hoverClass: "hover:bg-[hsl(210,80%,42%)]/10 hover:text-[hsl(210,80%,42%)] hover:border-[hsl(210,80%,42%)]/30",
    },
  ];

  return (
    <motion.div
      className="flex items-center gap-3 flex-wrap"
      variants={fadeSlideUp}
    >
      <span className="text-muted-foreground text-sm font-medium mr-1">Share</span>
      {buttons.map((btn) => (
        <motion.a
          key={btn.label}
          href={btn.href}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm text-muted-foreground text-sm transition-all duration-300 ${btn.hoverClass}`}
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
        >
          <btn.icon className="w-4 h-4" />
          {btn.label}
        </motion.a>
      ))}
      <motion.button
        onClick={copyLink}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm text-muted-foreground text-sm transition-all duration-300 hover:bg-primary/10 hover:text-primary hover:border-primary/30"
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
      >
        {copied ? <Check className="w-4 h-4 text-green-500" /> : <LinkIcon className="w-4 h-4" />}
        {copied ? "Copied!" : "Copy Link"}
      </motion.button>
    </motion.div>
  );
};

const BlogDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const post = blogPosts.find((p) => p.slug === slug);

  if (!post) {
    return (
      <div className="min-h-screen text-foreground relative">
        <Navbar />
        <div className="container mx-auto px-6 pt-32 text-center">
          <h1 className="font-display text-4xl font-bold mb-4">Article not found</h1>
          <Link to="/blog" className="text-primary hover:underline">← Back to Blog</Link>
        </div>
        <Footer />
      </div>
    );
  }

  const relatedPosts = blogPosts.filter((p) => p.id !== post.id).slice(0, 3);

  return (
    <div className="min-h-screen text-foreground overflow-hidden relative">
      <ReadingProgressBar />
      <Navbar />

      <section className="relative pt-24 pb-16">

        {/* Cinematic background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <motion.div
            className="absolute top-1/4 left-1/3 w-[500px] h-[500px] bg-primary/8 rounded-full blur-[150px]"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          />
          <motion.div
            className="absolute bottom-1/3 right-1/4 w-[400px] h-[400px] bg-accent/6 rounded-full blur-[120px]"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.4, delay: 0.3, ease: "easeOut" }}
          />
        </div>

        <motion.div
          className="container mx-auto px-6 relative z-10 max-w-4xl"
          variants={stagger}
          initial="hidden"
          animate="show"
        >
          {/* Back link */}
          <motion.div variants={fadeSlideUp}>
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-8 group"
            >
              <motion.span
                className="inline-block"
                whileHover={{ x: -4 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <ArrowLeft className="w-4 h-4" />
              </motion.span>
              Back to Blog
            </Link>
          </motion.div>

          {/* Header */}
          <motion.div variants={fadeSlideUp}>
            <div className="flex items-center gap-3 text-muted-foreground text-sm mb-3">
              <span>{post.date}</span>
              <span className="w-1 h-1 rounded-full bg-muted-foreground/50" />
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                {Math.max(1, Math.ceil(post.content.split(/\s+/).length / 200))} min read
              </span>
            </div>
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-6 gradient-text">
              {post.title}
            </h1>
          </motion.div>

          {/* Share Buttons */}
          <div className="mb-8">
            <ShareButtons title={post.title} slug={post.slug} />
          </div>

          {/* Hero Image with cinematic scale-in */}
          <motion.div
            className="relative rounded-2xl overflow-hidden mb-12 border border-border/50"
            variants={scaleReveal}
            style={{ perspective: "1000px", transformStyle: "preserve-3d" }}
          >
            <motion.img
              src={post.image}
              alt={post.title}
              className="w-full h-64 md:h-96 object-cover"
              initial={{ scale: 1.15 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            />
            <div className="absolute inset-0 opacity-[0.03] bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIj48ZmlsdGVyIGlkPSJhIj48ZmVUdXJidWxlbmNlIHR5cGU9ImZyYWN0YWxOb2lzZSIgYmFzZUZyZXF1ZW5jeT0iLjgiLz48L2ZpbHRlcj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWx0ZXI9InVybCgjYSkiIG9wYWNpdHk9IjEiLz48L3N2Zz4=')]" />
            <div className="absolute inset-0 bg-gradient-to-t from-background/20 via-transparent to-transparent" />
          </motion.div>

          {/* Content with staggered paragraph reveals */}
          <motion.div className="prose prose-invert prose-lg max-w-none" variants={fadeSlideUp}>
            {post.content?.split("\n\n").map((paragraph, i) => (
              <motion.p
                key={i}
                className="text-foreground/80 leading-relaxed mb-6"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
              >
                {paragraph.startsWith("**") ? (
                  <>
                    <strong className="text-foreground">{paragraph.match(/\*\*(.*?)\*\*/)?.[1]}</strong>
                    {paragraph.replace(/\*\*.*?\*\*/, "")}
                  </>
                ) : (
                  paragraph
                )}
              </motion.p>
            ))}
          </motion.div>

          {/* Bottom Share Buttons */}
          <motion.div
            className="mt-12 pt-8 border-t border-border/50"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-muted-foreground text-sm mb-4">Enjoyed this article? Share it with others</p>
            <ShareButtons title={post.title} slug={post.slug} />
          </motion.div>

          {/* Related Posts with 3D hover */}
          <motion.div
            className="mt-16 pt-12 border-t border-border/50"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <h3 className="font-display text-2xl font-bold mb-8">More stories</h3>
            <div className="grid md:grid-cols-3 gap-6" style={{ perspective: "800px" }}>
              {relatedPosts.map((related, i) => (
                <Link key={related.id} to={`/blog/${related.slug}`}>
                  <motion.div
                    className="group rounded-2xl overflow-hidden border border-border/50 bg-card/50 cursor-pointer"
                    initial={{ opacity: 0, y: 30, rotateY: i % 2 === 0 ? -5 : 5 }}
                    whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                    whileHover={{ y: -6, scale: 1.03, rotateY: i % 2 === 0 ? 2 : -2 }}
                    style={{ transformStyle: "preserve-3d" }}
                  >
                    <div className="relative h-36 overflow-hidden">
                      <img
                        src={related.image}
                        alt={related.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-card via-card/30 to-transparent" />
                    </div>
                    <div className="p-4">
                      <h4 className="font-display text-sm font-bold group-hover:text-primary transition-colors line-clamp-2">
                        {related.title}
                      </h4>
                      <p className="text-muted-foreground text-xs mt-1">{related.date}</p>
                    </div>
                    <div className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br from-primary/[0.03] via-transparent to-transparent" />
                  </motion.div>
                </Link>
              ))}
            </div>
          </motion.div>
        </motion.div>
      </section>

      <Footer />
      <ChatBot />
    </div>
  );
};


export const Route = createFileRoute("/blog_/$slug")({ component: BlogDetail, head: () => ({ meta: [{ title: "Blog Detail | ByteKenji" }, { name: "description", content: "Explore ByteKenji blog detail." }, { property: "og:title", content: "Blog Detail | ByteKenji" }, { property: "og:description", content: "Explore ByteKenji blog detail." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }) });
