export type ProjectResearch = {
  category: string;
  summary: string;
  detail: string;
  contributions?: readonly string[];
  technologies?: readonly string[];
  features?: readonly string[];
  repository?: `https://${string}`;
  outstanding: readonly string[];
};

export const research: Readonly<Record<string, ProjectResearch | undefined>> = {
  petbasket: {
    category: "Pet services and marketplace",
    summary: "A pet care platform spanning supplies, grooming, training and veterinary services.",
    detail: "The public website introduces PetBasket’s app and describes its marketplace and care services.",
    contributions: ["Flutter development internship on a production mobile application."],
    technologies: ["Flutter (mobile role)"],
    features: ["Pet discovery", "Food and accessories listings", "Grooming and training information", "Veterinary appointment information"],
    outstanding: ["Specific internship deliverables and website implementation scope."],
  },
  "angel-home-salon": {
    category: "At-home beauty services",
    summary: "A city-based catalog of salon treatments and packages for at-home appointments.",
    detail: "The public site presents available home salon categories by city and describes the path from selecting a treatment to booking.",
    contributions: ["Flutter UI/UX implementation contribution."],
    technologies: ["Flutter (mobile role)"],
    features: ["City-based discovery", "Treatment and package categories", "Service information and booking entry points"],
    outstanding: ["Specific screens implemented and the scope of the web work."],
  },
  askmaa: {
    category: "Spice e-commerce",
    summary: "A storefront for whole spices with product listings and kitchen stories.",
    detail: "Askmaa presents a farm-direct spice brand, a catalog with pack sizes, and editorial content under Kitchen Stories.",
    features: ["Product catalog", "Pack size and price displays", "Product details", "Kitchen Stories"],
    outstanding: ["Detailed personal contributions and confirmed stack."],
  },
  sajdah: {
    category: "Prayer tracking",
    summary: "A prayer tracker with a daily checklist, calendar and progress views.",
    detail: "Sajdah’s public interface displays daily prayer times, a completion checklist, rhythm and analytics views. An anonymous session shows sample times.",
    contributions: ["Founded and developed Sajdah."],
    features: ["Five daily prayers checklist", "Sample prayer times", "Prayer rhythm calendar", "Analytics view"],
    outstanding: ["Confirmed technology stack and implementation details."],
  },
  janvritt: {
    category: "Hindi digital news",
    summary: "A Hindi news site focused on local reporting, searchable headlines and topical coverage.",
    detail: "JanVritt groups public reporting into latest headlines, topical feeds and article pages.",
    contributions: ["Developed JanVritt independently."],
    features: ["Latest news feed", "Topic directory", "Public article pages", "Search entry point"],
    outstanding: ["Confirmed technology stack and editorial team arrangements."],
  },
  "vekrion-technology": {
    category: "Digital product studio",
    summary: "A technology venture offering web, mobile, SaaS and custom software development.",
    detail: "Vekrion’s public site describes the studio’s product design and software engineering services, shows selected work and explains its project process.",
    contributions: ["Founded Vekrion Technology and works as a developer."],
    features: ["Services directory", "Selected work", "Studio information", "Project enquiry entry point"],
    outstanding: ["Confirmed implementation stack and project-specific responsibilities."],
  },
  zaien: {
    category: "Prototype",
    summary: "A collaborative prototype or MVP.",
    detail: "The current inventory records collaboration on a prototype.",
    outstanding: ["Public URL, genuine screenshots, detailed contribution and verified stack."],
  },
  "jobpilot-ai": {
    category: "Independent project",
    summary: "An independent project currently on hold.",
    detail: "The existing project inventory identifies the project as on hold.",
    outstanding: ["Public URL, genuine screenshots, project scope and verified stack."],
  },
  "shifting-wallah": {
    category: "Full stack project",
    summary: "A full stack project pending confirmation of its current operational status.",
    detail: "The record confirms a Full Stack Developer role.",
    outstanding: ["Public URL, genuine screenshots, operational status, deliverables and verified stack."],
  },
  "smart-campus-face-attendance": {
    category: "Academic project",
    summary: "An academic project exploring face-based attendance.",
    detail: "The record confirms academic project development.",
    outstanding: ["Public URL, genuine screenshots, technical details and verified stack."],
  },
};
