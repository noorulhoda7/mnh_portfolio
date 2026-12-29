import { research, type ProjectResearch } from "./research";

export const projectGroups = {
  ventures: "Entrepreneurial ventures",
  collaborative: "Professional and collaborative projects",
  independent: "Independent development",
  academic: "Academic and research projects",
} as const;

type ProjectIdentity = {
  slug: string;
  title: string;
  role: string;
  status: string;
  group: keyof typeof projectGroups;
  description?: string;
  url?: `https://${string}`;
};

const identities: readonly ProjectIdentity[] = [
  {
    slug: "petbasket",
    group: "collaborative",
    title: "PetBasket",
    role: "Flutter Developer Intern",
    status: "Production mobile application",
    url: "https://petbasket.in/",
  },
  {
    slug: "angel-home-salon",
    group: "collaborative",
    title: "Angel Home Salon",
    role: "Flutter Developer",
    status: "Live and operational",
    description: "Contributed to UI/UX implementation.",
    url: "https://angelhomesalon.com/",
  },
  {
    slug: "askmaa",
    group: "collaborative",
    title: "Askmaa",
    role: "Team Member / Collaborator",
    status: "Live and operational",
    description: "Detailed contribution pending owner review.",
    url: "https://askmaa.vercel.app/",
  },
  {
    slug: "sajdah",
    group: "ventures",
    title: "Sajdah",
    role: "Founder & Developer",
    status: "Live and operational",
    url: "https://sajdah-sandy.vercel.app/",
  },
  {
    slug: "janvritt",
    group: "independent",
    title: "JanVritt",
    role: "Independent Developer",
    status: "Live digital news platform",
    url: "https://news.janvritt.workers.dev/",
  },
  {
    slug: "zaien",
    group: "collaborative",
    title: "Zaien",
    role: "Team Member / Collaborator",
    status: "Prototype / MVP",
    url: "https://www.zaien.in/",
  },
  {
    slug: "vekrion-technology",
    group: "ventures",
    title: "Vekrion Technology",
    role: "Founder & Developer",
    status: "Live and operational",
    url: "https://vekrion-technology.vercel.app/",
  },
  {
    slug: "jobpilot-ai",
    group: "independent",
    title: "JobPilot AI",
    role: "Independent Developer",
    status: "On hold",
  },
  {
    slug: "shifting-wallah",
    group: "ventures",
    title: "Shifting Wallah",
    role: "Full Stack Developer",
    status: "Operational status pending confirmation",
  },
  {
    slug: "smart-campus-face-attendance",
    group: "academic",
    title: "Smart Campus Face Attendance",
    role: "Academic project developer",
    status: "Academic project",
  },
];

export type Project = ProjectIdentity & {
  research?: ProjectResearch;
  coverText?: string;
  palette?: { background: string; foreground: string; accent: string };
  businessObjectives?: string;
  developmentApproach?: string;
  challenges?: string;
  learningOutcomes?: string;
  featured?: boolean;
  seoTitle?: string;
  seoDescription?: string;
};

export const projects: readonly Project[] = identities.map((identity) => ({
  ...identity,
  research: research[identity.slug],
}));
