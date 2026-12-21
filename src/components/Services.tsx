import { Globe, Palette, Code, Layers, Zap, Shield, Hospital, UsersRound, Banknote, Stethoscope, Smile, Headset } from "lucide-react";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/ScrollReveal";
import { FloatingParticles } from "@/components/ParallaxBackground";

const services = [
  {
    icon: Hospital,
    title: "Hospital Management System",
    description: "Coordinate patient administration, appointments, billing, and hospital workflows in one system.",
  },
  {
    icon: UsersRound,
    title: "HR Management System",
    description: "Simplify employee records, leave, attendance, and everyday human-resources operations.",
  },
  {
    icon: Banknote,
    title: "Loan Management System",
    description: "Manage loan applications, repayments, and account workflows with a clear digital process.",
  },
  {
    icon: Stethoscope,
    title: "Clinic Management System",
    description: "Organize clinic appointments, patient records, and administrative tasks in one place.",
  },
  {
    icon: Smile,
    title: "Dental Management System",
    description: "Keep dental appointments, patient information, and clinic operations organized.",
  },
  {
    icon: Headset,
    title: "Receptionist Management System",
    description: "Streamline front-desk check-ins, visitor records, and reception workflows.",
  },
  {
    icon: Globe,
    title: "Web Design",
    description: "Beautiful, responsive websites that captivate your audience and drive conversions.",
  },
  {
    icon: Palette,
    title: "UI/UX Design",
    description: "Intuitive interfaces and seamless user experiences that keep users engaged.",
  },
  {
    icon: Code,
    title: "Web Development",
    description: "Clean, scalable code that brings your designs to life with peak performance.",
  },
  {
    icon: Layers,
    title: "Brand Identity",
    description: "Cohesive visual identities that communicate your brand's unique story.",
  },
  {
    icon: Zap,
    title: "Performance",
    description: "Lightning-fast load times and optimized experiences across all devices.",
  },
  {
    icon: Shield,
    title: "Maintenance",
    description: "Ongoing support and updates to keep your digital presence running smoothly.",
  },
];

export const Services = () => {
  return (
    <section id="services" className="py-32 relative overflow-hidden">
      <FloatingParticles count={8} />

      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

      <div className="container mx-auto px-6 relative z-10">
        <ScrollReveal animation="slideUp" className="max-w-3xl mx-auto text-center mb-20">
          <span className="text-primary font-semibold text-sm uppercase tracking-wider">Automated Business Systems</span>
          <h2 className="font-display text-4xl md:text-5xl font-bold mt-4 mb-6">
            Systems That
            <span className="gradient-text"> Simplify Work</span>
          </h2>
          <p className="text-muted-foreground text-lg">
            Purpose-built management systems for healthcare, finance, people operations, and the front desk.
          </p>
        </ScrollReveal>

        <StaggerContainer className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" staggerDelay={0.1}>
          {services.slice(0, 6).map((service) => (
            <StaggerItem key={service.title}>
              <div className="group p-8 rounded-2xl bg-card/80 backdrop-blur-sm border border-border hover:border-primary/50 card-hover cursor-pointer h-full">
                <div className="w-14 h-14 rounded-xl bg-secondary flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors duration-300">
                  <service.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="font-display text-xl font-semibold mb-3 group-hover:text-primary transition-colors">
                  {service.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {service.description}
                </p>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>

        <div className="mt-20">
          <ScrollReveal animation="slideUp" className="max-w-3xl mx-auto text-center mb-10">
            <span className="text-primary font-semibold text-sm uppercase tracking-wider">Additional Services</span>
            <h3 className="font-display text-3xl md:text-4xl font-bold mt-4">Creative & Digital Services</h3>
          </ScrollReveal>
          <StaggerContainer className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" staggerDelay={0.1}>
            {services.slice(6).map((service) => (
              <StaggerItem key={service.title}>
                <div className="group p-8 rounded-2xl bg-card/80 border border-border hover:border-primary/50 card-hover h-full">
                  <div className="w-14 h-14 rounded-xl bg-secondary flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors duration-300">
                    <service.icon className="w-7 h-7 text-primary" />
                  </div>
                  <h3 className="font-display text-xl font-semibold mb-3 group-hover:text-primary transition-colors">{service.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{service.description}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </div>
    </section>
  );
};
