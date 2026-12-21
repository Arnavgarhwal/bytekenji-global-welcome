import { invokeAppFunction } from "@/lib/app-endpoints";
import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar as CalendarIcon,
  X,
  User,
  Mail,
  Phone,
  Globe,
  Sparkles,
  Video,
  MessageSquare,
  Rocket,
  Clock,
  ChevronRight,
} from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import confetti from "canvas-confetti";

/* ─── Data ─── */
const timezones = [
  { id: "Asia/Kolkata", label: "IST (India)", offset: "+05:30" },
  { id: "America/New_York", label: "EST (New York)", offset: "-05:00" },
  { id: "America/Los_Angeles", label: "PST (Los Angeles)", offset: "-08:00" },
  { id: "Europe/London", label: "GMT (London)", offset: "+00:00" },
  { id: "Europe/Paris", label: "CET (Paris)", offset: "+01:00" },
  { id: "Asia/Dubai", label: "GST (Dubai)", offset: "+04:00" },
  { id: "Asia/Singapore", label: "SGT (Singapore)", offset: "+08:00" },
  { id: "Australia/Sydney", label: "AEST (Sydney)", offset: "+11:00" },
];

const consultationTypes = [
  { id: "general", label: "General Consultation", duration: "30 min", icon: MessageSquare, color: "from-cyan-500 to-blue-500" },
  { id: "project", label: "Project Discussion", duration: "45 min", icon: Rocket, color: "from-purple-500 to-pink-500" },
  { id: "strategy", label: "Strategy Session", duration: "60 min", icon: Sparkles, color: "from-orange-500 to-red-500" },
];

/* ─── Circular Clock Picker ─── */
const CircularClockPicker = ({
  hour,
  minute,
  period,
  onHourChange,
  onMinuteChange,
  onPeriodChange,
  onDone,
}: {
  hour: string;
  minute: string;
  period: string;
  onHourChange: (h: string) => void;
  onMinuteChange: (m: string) => void;
  onPeriodChange: (p: string) => void;
  onDone: () => void;
}) => {
  const [mode, setMode] = useState<"hour" | "minute">("hour");
  const hours = Array.from({ length: 12 }, (_, i) => i + 1);
  const minutes = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
  const items = mode === "hour" ? hours : minutes;
  const selectedValue = mode === "hour" ? parseInt(hour) : parseInt(minute);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col items-center gap-4"
    >
      {/* Digital display */}
      <div className="flex items-center gap-1 text-3xl font-bold font-display">
        <button
          onClick={() => setMode("hour")}
          className={cn(
            "px-2 py-1 rounded-lg transition-colors",
            mode === "hour" ? "text-primary" : "text-muted-foreground hover:text-foreground"
          )}
        >
          {hour}
        </button>
        <span className="text-muted-foreground">:</span>
        <button
          onClick={() => setMode("minute")}
          className={cn(
            "px-2 py-1 rounded-lg transition-colors",
            mode === "minute" ? "text-primary" : "text-muted-foreground hover:text-foreground"
          )}
        >
          {minute}
        </button>
        <div className="flex flex-col ml-2 gap-0.5">
          {["AM", "PM"].map((p) => (
            <button
              key={p}
              onClick={() => onPeriodChange(p)}
              className={cn(
                "text-[10px] font-semibold px-1.5 py-0.5 rounded transition-colors",
                period === p ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Clock face */}
      <div className="relative w-52 h-52">
        {/* Outer ring */}
        <div className="absolute inset-0 rounded-full border-2 border-border/30 bg-background/50 backdrop-blur-sm" />
        {/* Center dot */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-primary z-10" />

        {/* Hand */}
        {(() => {
          const idx = items.indexOf(selectedValue);
          if (idx === -1) return null;
          // Each number is spaced evenly. 12 o'clock = 0°, so offset by -90 from unit circle then convert
          const angleDeg = (idx / items.length) * 360;
          return (
            <motion.div
              className="absolute top-1/2 left-1/2 origin-left h-0.5 bg-primary z-[5]"
              style={{ width: "36%" }}
              animate={{ rotate: angleDeg - 90 }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
              initial={false}
            />
          );
        })()}

        {/* Numbers */}
        {items.map((val, i) => {
          const angle = (i / items.length) * 360 - 90;
          const rad = (angle * Math.PI) / 180;
          const radius = 42;
          const x = 50 + radius * Math.cos(rad);
          const y = 50 + radius * Math.sin(rad);
          const isSelected = val === selectedValue;
          const display = mode === "minute" ? val.toString().padStart(2, "0") : val.toString();

          return (
            <motion.button
              key={val}
              className={cn(
                "absolute w-8 h-8 -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center text-xs font-medium transition-all z-10",
                isSelected
                  ? "bg-primary text-primary-foreground shadow-[0_0_12px_hsl(var(--primary)/0.5)]"
                  : "text-foreground/70 hover:bg-muted/50"
              )}
              style={{ left: `${x}%`, top: `${y}%` }}
              onClick={() => {
                if (mode === "hour") {
                  onHourChange(val.toString().padStart(2, "0"));
                  setMode("minute");
                } else {
                  onMinuteChange(val.toString().padStart(2, "0"));
                }
              }}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.9 }}
            >
              {display}
            </motion.button>
          );
        })}
      </div>

      <Button
        onClick={onDone}
        size="sm"
        className="bg-gradient-to-r from-primary to-accent hover:opacity-90 text-sm px-6"
      >
        Confirm Time
      </Button>
    </motion.div>
  );
};

/* ─── Glass Overlay (shared for calendar & clock popups) ─── */
const GlassOverlay = ({
  show,
  onClose,
  children,
  title,
}: {
  show: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title: string;
}) => (
  <AnimatePresence>
    {show && (
      <motion.div
        className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-background/70 backdrop-blur-xl rounded-3xl"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        <motion.div
          className="w-full max-w-xs px-4"
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-semibold text-foreground">{title}</h4>
            <motion.button
              onClick={onClose}
              className="p-1.5 hover:bg-muted/50 rounded-full"
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
            >
              <X className="w-4 h-4" />
            </motion.button>
          </div>
          {children}
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

/* ─── Main Component ─── */
export const AppointmentBooking = () => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handler = () => setIsOpen(true);
    window.addEventListener("open-booking", handler);
    return () => window.removeEventListener("open-booking", handler);
  }, []);
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [showClock, setShowClock] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    consultationType: "general",
    date: "",
    hour: "10",
    minute: "00",
    period: "AM",
    timezone: "Asia/Kolkata",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error on change
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validateStep2 = () => {
    const errs: Record<string, string> = {};
    if (!formData.date) errs.date = "Please select a date";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep3 = () => {
    const errs: Record<string, string> = {};
    if (!formData.name.trim()) errs.name = "Name is required";
    else if (formData.name.trim().length < 2) errs.name = "Name must be at least 2 characters";
    else if (formData.name.trim().length > 100) errs.name = "Name must be under 100 characters";

    if (!formData.email.trim()) errs.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) errs.email = "Please enter a valid email address";

    if (formData.phone.trim() && !/^[+]?[\d\s()-]{7,20}$/.test(formData.phone.trim())) {
      errs.phone = "Please enter a valid phone number";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const getFormattedTime = () => `${formData.hour}:${formData.minute} ${formData.period}`;
  const getTimezoneLabel = () => timezones.find((tz) => tz.id === formData.timezone)?.label || formData.timezone;

  const triggerConfetti = () => {
    const count = 200;
    const defaults = { origin: { y: 0.7 }, zIndex: 9999 };
    const fire = (r: number, opts: confetti.Options) =>
      confetti({ ...defaults, ...opts, particleCount: Math.floor(count * r) });
    fire(0.25, { spread: 26, startVelocity: 55, scalar: 0.8, colors: ["#00D4FF", "#00FF88"] });
    fire(0.2, { spread: 60, scalar: 1.2, colors: ["#FF00FF", "#00D4FF"] });
    fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8, colors: ["#FFD700", "#FF6B6B"] });
    fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2, colors: ["#00FF88", "#00D4FF"] });
    fire(0.1, { spread: 120, startVelocity: 45, scalar: 1.1, colors: ["#FF00FF", "#FFD700"] });
  };

  const handleSubmit = async () => {
    if (!validateStep3()) return;
    setIsSubmitting(true);
    const ct = consultationTypes.find((c) => c.id === formData.consultationType);
    const consultationLabel = ct?.label || formData.consultationType;

    try {
      const { error } = await invokeAppFunction("discord-notify", {
        body: {
          type: "booking",
          data: {
            name: formData.name.trim(),
            email: formData.email.trim(),
            phone: formData.phone.trim() || "Not provided",
            consultationType: consultationLabel,
            date: formData.date,
            time: `${getFormattedTime()} (${getTimezoneLabel()})`,
          },
        },
      });
      if (error) console.error("Discord notification error:", error);
      triggerConfetti();
      toast({ title: "🎉 Call Booked!", description: "We'll get back to you shortly to confirm." });
    } catch (error) {
      console.error("Error booking call:", error);
      triggerConfetti();
      toast({ title: "🎉 Booking Submitted", description: "We'll get back to you soon!" });
    } finally {
      setIsSubmitting(false);
      setIsOpen(false);
      setStep(1);
      setFormData({
        name: "",
        email: "",
        phone: "",
        consultationType: "general",
        date: "",
        hour: "10",
        minute: "00",
        period: "AM",
        timezone: "Asia/Kolkata",
      });
    }
  };

  /* ─── Step 1: Choose Session ─── */
  const renderStep1 = () => (
    <motion.div
      className="space-y-4"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      key="step-1"
    >
      <h3 className="text-lg font-semibold text-foreground text-center">Choose Your Session</h3>
      <div className="space-y-3">
        {consultationTypes.map((type, index) => {
          const Icon = type.icon;
          const selected = formData.consultationType === type.id;
          return (
            <motion.button
              key={type.id}
              onClick={() => {
                handleSelectChange("consultationType", type.id);
                setStep(2);
              }}
              className={cn(
                "w-full p-4 rounded-2xl border transition-all duration-300 text-left group relative overflow-hidden",
                selected
                  ? "border-primary bg-primary/10 shadow-[0_0_25px_hsl(var(--primary)/0.25)]"
                  : "border-border/30 hover:border-primary/50 bg-background/50 backdrop-blur-sm"
              )}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className={`absolute inset-0 bg-gradient-to-r ${type.color} opacity-0 group-hover:opacity-[0.07] transition-opacity duration-500`} />
              <div className="flex items-center gap-4 relative z-10">
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${type.color} flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <span className="font-semibold text-foreground block text-sm">{type.label}</span>
                  <span className="text-xs text-muted-foreground">{type.duration}</span>
                </div>
                <div className="w-6 h-6 rounded-full border-2 border-primary/30 flex items-center justify-center">
                  <motion.div
                    className="w-2.5 h-2.5 rounded-full bg-primary"
                    animate={{ scale: selected ? 1 : 0 }}
                  />
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );

  /* ─── Step 2: Pick Your Slot ─── */
  const renderStep2 = () => (
    <motion.div
      className="space-y-4"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      key="step-2"
    >
      <h3 className="text-lg font-semibold text-foreground text-center">Pick Your Slot</h3>

      {/* Preferred Date */}
      <motion.button
        type="button"
        onClick={() => setShowCalendar(true)}
        className="w-full p-4 rounded-2xl border border-border/30 bg-background/50 backdrop-blur-sm hover:border-primary/50 transition-all text-left group"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ scale: 1.01, y: -1 }}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 border border-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform">
            <CalendarIcon className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1">
            <span className="text-xs text-muted-foreground block">Preferred Date</span>
            <span className={cn("font-medium text-sm", formData.date ? "text-foreground" : "text-muted-foreground")}>
              {formData.date ? format(new Date(formData.date + "T00:00:00"), "EEEE, MMMM d, yyyy") : "Select a date"}
            </span>
          </div>
          <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
        </div>
      </motion.button>
      {errors["date"] && (
        <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="text-destructive text-xs mt-1 ml-1">
          {errors["date"]}
        </motion.p>
      )}

      {/* Preferred Time */}
      <motion.button
        type="button"
        onClick={() => setShowClock(true)}
        className="w-full p-4 rounded-2xl border border-border/30 bg-background/50 backdrop-blur-sm hover:border-primary/50 transition-all text-left group"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        whileHover={{ scale: 1.01, y: -1 }}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Clock className="w-5 h-5 text-purple-400" />
          </div>
          <div className="flex-1">
            <span className="text-xs text-muted-foreground block">Preferred Time</span>
            <span className="font-medium text-sm text-foreground">{getFormattedTime()}</span>
          </div>
          <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
        </div>
      </motion.button>

      {/* Timezone */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Label className="text-xs text-muted-foreground mb-2 block">Timezone</Label>
        <div className="grid grid-cols-2 gap-2 max-h-[140px] overflow-y-auto pr-1 custom-scrollbar">
          {timezones.map((tz) => (
            <motion.button
              key={tz.id}
              type="button"
              onClick={() => handleSelectChange("timezone", tz.id)}
              className={cn(
                "px-3 py-2 rounded-xl border text-xs text-left transition-all",
                formData.timezone === tz.id
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border/30 bg-background/50 text-muted-foreground hover:border-primary/40"
              )}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <span className="font-medium block">{tz.label.split(" ")[0]}</span>
              <span className="opacity-70">{tz.offset}</span>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Nav buttons */}
      <div className="flex gap-3 mt-4 relative z-50">
        <Button variant="outline" onClick={() => setStep(1)} className="flex-1 bg-background/50 backdrop-blur-sm">
          Back
        </Button>
        <Button
          onClick={() => { if (validateStep2()) setStep(3); }}
          className="flex-1 bg-gradient-to-r from-primary to-accent hover:opacity-90"
          type="button"
        >
          Next
        </Button>
      </div>
    </motion.div>
  );

  /* ─── Step 3: Details ─── */
  const renderStep3 = () => (
    <motion.div
      className="space-y-4"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      key="step-3"
    >
      <h3 className="text-lg font-semibold text-foreground text-center">Your Details</h3>

      {/* Summary pill */}
      <motion.div
        className="flex flex-wrap gap-2 justify-center"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {formData.date && (
          <span className="px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs">
            {format(new Date(formData.date + "T00:00:00"), "MMM d")}
          </span>
        )}
        <span className="px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent-foreground text-xs">
          {getFormattedTime()}
        </span>
        <span className="px-3 py-1 rounded-full bg-muted/50 border border-border/30 text-muted-foreground text-xs">
          {timezones.find((t) => t.id === formData.timezone)?.label.split(" ")[0]}
        </span>
      </motion.div>

      <div className="space-y-3">
        {[
          { id: "name", label: "Full Name", placeholder: "John Doe", icon: User, type: "text", delay: 0.1 },
          { id: "email", label: "Email", placeholder: "john@example.com", icon: Mail, type: "email", delay: 0.15 },
          { id: "phone", label: "Phone (Optional)", placeholder: "+1 (555) 000-0000", icon: Phone, type: "tel", delay: 0.2 },
        ].map((field) => (
          <motion.div
            key={field.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: field.delay }}
          >
            <Label htmlFor={field.id} className="text-xs text-muted-foreground">
              {field.label}
            </Label>
            <div className="relative mt-1">
              <field.icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/60" />
              <Input
                id={field.id}
                name={field.id}
                type={field.type}
                placeholder={field.placeholder}
                value={formData[field.id as keyof typeof formData]}
                onChange={handleInputChange}
                className={cn(
                  "pl-10 bg-background/50 backdrop-blur-sm h-10",
                  errors[field.id] ? "border-destructive" : "border-border/50"
                )}
              />
            </div>
            {errors[field.id] && (
              <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="text-destructive text-xs mt-1">
                {errors[field.id]}
              </motion.p>
            )}
          </motion.div>
        ))}
      </div>

      <div className="flex gap-3 mt-4 relative z-50">
        <Button variant="outline" onClick={() => setStep(2)} className="flex-1 bg-background/50 backdrop-blur-sm" type="button">
          Back
        </Button>
        <Button
          onClick={handleSubmit}
          className="flex-1 bg-gradient-to-r from-primary to-accent hover:opacity-90 shadow-[0_0_25px_hsl(var(--primary)/0.3)]"
          disabled={!formData.name || !formData.email || isSubmitting}
          type="button"
        >
          {isSubmitting ? (
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
              <Sparkles className="w-5 h-5" />
            </motion.div>
          ) : (
            <>
              <Video className="w-4 h-4 mr-2" />
              Book Call
            </>
          )}
        </Button>
      </div>
    </motion.div>
  );

  return (
    <>
      {/* Floating Book Button */}
      <motion.button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-32 right-6 z-[45] flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-primary to-accent text-primary-foreground font-medium rounded-full shadow-lg shadow-primary/30"
        whileHover={{ scale: 1.05, boxShadow: "0 20px 40px rgba(var(--primary), 0.4)" }}
        whileTap={{ scale: 0.95 }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <CalendarIcon className="w-5 h-5" />
        Book a Call
      </motion.button>

      {/* Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/60 backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => { setIsOpen(false); setStep(1); setShowCalendar(false); setShowClock(false); }}
          >
            <motion.div
              className="relative w-full max-w-md bg-card/80 backdrop-blur-2xl border border-border/30 rounded-3xl shadow-2xl shadow-primary/10 overflow-hidden"
              initial={{ scale: 0.85, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.85, opacity: 0, y: 30 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Animated gradient border */}
              <motion.div
                className="absolute inset-0 rounded-3xl pointer-events-none"
                style={{
                  background: "linear-gradient(90deg, hsl(var(--primary)), hsl(var(--accent)), hsl(var(--primary)))",
                  backgroundSize: "200% 100%",
                  padding: "1px",
                  mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                  maskComposite: "exclude",
                  WebkitMaskComposite: "xor",
                }}
                animate={{ backgroundPosition: ["0% 0%", "200% 0%"] }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              />

              {/* Header */}
              <div className="flex items-center justify-between p-5 border-b border-border/30">
                <div className="flex items-center gap-3">
                  <motion.div
                    className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center"
                    animate={{ rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 4, repeat: Infinity }}
                  >
                    <Video className="w-4 h-4 text-primary-foreground" />
                  </motion.div>
                  <h2 className="text-lg font-bold text-foreground">Book a Call</h2>
                </div>
                <motion.button
                  onClick={() => { setIsOpen(false); setStep(1); setShowCalendar(false); setShowClock(false); }}
                  className="p-2 hover:bg-muted/50 rounded-full transition-colors"
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <X className="w-5 h-5" />
                </motion.button>
              </div>

              {/* Step Indicator */}
              <div className="px-5 pt-4">
                <div className="flex items-center gap-2">
                  {[1, 2, 3].map((s) => (
                    <motion.div
                      key={s}
                      className={cn(
                        "flex-1 h-1.5 rounded-full relative overflow-hidden transition-colors",
                        s <= step ? "bg-primary" : "bg-muted/50"
                      )}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ delay: s * 0.1 }}
                    >
                      {s <= step && (
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                          animate={{ x: ["-100%", "200%"] }}
                          transition={{ duration: 2, repeat: Infinity, delay: s * 0.2 }}
                        />
                      )}
                    </motion.div>
                  ))}
                </div>
                <div className="flex justify-between mt-1.5 text-[10px] text-muted-foreground">
                  <span className={step >= 1 ? "text-primary font-medium" : ""}>Type</span>
                  <span className={step >= 2 ? "text-primary font-medium" : ""}>Schedule</span>
                  <span className={step >= 3 ? "text-primary font-medium" : ""}>Details</span>
                </div>
              </div>

              {/* Content */}
              <div className="p-5 min-h-[340px]">
                <AnimatePresence mode="wait">
                  {step === 1 && renderStep1()}
                  {step === 2 && renderStep2()}
                  {step === 3 && renderStep3()}
                </AnimatePresence>
              </div>

              {/* Calendar Glass Overlay */}
              <GlassOverlay show={showCalendar} onClose={() => setShowCalendar(false)} title="Select Date">
                <Calendar
                  mode="single"
                  selected={formData.date ? new Date(formData.date + "T00:00:00") : undefined}
                  onSelect={(date) => {
                    if (date) {
                      const yyyy = date.getFullYear();
                      const mm = String(date.getMonth() + 1).padStart(2, "0");
                      const dd = String(date.getDate()).padStart(2, "0");
                      handleSelectChange("date", `${yyyy}-${mm}-${dd}`);
                      setShowCalendar(false);
                    }
                  }}
                  disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                  className="p-3 pointer-events-auto rounded-2xl border border-primary/20 bg-background/60 backdrop-blur-sm"
                />
              </GlassOverlay>

              {/* Clock Glass Overlay */}
              <GlassOverlay show={showClock} onClose={() => setShowClock(false)} title="Select Time">
                <CircularClockPicker
                  hour={formData.hour}
                  minute={formData.minute}
                  period={formData.period}
                  onHourChange={(h) => handleSelectChange("hour", h)}
                  onMinuteChange={(m) => handleSelectChange("minute", m)}
                  onPeriodChange={(p) => handleSelectChange("period", p)}
                  onDone={() => setShowClock(false)}
                />
              </GlassOverlay>

              {/* Decorative blurs */}
              <motion.div
                className="absolute -bottom-32 -right-32 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none"
                animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
                transition={{ duration: 5, repeat: Infinity }}
              />
              <motion.div
                className="absolute -top-32 -left-32 w-64 h-64 bg-accent/5 rounded-full blur-3xl pointer-events-none"
                animate={{ scale: [1.2, 1, 1.2], opacity: [0.5, 0.3, 0.5] }}
                transition={{ duration: 5, repeat: Infinity }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
