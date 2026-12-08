import { projectMedia, type ProjectMedia } from "./media";
import { research, type ProjectResearch } from "./research";

type ProjectIdentity = {
  slug: string;
  title: string;
  role: string;
  status: string;
  description?: string;
  url?: `https://${string}`;
};

const identities: readonly ProjectIdentity[] = [
  {
    slug: "petbasket",
    title: "PetBasket",
    role: "Flutter Developer Intern",
    status: "Production mobile application",
    url: "https://petbasket.in/",
  },
  {
    slug: "angel-home-salon",
    title: "Angel Home Salon",
    role: "Flutter Developer",
    status: "Live and operational",
    description: "Contributed to UI/UX implementation.",
    url: "https://angelhomesalon.com/",
  },
  {
    slug: "askmaa",
    title: "Askmaa",
    role: "Team Member / Collaborator",
    status: "Live and operational",
    description: "Detailed contribution pending owner review.",
    url: "https://askmaa.vercel.app/",
  },
  {
    slug: "sajdah",
    title: "Sajdah",
    role: "Founder & Developer",
    status: "Live and operational",
    url: "https://sajdah-sandy.vercel.app/",
  },
  {
    slug: "janvritt",
    title: "JanVritt",
    role: "Independent Developer",
    status: "Live digital news platform",
    url: "https://news.janvritt.workers.dev/",
  },
  {
    slug: "zaien",
    title: "Zaien",
    role: "Team Member / Collaborator",
    status: "Prototype / MVP",
  },
  {
    slug: "vekrion-technology",
    title: "Vekrion Technology",
    role: "Founder & Developer",
    status: "Live and operational",
    url: "https://vekrion-technology.vercel.app/",
  },
  {
    slug: "jobpilot-ai",
    title: "JobPilot AI",
    role: "Independent Developer",
    status: "On hold",
  },
  {
    slug: "shifting-wallah",
    title: "Shifting Wallah",
    role: "Full Stack Developer",
    status: "Operational status pending confirmation",
  },
  {
    slug: "smart-campus-face-attendance",
    title: "Smart Campus Face Attendance",
    role: "Academic project developer",
    status: "Academic project",
  },
];

type Project = ProjectIdentity & {
  research?: ProjectResearch;
  media?: ProjectMedia;
};

export const projects: readonly Project[] = identities.map((identity) => ({
  ...identity,
  research: research[identity.slug],
  media: projectMedia[identity.slug],
}));
