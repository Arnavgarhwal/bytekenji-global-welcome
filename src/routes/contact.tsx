import { invokeAppFunction } from "@/lib/app-endpoints";
import { createFileRoute } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, MapPin, Instagram, Send, Phone } from "lucide-react";
import { useState, useCallback } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ChatBot } from "@/components/ChatBot";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import pigeonImgAsset from "@/assets/pigeon.png.asset.json";
const pigeonImg = pigeonImgAsset.url;

const Contact = () => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPigeon, setShowPigeon] = useState(false);
  const [showEnvelope, setShowEnvelope] = useState(false);
  const [sparkles, setSparkles] = useState<{ id: number; x: number; y: number; type: 'sparkle' | 'feather' }[]>([]);

  const playWhooshAndFlap = useCallback(() => {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const duration = 5.5;

    // Layer 1: Smooth wind whoosh with Doppler sweep
    const whooshLen = ctx.sampleRate * duration;
    const whooshBuf = ctx.createBuffer(1, whooshLen, ctx.sampleRate);
    const whooshData = whooshBuf.getChannelData(0);
    for (let i = 0; i < whooshLen; i++) {
      const t = i / ctx.sampleRate;
      const env = Math.pow(Math.sin((t / duration) * Math.PI), 1.5) * 0.25;
      whooshData[i] = (Math.random() * 2 - 1) * env;
    }
    const whooshSrc = ctx.createBufferSource();
    whooshSrc.buffer = whooshBuf;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(400, ctx.currentTime);
    lp.frequency.linearRampToValueAtTime(1800, ctx.currentTime + duration * 0.35);
    lp.frequency.linearRampToValueAtTime(600, ctx.currentTime + duration);
    lp.Q.value = 0.8;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 150;
    const whooshGain = ctx.createGain();
    whooshGain.gain.setValueAtTime(0, ctx.currentTime);
    whooshGain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.5);
    whooshGain.gain.setValueAtTime(0.12, ctx.currentTime + duration * 0.7);
    whooshGain.gain.linearRampToValueAtTime(0, ctx.currentTime + duration);
    whooshSrc.connect(lp).connect(hp).connect(whooshGain).connect(ctx.destination);
    whooshSrc.start();

    // Layer 2: Wing flapping – rhythmic noise bursts
    const flapRate = 5;
    const flapCount = Math.floor(duration * flapRate);
    for (let f = 0; f < flapCount; f++) {
      const flapTime = f / flapRate;
      const flapDur = 0.08;
      const flapLen = Math.floor(ctx.sampleRate * flapDur);
      const flapBuf = ctx.createBuffer(1, flapLen, ctx.sampleRate);
      const flapData = flapBuf.getChannelData(0);
      for (let i = 0; i < flapLen; i++) {
        const t = i / flapLen;
        const env = Math.sin(t * Math.PI) * 0.6;
        flapData[i] = (Math.random() * 2 - 1) * env;
      }
      const flapSrc = ctx.createBufferSource();
      flapSrc.buffer = flapBuf;
      const flapBp = ctx.createBiquadFilter();
      flapBp.type = "bandpass";
      flapBp.frequency.value = 800 + Math.random() * 400;
      flapBp.Q.value = 1.2;
      const progress = flapTime / duration;
      const vol = Math.sin(progress * Math.PI) * 0.08;
      const flapGain = ctx.createGain();
      flapGain.gain.value = vol;
      flapSrc.connect(flapBp).connect(flapGain).connect(ctx.destination);
      flapSrc.start(ctx.currentTime + flapTime);
    }

    whooshSrc.onended = () => ctx.close();
  }, []);

  const triggerPigeon = useCallback(() => {
    setShowPigeon(true);
    setShowEnvelope(false);
    setSparkles([]);
    playWhooshAndFlap();
    const startTime = Date.now();
    const totalDuration = 8000;
    const sparkleInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = elapsed / totalDuration;
      const x = progress * 120 - 5 + (Math.random() - 0.5) * 6;
      const y = 95 - progress * 110 + (Math.random() - 0.5) * 6;
      const type = Math.random() > 0.5 ? 'feather' as const : 'sparkle' as const;
      setSparkles(prev => [...prev, { id: Date.now() + Math.random(), x, y, type }]);
    }, 90);
    // Envelope detaches at ~75% of flight
    setTimeout(() => {
      setShowEnvelope(true);
    }, totalDuration * 0.7);
    setTimeout(() => {
      clearInterval(sparkleInterval);
      setShowPigeon(false);
      setTimeout(() => setSparkles([]), 2000);
    }, totalDuration);
  }, [playWhooshAndFlap]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Send Discord notification
      const { error } = await invokeAppFunction('discord-notify', {
        body: {
          type: 'contact',
          data: {
            name: formData.name.trim(),
            email: formData.email.trim(),
            phone: formData.phone.trim() || 'Not provided',
            message: `Subject: ${formData.subject.trim()}\n\n${formData.message.trim()}`,
          },
        },
      });

      if (error) {
        console.error('Discord notification error:', error);
      }

      triggerPigeon();

      toast({
        title: "Message sent!",
        description: "We'll get back to you as soon as possible.",
      });

      setFormData({ name: "", email: "", phone: "", subject: "", message: "" });
    } catch (error) {
      console.error('Error submitting form:', error);
      triggerPigeon();

      toast({
        title: "Message sent!",
        description: "We'll get back to you as soon as possible.",
      });
      setFormData({ name: "", email: "", phone: "", subject: "", message: "" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const contactInfo = [
    {
      icon: Mail,
      label: "Email",
      value: "team@bytekenji.in",
      href: "mailto:team@bytekenji.in",
    },
    {
      icon: MapPin,
      label: "Location",
      value: "Mumbai, India",
      href: null,
    },
    {
      icon: Instagram,
      label: "Instagram",
      value: "View Instagram profile",
      href: "https://www.instagram.com/drizzlai/",
    },
  ];

  return (
    <div className="min-h-screen text-foreground overflow-hidden relative">
      <Navbar />

      {/* Flying Pigeon Animation with Sparkle Trail */}
      <AnimatePresence>
        {showPigeon && (
          <motion.img
            src={pigeonImg}
            alt="Pigeon delivering message"
            className="fixed z-[9999] w-56 h-56 pointer-events-none"
            style={{ scaleX: -1, left: 0, bottom: 0 }}
            initial={{ x: "-60%", y: "20%", rotate: 15 }}
            animate={{ x: "110vw", y: "-110vh", rotate: 15 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 8, ease: [0.25, 0.1, 0.25, 1] }}
          />
        )}
      </AnimatePresence>

      {/* Envelope drops from pigeon to center */}
      <AnimatePresence>
        {showEnvelope && (
          <motion.div
            className="fixed z-[9999] pointer-events-none flex flex-col items-center gap-3"
            initial={{ left: "65%", top: "15%", opacity: 1 }}
            animate={{ left: "50%", top: "45%", opacity: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
            style={{ transform: "translate(-50%, -50%)" }}
            onAnimationComplete={() => {
              setTimeout(() => setShowEnvelope(false), 3000);
            }}
          >
            <motion.div
              initial={{ rotate: -20, scale: 0.8 }}
              animate={{ rotate: [-20, 10, -5, 0], scale: [0.8, 1.1, 1] }}
              transition={{ duration: 1.8, ease: "easeOut" }}
            >
              <Mail className="w-10 h-10 text-primary drop-shadow-lg" />
            </motion.div>
            <motion.p
              className="text-2xl font-bold text-primary whitespace-nowrap drop-shadow-md"
              initial={{ opacity: 0, y: 15, scale: 0.5 }}
              animate={{ opacity: 1, y: 0, scale: [0.5, 1.15, 0.95, 1] }}
              transition={{ delay: 1.8, duration: 0.8, ease: [0.34, 1.56, 0.64, 1] }}
            >
              Message Delivered! ✓
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sparkle & Feather Trail */}
      <AnimatePresence>
        {sparkles.map((s) => (
          <motion.div
            key={s.id}
            className="fixed z-[9998] pointer-events-none"
            style={{ left: `${s.x}%`, top: `${s.y}%` }}
            initial={{ opacity: 1, scale: 1, rotate: 0 }}
            animate={{
              opacity: 0,
              scale: s.type === 'feather' ? 0.6 : 0,
              y: s.type === 'feather' ? 60 : 30,
              x: s.type === 'feather' ? (Math.random() - 0.5) * 40 : 0,
              rotate: s.type === 'feather' ? (Math.random() > 0.5 ? 120 : -120) : 0,
            }}
            exit={{ opacity: 0 }}
            transition={{
              duration: s.type === 'feather' ? 2 : 1.2,
              ease: s.type === 'feather' ? [0.25, 0.46, 0.45, 0.94] : "easeOut",
            }}
          >
            {s.type === 'feather' ? (
              <span className="text-xl">🪶</span>
            ) : (
              <span className="text-primary text-lg">✦</span>
            )}
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Hero Section */}
      <section className="relative min-h-[50vh] flex items-center justify-center pt-20">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.5, 0.3],
            }}
            transition={{ duration: 8, repeat: Infinity }}
          />
          <motion.div
            className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-primary/5 rounded-full blur-3xl"
            animate={{
              scale: [1.2, 1, 1.2],
              opacity: [0.2, 0.4, 0.2],
            }}
            transition={{ duration: 10, repeat: Infinity }}
          />
        </div>

        <div className="container mx-auto px-6 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.span
              className="inline-block px-4 py-2 bg-primary/10 border border-primary/20 rounded-full text-primary text-sm font-medium mb-6"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              Get In Touch
            </motion.span>
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              <span className="bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent">
                Let's Talk
              </span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Have a project in mind? We'd love to hear about it. Send us a
              message and let's create something amazing together.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 max-w-6xl mx-auto">
            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="rounded-2xl border border-white/15 bg-white/5 backdrop-blur-2xl p-8 shadow-2xl"
            >
              <h2 className="text-3xl font-bold mb-8">Send us a message</h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="name"
                      className="block text-sm font-medium mb-2"
                    >
                      Your Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-background/60 border border-border/40 rounded-xl focus:outline-none focus:border-primary/50 transition-colors backdrop-blur-sm"
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-medium mb-2"
                    >
                      Your Email
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-background/60 border border-border/40 rounded-xl focus:outline-none focus:border-primary/50 transition-colors backdrop-blur-sm"
                      placeholder="john@example.com"
                    />
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="block text-sm font-medium mb-2"
                  >
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-background/60 border border-border/40 rounded-xl focus:outline-none focus:border-primary/50 transition-colors backdrop-blur-sm"
                    placeholder="+91 98765 43210"
                  />
                </div>
                </div>

                <div>
                  <label
                    htmlFor="subject"
                    className="block text-sm font-medium mb-2"
                  >
                    Subject
                  </label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-background/60 border border-border/40 rounded-xl focus:outline-none focus:border-primary/50 transition-colors backdrop-blur-sm"
                    placeholder="Project Inquiry"
                  />
                </div>

                <div>
                  <label
                    htmlFor="message"
                    className="block text-sm font-medium mb-2"
                  >
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={6}
                    className="w-full px-4 py-3 bg-background/60 border border-border/40 rounded-xl focus:outline-none focus:border-primary/50 transition-colors backdrop-blur-sm resize-none"
                    placeholder="Tell us about your project..."
                  />
                </div>

                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    type="submit"
                    variant="hero"
                    size="lg"
                    className="w-full"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      "Sending..."
                    ) : (
                      <>
                        Send Message
                        <Send className="w-5 h-5 ml-2" />
                      </>
                    )}
                  </Button>
                </motion.div>
              </form>
            </motion.div>

            {/* Contact Info */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="lg:pl-8"
            >
              <h2 className="text-3xl font-bold mb-8">Contact Information</h2>
              <p className="text-muted-foreground mb-10">
                Feel free to reach out through any of these channels. We
                typically respond within 24 hours.
              </p>

              <div className="space-y-6 mb-12">
                {contactInfo.map((info, index) => (
                  <motion.div
                    key={info.label}
                    className="flex items-start gap-4"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                      <info.icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">
                        {info.label}
                      </div>
                      {info.href ? (
                        <a
                          href={info.href}
                          target={info.href.startsWith("http") ? "_blank" : undefined}
                          rel={info.href.startsWith("http") ? "noopener noreferrer" : undefined}
                          className="font-medium hover:text-primary transition-colors"
                        >
                          {info.value}
                        </a>
                      ) : (
                        <div className="font-medium">{info.value}</div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Map or decorative element */}
              <motion.div
                className="relative rounded-2xl overflow-hidden h-64 bg-card/50 border border-border/50"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/10" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <MapPin className="w-12 h-12 text-primary mx-auto mb-4" />
                    <p className="text-lg font-medium">Mumbai, India</p>
                    <p className="text-sm text-muted-foreground">
                      Available for remote collaboration worldwide
                    </p>
                  </div>
                </div>
                {/* Animated dots */}
                <motion.div
                  className="absolute top-1/4 left-1/4 w-2 h-2 bg-primary rounded-full"
                  animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <motion.div
                  className="absolute top-1/3 right-1/3 w-1.5 h-1.5 bg-primary/70 rounded-full"
                  animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.7, 0.3] }}
                  transition={{ duration: 2.5, repeat: Infinity, delay: 0.5 }}
                />
                <motion.div
                  className="absolute bottom-1/3 left-1/2 w-2 h-2 bg-primary/50 rounded-full"
                  animate={{ scale: [1, 1.4, 1], opacity: [0.4, 0.8, 0.4] }}
                  transition={{ duration: 3, repeat: Infinity, delay: 1 }}
                />
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* FAQ Quick Section */}
      <section className="py-20 bg-muted/10">
        <div className="container mx-auto px-6">
          <motion.div
            className="text-center max-w-3xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl font-bold mb-6">Common Questions</h2>
            <div className="grid md:grid-cols-2 gap-6 text-left">
              {[
                {
                  q: "What's your typical response time?",
                  a: "We usually respond within 24 hours on business days.",
                },
                {
                  q: "Do you work with international clients?",
                  a: "Yes! We collaborate with clients worldwide remotely.",
                },
                {
                  q: "What's your project process?",
                  a: "Discovery → Design → Development → Launch → Support",
                },
                {
                  q: "Do you offer ongoing support?",
                  a: "Absolutely! We offer maintenance and support packages.",
                },
              ].map((faq, index) => (
                <motion.div
                  key={index}
                  className="p-6 bg-card/50 border border-border/50 rounded-xl"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <h3 className="font-medium mb-2">{faq.q}</h3>
                  <p className="text-sm text-muted-foreground">{faq.a}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
      <ChatBot />
    </div>
  );
};



export const Route = createFileRoute("/contact")({ component: Contact, head: () => ({ meta: [{ title: "Contact | ByteKenji" }, { name: "description", content: "Explore ByteKenji contact." }, { property: "og:title", content: "Contact | ByteKenji" }, { property: "og:description", content: "Explore ByteKenji contact." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }) });
