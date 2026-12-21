import linecraftImageAsset from "@/assets/linecraft-studios.png.asset.json";
const linecraftImage = linecraftImageAsset.url;

export interface Project {
  id: string;
  title: string;
  category: string;
  description: string;
  image: string;
  tags: string[];
  featured?: boolean;
  client?: string;
  year?: string;
  liveUrl?: string;
  details?: string;
}

export const projects: Project[] = [
  {
    id: "linecraft-studios",
    title: "Linecraft Studios",
    category: "Web Design & Development",
    description: "AI-powered handwriting synthesis and precision CNC pen plotting platform — premium cards written with real pens on luxurious paper, at scale.",
    image: linecraftImage,
    tags: ["React", "AI/ML", "CNC Integration"],
    featured: true,
    client: "Linecraft Studios",
    year: "2025",
    liveUrl: "https://linecraftstudios.com",
    details: "We built a sleek, modern website for Linecraft Studios that showcases their unique blend of AI-powered handwriting synthesis and precision CNC pen plotting. The platform highlights their ability to produce premium handwritten cards at scale using real pens on luxurious paper, merging craftsmanship with cutting-edge technology.",
  },
];

export const getProjectById = (id: string): Project | undefined => {
  return projects.find(project => project.id === id);
};

export const getFeaturedProjects = (): Project[] => {
  return projects.filter(project => project.featured);
};
