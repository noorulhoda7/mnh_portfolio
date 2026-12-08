import { projects } from "@/features/projects/catalog";

export const dimensions = [
  {
    title: "The Engineer",
    body: "Builds products where thoughtful interfaces and practical technology meet.",
  },
  {
    title: "The Entrepreneur",
    body: "Explores how technology can help local businesses take their next step.",
  },
  {
    title: "The Independent Thinker",
    body: "Questions assumptions and looks for a better way to solve a problem.",
  },
  {
    title: "The Explorer",
    body: "Draws inspiration from travel, different perspectives and new conversations.",
  },
  {
    title: "The Lifelong Learner",
    body: "Makes time to read, experiment and share what he learns.",
  },
  {
    title: "The Humanitarian",
    body: "Aspires to help people in need and contribute to a more empathetic society.",
  },
] as const;

const selection = [
  {
    slug: "janvritt",
    category: "Digital news",
    summary: "An independent build for publishing digital news.",
  },
  {
    slug: "petbasket",
    category: "Mobile application",
    summary:
      "Production mobile application experience through a Flutter developer internship.",
    technology: "Flutter",
  },
  {
    slug: "vekrion-technology",
    category: "Technology venture",
    summary:
      "A venture focused on making digital transformation more accessible to local businesses.",
  },
  {
    slug: "sajdah",
    category: "Independent product",
    summary: "A live project I founded and developed.",
  },
  {
    slug: "angel-home-salon",
    category: "Mobile experience",
    summary:
      "A contribution to UI and UX implementation for the live salon application.",
    technology: "Flutter",
  },
] as const;

export const selectedWork = selection.map((entry) => {
  const project = projects.find(({ slug }) => slug === entry.slug);
  if (!project)
    throw new Error(
      "Selected project is missing from the catalog: " + entry.slug,
    );
  return { ...project, ...entry };
});

export const capabilities = [
  {
    title: "Professional experience",
    body: "Mobile development and UI/UX implementation through Flutter roles.",
    tools: ["Flutter", "Dart"],
  },
  {
    title: "Development toolkit",
    body: "Tools for building web applications, working with databases and collaborating on code.",
    tools: [
      "Python",
      "SQL",
      "REST APIs",
      "Laravel",
      "PHP",
      "Flask",
      "MySQL",
      "Git",
      "GitHub",
    ],
  },
  {
    title: "Academic foundations",
    body: "Computer science and data science coursework, including an academic face attendance project.",
    tools: ["Data science", "Computer vision"],
  },
] as const;

export const interests = [
  ["Travelling", "Reading"],
  ["Teaching & mentoring", "Public speaking"],
  ["Entrepreneurship", "Research & innovation"],
  ["International networking", "Social impact"],
] as const;

export const values = [
  "Integrity",
  "Empathy",
  "Innovation",
  "Continuous growth",
  "Discipline",
  "Collaboration",
  "Social responsibility",
] as const;

export const pathways = [
  {
    title: "Hire Me",
    body: "Discuss engineering roles and professional opportunities.",
    href: "/recruiter",
    action: "Recruiter information",
  },
  {
    title: "Build With Me",
    body: "Talk about a product, a digital project or a potential partnership.",
    href: "/contact",
    action: "Discuss a project",
  },
  {
    title: "Explore My World",
    body: "Follow the journey from Saharsa to engineering and entrepreneurship.",
    href: "/journey",
    action: "Read my journey",
  },
] as const;
