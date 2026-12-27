import nusLogo from "@/assets/art/education/logo-nus.png";
import spLogo from "@/assets/art/education/logo-sp.png";

export type Experience = {
  role: string;
  org: string;
  period: string;
  bullets: string[];
  tags: string[];
  /** the moving picture beside it */
  scene: "classroom" | "board" | "port";
};

// Newest first, same facts as the CV.
export const experiences: Experience[] = [
  {
    role: "Coding Instructor",
    org: "Strive Math, NovaLearn and private tutoring",
    period: "Sep 2025 to now, part-time",
    bullets: [
      "Teach Python at Strive Math through art and animation projects.",
      "Teach micro:bit at NovaLearn, and tutor students privately in programming, including Scratch.",
    ],
    tags: ["Python", "Scratch", "micro:bit"],
    scene: "classroom",
  },
  {
    role: "Project Manager",
    org: "Orfeostory Pte. Ltd.",
    period: "Dec 2025 to Jun 2026, internship",
    bullets: [
      "Managed 5+ web and mobile projects from proposal to launch, for clients including National Institute of Education, Kopi Brewery and Aquinas Law.",
      "Led cross-functional teams across design, development, QA and SEO.",
    ],
    tags: ["Delivery", "client communication", "Scrum"],
    scene: "board",
  },
  {
    role: "Lead DevOps",
    org: "IMCS Toolkit, Singapore Polytechnic",
    period: "Oct 2024 to Aug 2025",
    bullets: [
      "Developed an AI-powered business excellence toolkit for 500 users.",
      "Automated testing, containerised deployments and AWS provisioning with Terraform and GitHub Actions.",
      "Integrated AI autofill using AWS OpenSearch and Bedrock.",
    ],
    tags: ["Terraform", "GitHub Actions", "AWS", "Docker"],
    scene: "port",
  },
];

export type Education = {
  school: string;
  detail: string;
  period: string;
  logo: { src: string; alt: string; width: number; height: number };
};

export const education: Education[] = [
  {
    school: "National University of Singapore",
    detail: "Bachelor of Computing, Computer Science",
    period: "Aug 2026 to Aug 2030",
    logo: { src: nusLogo, alt: "NUS logo", width: 640, height: 294 },
  },
  {
    school: "Singapore Polytechnic",
    detail: "Diploma in Information Technology with Merit",
    period: "Graduated Apr 2026",
    logo: { src: spLogo, alt: "Singapore Polytechnic logo", width: 640, height: 141 },
  },
];
