import { capabilities } from "@/features/home/content";
import { biography, education, internship } from "./personal";

export { education, internship };

export const careerSummary =
  "Engineer and entrepreneur with a background in Computer Science and Engineering (Data Science), production Flutter internship experience, and independent and collaborative projects.";

export const professionalCapabilities = [
  {
    title: "Mobile development",
    context: "Professional context",
    items: ["Flutter", "Dart"],
    body: "Flutter internship experience on a production application and a confirmed Flutter UI/UX contribution. Dart is part of the owner’s stated development toolkit.",
  },
  {
    title: "Backend and databases",
    context: "Development toolkit",
    items: capabilities[1].tools.filter(
      (tool) => tool !== "Git" && tool !== "GitHub",
    ),
    body: "Tools listed in the owner’s development inventory. Project-specific responsibilities are recorded in the relevant case studies.",
  },
  {
    title: "Data science and computer vision",
    context: "Academic foundations",
    items: capabilities[2].tools,
    body: "Data Science education and an academic computer vision project exploring face-based attendance.",
  },
  {
    title: "Software engineering",
    context: "Development toolkit",
    items: ["Git", "GitHub"],
    body: "Version control and code collaboration tools from the owner’s development inventory.",
  },
  {
    title: "Business and product thinking",
    context: "Venture practice and interests",
    items: [
      "Understanding customer requirements",
      "Problem solving",
      "Entrepreneurial development",
      "Digital transformation",
    ],
    body: "Building Vekrion has brought customer requirements and suitable service delivery into focus. Product thinking, business analysis, business development and professional leadership are areas of interest.",
  },
] as const;

export const ventures = [
  {
    slug: "vekrion-technology",
    focus: "Making technology accessible",
    motivation: biography.motivation,
    objective:
      "Help individuals and local businesses grow digitally through accessible software and product services.",
  },
  {
    slug: "sajdah",
    focus: "Everyday consistency",
    motivation:
      "Sajdah explores how a small digital tool can support consistency in daily prayer.",
    objective:
      "Make daily prayer tracking easier to navigate through a checklist, a calendar and progress views.",
  },
  {
    slug: "shifting-wallah",
    focus: "Personal startup project",
    motivation:
      "Shifting Wallah is a personal startup initiative with a confirmed full stack development role.",
    objective: undefined,
  },
] as const;

export const recruiterProjects = [
  "petbasket",
  "angel-home-salon",
  "janvritt",
  "vekrion-technology",
] as const;

type ApprovedResume = { href: `/documents/${string}.pdf`; updated?: string };
export const approvedResume: ApprovedResume | undefined = undefined;
