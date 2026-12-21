import { useState, useRef, useEffect } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { MessageCircle, X, Send, Bot, User, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import genieImgAsset from "@/assets/genie.png.asset.json";
const genieImg = genieImgAsset.url;

type Message = { role: "user" | "assistant"; content: string };

const CHAT_URL = "/api/public/chat";

/* ─── Genie Speech using browser SpeechSynthesis ─── */
const playGenieSound = () => {
  try {
    const synth = window.speechSynthesis;

    // Mystical chime before speech using Web Audio API
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.15, now);
    master.gain.linearRampToValueAtTime(0, now + 2);
    master.connect(ctx.destination);

    // Deep ethereal drone
    const drone = ctx.createOscillator();
    const droneGain = ctx.createGain();
    drone.type = "sine";
    drone.frequency.setValueAtTime(90, now);
    drone.frequency.linearRampToValueAtTime(110, now + 1.5);
    droneGain.gain.setValueAtTime(0, now);
    droneGain.gain.linearRampToValueAtTime(0.2, now + 0.3);
    droneGain.gain.linearRampToValueAtTime(0, now + 1.8);
    drone.connect(droneGain);
    droneGain.connect(master);
    drone.start(now);
    drone.stop(now + 1.8);

    // Mystical shimmer chimes
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      const t = now + 0.1 + i * 0.18;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.12, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + 0.8);
    });

    // Reverb-like whoosh
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(400, now);
    filter.frequency.exponentialRampToValueAtTime(1200, now + 1);
    filter.Q.setValueAtTime(3, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0, now);
    nGain.gain.linearRampToValueAtTime(0.04, now + 0.2);
    nGain.gain.linearRampToValueAtTime(0, now + 1.5);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(master);
    noise.start(now);
    noise.stop(now + 1.5);

    setTimeout(() => ctx.close(), 3000);

    // Speak after the mystical intro
    setTimeout(() => {
      const utterance = new SpeechSynthesisUtterance("How may I help you?");
      utterance.rate = 0.85;
      utterance.pitch = 0.4;
      utterance.volume = 1;

      const voices = synth.getVoices();
      const preferred = voices.find(v => v.name.includes("Google UK English Male"))
        || voices.find(v => v.name.toLowerCase().includes("male") && v.lang.startsWith("en"))
        || voices.find(v => v.lang.startsWith("en"));
      if (preferred) utterance.voice = preferred;

      synth.speak(utterance);
    }, 400);
  } catch (e) {}
};

/* ─── Sparkle Particle Burst ─── */
const SparkleParticles = ({ active }: { active: boolean }) => {
  if (!active) return null;

  const particles = Array.from({ length: 12 }, (_, i) => {
    const angle = (i / 12) * 360;
    const distance = 40 + Math.random() * 30;
    const x = Math.cos((angle * Math.PI) / 180) * distance;
    const y = Math.sin((angle * Math.PI) / 180) * distance;
    const size = 3 + Math.random() * 5;
    const delay = Math.random() * 0.2;

    return (
      <span
        key={i}
        className="absolute rounded-full bg-primary"
        style={{
          width: size,
          height: size,
          left: "50%",
          top: "50%",
          animation: `sparkle-burst 0.7s ${delay}s ease-out forwards`,
          ["--tx" as string]: `${x}px`,
          ["--ty" as string]: `${y}px`,
          opacity: 0,
        }}
      />
    );
  });

  return <div className="absolute inset-0 pointer-events-none z-50">{particles}</div>;
};

export const ChatBot = () => <ClientOnly fallback={null}><ChatBotContent /></ClientOnly>;

const ChatBotContent = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [showSparkles, setShowSparkles] = useState(false);
  const [showGenie, setShowGenie] = useState(false);
  const [showGenieIntro, setShowGenieIntro] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const handleOpen = () => {
    setShowSparkles(true);
    setTimeout(() => setShowSparkles(false), 800);

    // Play magical entry sound
    playGenieSound();

    // Step 1: Show genie floating above button
    setShowGenieIntro(true);

    // Step 2: After genie appears, open chat window
    setTimeout(() => {
      setShowGenieIntro(false);
      setIsOpen(true);
      if (messages.length === 0) {
        setShowGenie(true);
      }
    }, 2200);
  };

  const playCloseSound = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
      const now = ctx.currentTime;

      // Descending chime
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.4);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.5);

      // Soft whoosh
      const bufSize = ctx.sampleRate;
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(2000, now);
      filter.frequency.exponentialRampToValueAtTime(200, now + 0.4);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.06, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.5);

      setTimeout(() => ctx.close(), 600);
    } catch {}
  };

  const handleClose = () => {
    setIsClosing(true);
    setShowGenie(false);
    playCloseSound();
    setTimeout(() => {
      setIsOpen(false);
      setIsClosing(false);
    }, 500);
  };

  const scrollToBottom = () => {
    const container = messagesEndRef.current?.parentElement;
    container?.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) scrollToBottom();
  }, [messages, isOpen]);

  const createTypingSound = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.03, ctx.currentTime);
      master.connect(ctx.destination);

      let interval: ReturnType<typeof setInterval> | null = null;

      const start = () => {
        interval = setInterval(() => {
          const now = ctx.currentTime;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          // Randomized soft key taps
          osc.frequency.setValueAtTime(800 + Math.random() * 400, now);
          gain.gain.setValueAtTime(0.3 + Math.random() * 0.4, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
          osc.connect(gain);
          gain.connect(master);
          osc.start(now);
          osc.stop(now + 0.04);
        }, 60 + Math.random() * 40);
      };

      const stop = () => {
        if (interval) clearInterval(interval);
        setTimeout(() => ctx.close(), 100);
      };

      return { start, stop };
    } catch {
      return { start: () => {}, stop: () => {} };
    }
  };

  const streamChat = async (userMessages: Message[]) => {
    const resp = await fetch(CHAT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ messages: userMessages.filter((message) => message.role === "user") }),
    });

    if (!resp.ok || !resp.body) {
      throw new Error("Failed to start stream");
    }

    const typingSound = createTypingSound();
    typingSound.start();

    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let textBuffer = "";
    let assistantContent = "";
    let streamDone = false;

    try {
      while (!streamDone) {
        const { done, value } = await reader.read();
        if (done) break;
        textBuffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);

          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || line.trim() === "") continue;
          if (!line.startsWith("data: ")) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") {
            streamDone = true;
            break;
          }

          try {
            const parsed = JSON.parse(jsonStr);
            if (parsed.error) throw new Error("The assistant is temporarily unavailable.");
            const content = parsed.choices?.[0]?.delta?.content as string | undefined;
            if (content) {
              assistantContent += content;
              setMessages(prev => {
                const last = prev[prev.length - 1];
                if (last?.role === "assistant") {
                  return prev.map((m, i) =>
                    i === prev.length - 1 ? { ...m, content: assistantContent } : m
                  );
                }
                return [...prev, { role: "assistant", content: assistantContent }];
              });
            }
          } catch {
            textBuffer = line + "\n" + textBuffer;
            break;
          }
        }
      }
    } finally {
      typingSound.stop();
    }
  };

  const playReceiveSound = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
      const now = ctx.currentTime;
      // Two-note descending "boop"
      [660, 520].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const t = now + i * 0.1;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.08, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.12);
      });
      setTimeout(() => ctx.close(), 300);
    } catch {}
  };

  const playSendSound = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
      setTimeout(() => ctx.close(), 200);
    } catch {}
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    playSendSound();

    setShowGenie(false);
    const userMessage: Message = { role: "user", content: input.trim() };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);

    try {
      await streamChat(updatedMessages);
      playReceiveSound();
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [
        ...prev,
        { role: "assistant", content: "Sorry, I encountered an error. Please try again." },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Floating Button + Sparkles */}
      <div className="fixed bottom-16 right-6 z-50 overflow-visible">
        <SparkleParticles active={showSparkles} />

        {/* Genie Intro - appears above button before chat opens */}
        {showGenieIntro && (
          <div className="absolute bottom-16 right-0 flex flex-col items-center pointer-events-none" style={{ animation: "genie-intro 2.2s cubic-bezier(0.22, 1, 0.36, 1) forwards" }}>
            <div className="relative">
              {/* Smoke wisps */}
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-40 h-48 pointer-events-none z-0">
                {[...Array(8)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute bottom-0 rounded-full opacity-0 animate-smoke-wisp"
                    style={{
                      width: 20 + i * 7,
                      height: 20 + i * 7,
                      left: `calc(50% - ${(20 + i * 7) / 2}px + ${(i % 2 === 0 ? -1 : 1) * (8 + i * 4)}px)`,
                      background: `radial-gradient(circle, hsl(var(--primary) / ${0.35 - i * 0.03}) 0%, transparent 70%)`,
                      animationDelay: `${i * 0.1}s`,
                      filter: `blur(${5 + i * 2}px)`,
                    }}
                  />
                ))}
              </div>
              {/* Glow */}
              <div className="absolute inset-0 bg-primary/30 rounded-full blur-[50px] animate-pulse-glow" />
              <img
                src={genieImg}
                alt="Genie"
                className="w-36 h-36 object-contain relative z-10 drop-shadow-[0_0_25px_hsl(var(--primary)/0.5)]"
              />
              <Sparkles className="absolute -top-2 -right-2 w-5 h-5 text-primary animate-pulse-glow" />
              <Sparkles className="absolute top-8 -left-4 w-4 h-4 text-accent animate-pulse-glow" style={{ animationDelay: "0.3s" }} />
              <Sparkles className="absolute -bottom-2 right-4 w-4 h-4 text-primary animate-pulse-glow" style={{ animationDelay: "0.7s" }} />
            </div>
          </div>
        )}

        <button
          onClick={handleOpen}
          className={`relative w-14 h-14 rounded-full bg-linear-to-br from-primary to-accent shadow-lg shadow-primary/30 flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-xl hover:shadow-primary/40 ${isOpen || showGenieIntro ? "scale-0 opacity-0" : "scale-100 opacity-100"}`}
          aria-label="Open chat"
        >
          <MessageCircle className="w-6 h-6 text-primary-foreground" />
        </button>
      </div>

      {/* Chat Window */}
      <div
        className={`fixed bottom-16 right-6 z-50 w-[380px] max-w-[calc(100vw-48px)] h-[500px] max-h-[calc(100vh-100px)] bg-card border border-border rounded-2xl shadow-2xl shadow-black/20 flex flex-col overflow-hidden ${isOpen ? "animate-genie-open" : isClosing ? "animate-genie-close" : "scale-0 opacity-0 pointer-events-none"}`}
        style={{ transformOrigin: "bottom right" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border bg-secondary/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-linear-to-br from-primary to-accent flex items-center justify-center">
              <Bot className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <div className="font-display font-semibold text-foreground">ByteKenji Assistant</div>
              <div className="text-xs text-muted-foreground">Online • Ready to help</div>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="w-8 h-8 rounded-lg hover:bg-secondary flex items-center justify-center transition-colors"
            aria-label="Close chat"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Genie Welcome */}
          {messages.length === 0 && showGenie && (
            <div className="flex flex-col items-center py-4 animate-fade-in">
              <div className="relative">
                {/* Smoke trail wisps */}
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-32 h-40 pointer-events-none z-0">
                  {[...Array(6)].map((_, i) => (
                    <div
                      key={i}
                      className="absolute bottom-0 rounded-full opacity-0 animate-smoke-wisp"
                      style={{
                        width: 18 + i * 6,
                        height: 18 + i * 6,
                        left: `calc(50% - ${(18 + i * 6) / 2}px + ${(i % 2 === 0 ? -1 : 1) * (5 + i * 3)}px)`,
                        background: `radial-gradient(circle, hsl(var(--primary) / ${0.25 - i * 0.03}) 0%, transparent 70%)`,
                        animationDelay: `${i * 0.15}s`,
                        filter: `blur(${6 + i * 2}px)`,
                      }}
                    />
                  ))}
                </div>

                {/* Glow behind genie */}
                <div className="absolute inset-0 bg-primary/20 rounded-full blur-[40px] animate-pulse-glow" />
                <img
                  src={genieImg}
                  alt="Genie Assistant"
                  className="w-28 h-28 object-contain relative z-10 animate-genie-float drop-shadow-[0_0_15px_hsl(var(--primary)/0.4)]"
                />
                {/* Sparkle accents around genie */}
                <Sparkles className="absolute -top-1 -right-1 w-4 h-4 text-primary animate-pulse-glow" />
                <Sparkles className="absolute top-6 -left-3 w-3 h-3 text-accent animate-pulse-glow" style={{ animationDelay: "0.5s" }} />
                <Sparkles className="absolute -bottom-1 right-2 w-3.5 h-3.5 text-primary animate-pulse-glow" style={{ animationDelay: "1s" }} />
              </div>

              {/* Speech bubble */}
              <div className="relative mt-4 px-5 py-3 bg-secondary/80 border border-border/50 rounded-2xl rounded-tl-md max-w-[260px]">
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-secondary/80 border-l border-t border-border/50 rotate-45" />
                <p className="text-foreground text-sm font-medium text-center relative z-10">
                  ✨ How may I help you today?
                </p>
              </div>
            </div>
          )}

          {/* Fallback empty state without genie */}
          {messages.length === 0 && !showGenie && (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-2xl bg-linear-to-br from-primary/20 to-accent/20 flex items-center justify-center mx-auto mb-4">
                <Bot className="w-8 h-8 text-primary" />
              </div>
              <p className="text-muted-foreground text-sm">
                Hi! I'm ByteKenji's assistant. How can I help you today?
              </p>
            </div>
          )}

          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  msg.role === "user"
                    ? "bg-primary"
                    : "bg-linear-to-br from-primary to-accent"
                }`}
              >
                {msg.role === "user" ? (
                  <User className="w-4 h-4 text-primary-foreground" />
                ) : (
                  <Bot className="w-4 h-4 text-primary-foreground" />
                )}
              </div>
              <div
                className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-primary text-primary-foreground rounded-tr-md"
                    : "bg-secondary text-foreground rounded-tl-md"
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}
          {isLoading && messages[messages.length - 1]?.role === "user" && (
            <div className="flex gap-3 animate-fade-in">
              <div className="w-8 h-8 rounded-lg bg-linear-to-br from-primary to-accent flex items-center justify-center shrink-0 animate-pulse-glow">
                <Bot className="w-4 h-4 text-primary-foreground" />
              </div>
              <div className="bg-secondary px-4 py-3 rounded-2xl rounded-tl-md">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-primary rounded-full animate-typing-dot" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 bg-primary rounded-full animate-typing-dot" style={{ animationDelay: "200ms" }} />
                  <span className="w-2 h-2 bg-primary rounded-full animate-typing-dot" style={{ animationDelay: "400ms" }} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-border bg-secondary/30">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Type a message..."
              className="flex-1 bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
            />
            <Button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              size="icon"
              className="w-10 h-10 rounded-xl"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};
