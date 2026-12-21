import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, X, Quote, Star } from "lucide-react";
import { useTranslation } from "react-i18next";
import sudarshanNikamAsset from "@/assets/sudarshan-nikam.png.asset.json";
const sudarshanNikam = sudarshanNikamAsset.url;

const videoTestimonial = {
  name: "Sudarshan Mohan Nikam",
  role: "CEO & Founder",
  company: "Linecraft Studios",
  thumbnail: sudarshanNikam,
  videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
  quote: "ByteKenji brought our creative vision to life with exceptional quality and professionalism. Their understanding of storytelling and digital craft is truly outstanding.",
  rating: 5,
};

export const VideoTestimonials = () => {
  const { t } = useTranslation();
  const [showVideo, setShowVideo] = useState(false);

  return (
    <section className="py-32 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-secondary/20 to-background" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[100px]" />

      <div className="container mx-auto px-6 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-20"
        >
          <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            {t("testimonials.subtitle")}
          </span>
          <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
            <span className="bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent">
              {t("testimonials.title")}
            </span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            {t("testimonials.description")}
          </p>
        </motion.div>

        {/* Single Testimonial Card */}
        <div className="max-w-xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="rounded-2xl overflow-hidden bg-card border border-border/50 shadow-2xl"
            style={{
              boxShadow: "0 30px 60px -15px hsl(var(--primary) / 0.3), 0 0 40px hsl(var(--primary) / 0.1)",
            }}
          >
            {/* Video Thumbnail */}
            <div
              className="relative aspect-video overflow-hidden cursor-pointer group"
              onClick={() => setShowVideo(true)}
            >
              <img
                src={videoTestimonial.thumbnail}
                alt={videoTestimonial.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />

              {/* Play Button */}
              <div className="absolute inset-0 flex items-center justify-center">
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-20 h-20 rounded-full bg-primary/90 flex items-center justify-center shadow-[0_0_40px_hsl(var(--primary)/0.6)] group-hover:bg-primary transition-colors"
                >
                  <Play className="w-8 h-8 text-primary-foreground ml-1" fill="currentColor" />
                </motion.div>
              </div>

              {/* Rating Badge */}
              <div className="absolute top-4 right-4 flex gap-1 bg-background/80 backdrop-blur-sm px-3 py-1.5 rounded-full">
                {[...Array(videoTestimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                ))}
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              <div className="flex items-start gap-3 mb-4">
                <Quote className="w-8 h-8 text-primary/40 flex-shrink-0 mt-1" />
                <p className="text-muted-foreground text-sm md:text-base leading-relaxed">
                  "{videoTestimonial.quote}"
                </p>
              </div>

              <div className="flex items-center gap-4 pt-4 border-t border-border/50">
                <div className="w-12 h-12 rounded-full overflow-hidden ring-2 ring-primary/30">
                  <img
                    src={videoTestimonial.thumbnail}
                    alt={videoTestimonial.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h4 className="font-semibold text-foreground">{videoTestimonial.name}</h4>
                  <p className="text-sm text-muted-foreground">
                    {videoTestimonial.role}, {videoTestimonial.company}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Video Modal */}
      <AnimatePresence>
        {showVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-xl p-4"
            onClick={() => setShowVideo(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="relative w-full max-w-4xl aspect-video rounded-2xl overflow-hidden bg-card border border-border/50 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setShowVideo(false)}
                className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-background/80 flex items-center justify-center text-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <iframe
                src={`${videoTestimonial.videoUrl}?autoplay=1`}
                title={videoTestimonial.name}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
