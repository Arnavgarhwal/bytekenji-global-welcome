import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { Services } from "@/components/Services";
import { Work } from "@/components/Work";
import { About } from "@/components/About";
import { FAQ } from "@/components/FAQ";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { ChatBot } from "@/components/ChatBot";

const Index = () => {
  return (
    <div className="min-h-screen relative">
      <Navbar />
      
      <Hero />
      
      <Services />
      
      <Work />
      
      <About />
      
      <FAQ />
      
      <Contact />
      
      <Footer />
      <ChatBot />
    </div>
  );
};



export const Route = createFileRoute("/")({ component: Index, head: () => ({ meta: [{ title: "ByteKenji | Web Design Agency" }, { name: "description", content: "ByteKenji builds precision-crafted websites, interfaces, and digital experiences." }, { property: "og:title", content: "ByteKenji | Web Design Agency" }, { property: "og:description", content: "ByteKenji builds precision-crafted websites, interfaces, and digital experiences." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }) });
