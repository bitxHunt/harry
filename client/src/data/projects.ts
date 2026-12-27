import csdrillsThumbnail from "@/assets/art/projects/thumb-csdrills.jpg";
import festivalThumbnail from "@/assets/art/projects/thumb-festival.jpg";
import pickmeThumbnail from "@/assets/art/projects/thumb-pickme.jpg";

export type Project = {
  title: string;
  /** for the film strip, if the title is too long for it */
  shortTitle?: string;
  subtitle: string;
  description: string;
  tags: string[];
  /** where it can be used */
  live?: string;
  github?: string;
  thumbnail: string;
  /** the moving picture above the words */
  scene: "race" | "shelf" | "map";
};

// In the order they are on the film, same facts as the CV.
export const projects: Project[] = [
  {
    title: "CSDrills",
    subtitle: "Quiz racing game for NUS modules, 2026",
    description:
      "Offline-first game with 60+ stations across Java, computer organisation and maths. Every answer is checked by a program, over 35,000 generated variants.",
    tags: ["TypeScript", "Vite", "PWA"],
    live: "https://csdrills.onrender.com",
    thumbnail: csdrillsThumbnail,
    scene: "race",
  },
  {
    title: "PickMe",
    subtitle: "LifeHack 2026, 1st Runner-up",
    description:
      "Simulates how AI shopping agents rank products, and shows which losses one sentence of copy can fix. Built the first prototype, then ported it to Next.js and deployed it.",
    tags: ["Next.js", "React", "Vercel"],
    github: "https://github.com/bitxHunt/Lifehack-26",
    thumbnail: pickmeThumbnail,
    scene: "shelf",
  },
  {
    title: "International Learning Festival",
    shortTitle: "Learning Festival",
    subtitle: "Lead Full Stack Developer, Singapore Polytechnic, 2024",
    description:
      "Led 3 students to rebuild the event app for the festival, adding Google Maps, token security and logging. Load tested with Artillery.",
    tags: ["React", "Express", "Firebase", "Google Maps"],
    github: "https://github.com/bitxHunt/INC_International-Learning-Festival",
    thumbnail: festivalThumbnail,
    scene: "map",
  },
];
