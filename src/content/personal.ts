import { owner } from "./owner";
import type { PortraitKind } from "@/features/home/media";

type Passage = Readonly<{ title: string; body: string }>;
type Chapter = Passage & {
  id: string;
  context: string;
  link?: { href: string; label: string };
};

export const biography = {
  introduction:
    "I’m Mohammad Noorul Hoda, an engineer, entrepreneur and lifelong learner from Saharsa, Bihar. My interests extend into business, innovation and the connections that make those ideas worth pursuing.",
  background:
    "I was born and brought up in Saharsa. I chose Computer Science and Engineering because I believed technological innovation could give people new ways to solve practical problems.",
  motivation:
    "Watching Shark Tank opened up my curiosity about entrepreneurship. I founded Vekrion Technology to make it easier for individuals and local businesses to grow digitally.",
  practice:
    "Launching a startup means learning how to onboard customers, understand their requirements, deliver the right services and build trust. I take pride in trying to be a good person throughout that process.",
} as const;

export const education = owner.education;

export const internship = {
  employer: "PetBasket",
  role: "Flutter Developer Intern",
  period: "January to June 2026",
  href: "/projects/petbasket",
} as const;

export const traits = [
  "Ambitious",
  "Curious",
  "Independent thinker",
  "Problem solver",
  "Visionary",
  "Continuous learner",
  "Strategic thinker",
  "Leadership-oriented",
  "Resilient",
] as const;
export const values = [
  "Integrity",
  "Innovation",
  "Continuous growth",
  "Discipline",
  "Empathy",
  "Leadership",
  "Social responsibility",
  "Excellence",
  "Collaboration",
] as const;
export const ambitions = [
  "Build a global technology company and develop the leadership capabilities to guide it.",
  "Become a serial entrepreneur, build impactful businesses and work toward financial independence.",
  "Participate in global innovation and build meaningful international professional connections.",
  "Explore international education and future MBA opportunities.",
  "Help people in need and contribute positively to society.",
] as const;

export const approvedPortraits = {
  about: "professional",
  interests: "casual",
} as const satisfies Record<string, PortraitKind>;

export const chapters = [
  {
    id: "the-beginning",
    title: "The Beginning",
    context: "Saharsa, Bihar",
    body: "I was born and brought up in Saharsa, a small city in Bihar. It remains home and the place from which I set out to study engineering.",
  },
  {
    id: "engineering",
    title: "The Engineering Journey",
    context: education.years + " · Ghaziabad",
    body: "My interest in technological innovation led me to Computer Science and Engineering. Studying Data Science gave me another way to approach problems and ask better questions.",
  },
  {
    id: "entrepreneurship",
    title: "Discovering Entrepreneurship",
    context: "From curiosity to possibility",
    body: "Watching Shark Tank sparked my interest in how businesses take shape around a problem. It encouraged me to explore where technology could make an idea practical.",
  },
  {
    id: "learning-to-building",
    title: "From Learning to Building",
    context: internship.period + " · PetBasket internship",
    body: "At PetBasket I worked as a Flutter Developer Intern on a production mobile application. Independent projects and collaborations gave me other ways to practise turning ideas into products.",
    link: { href: "/projects", label: "Explore the project inventory" },
  },
  {
    id: "vekrion-technology",
    title: "Building Vekrion Technology",
    context: "Accessible technology",
    body: biography.motivation + " " + biography.practice,
    link: { href: "/ventures", label: "Read about Vekrion Technology" },
  },
  {
    id: "vision-without-borders",
    title: "Vision Without Borders",
    context: "Future ambitions",
    body: "I want to build businesses with lasting value, develop as a leader and work with people across borders. Innovation and international collaboration are part of that ambition, alongside a responsibility to help people where I can.",
    link: { href: "/impact", label: "Read my commitments" },
  },
] as const satisfies readonly Chapter[];

export const philosophy = [
  {
    title: "Think beyond boundaries.",
    body: "Curiosity begins with being willing to ask a better question. Continuous learning means staying open to ideas outside engineering, including business, economics and how people work together.",
  },
  {
    title: "Build with purpose.",
    body: "Innovation is useful when it addresses a real need. I want entrepreneurship to start with listening, then carry integrity and responsibility through to the work people receive.",
  },
  {
    title: "Grow with humanity.",
    body: "I value leadership that makes room for others. Empathy and collaboration belong alongside discipline and high standards, especially when decisions affect other people.",
  },
] as const satisfies readonly Passage[];

export const inspirations = [
  {
    title: "My family",
    body: "A personal source of inspiration and motivation.",
  },
  {
    title: "Muhammad Ali",
    body: "An inspiration for determination and conviction.",
  },
  {
    title: "Dr. A.P.J. Abdul Kalam",
    body: "An inspiration for learning, innovation and ambition.",
  },
] as const satisfies readonly Passage[];

export const interests = [
  {
    title: "Travel and exploration",
    body: "I’m interested in travelling and seeing how different places shape the way people live and think.",
  },
  {
    title: "Reading, business and economics",
    body: "Reading gives me room to explore how businesses form, why economies change and how ideas travel between fields.",
  },
  {
    title: "Technology, AI and research",
    body: "I’m curious about what AI and emerging technologies can make possible. Research and experimentation help me consider which ideas are worth pursuing.",
  },
  {
    title: "Teaching, mentoring and public speaking",
    body: "I’m drawn to sharing what I learn and to the discipline of explaining an idea clearly enough that someone else can use it.",
  },
  {
    title: "International connections and relationships",
    body: "I’m interested in conversations across cultures and in relationships shaped by trust, curiosity and shared purpose. Social impact is part of what gives those connections meaning.",
  },
] as const satisfies readonly Passage[];

export const impact = {
  statement:
    "Technology should create opportunities for businesses and make life better for people.",
  commitments: [
    {
      title: "Human dignity",
      body: "I believe in helping people in need while respecting their choices, dignity and circumstances.",
    },
    {
      title: "Accessible technology",
      body: "I want individuals and local businesses to be able to use technology that fits their needs and circumstances.",
    },
    {
      title: "Meaningful collaboration",
      body: "My commitment to social responsibility starts with listening and working with people. I believe peace, harmony, love and brotherhood matter in the way that work is done.",
    },
  ] as const satisfies readonly Passage[],
  documentedInitiatives: [] as readonly (Passage & {
    evidenceUrl: `https://${string}`;
  })[],
} as const;
