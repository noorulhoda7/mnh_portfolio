import type { ContentDomain } from "@/generated/prisma/enums";

export const editorialSections = {
  profile: {
    title: "Profile",
    domains: ["PROFILE", "SOCIAL_LINKS", "INTERESTS"],
  },
  experience: { title: "Experience", domains: ["EXPERIENCE"] },
  education: { title: "Education", domains: ["EDUCATION"] },
  skills: { title: "Skills", domains: ["SKILLS"] },
  ventures: { title: "Ventures", domains: ["VENTURES"] },
  journey: { title: "Journey", domains: ["JOURNEY"] },
  achievements: { title: "Achievements", domains: ["ACHIEVEMENTS"] },
  philosophy: { title: "Philosophy", domains: ["PHILOSOPHY"] },
  impact: { title: "Impact", domains: ["IMPACT"] },
  settings: {
    title: "Settings",
    domains: ["SETTINGS", "HOMEPAGE", "AVAILABILITY"],
  },
} satisfies Record<string, { title: string; domains: ContentDomain[] }>;

export const adminNavigation = [
  { path: "", title: "Overview" },
  { path: "projects", title: "Projects" },
  ...Object.entries(editorialSections).map(([path, { title }]) => ({
    path,
    title,
  })),
  { path: "security", title: "Security" },
  { path: "media", title: "Media" },
  { path: "resume", title: "Résumé" },
  { path: "activity", title: "Activity" },
];

export const statusLabels = {
  DRAFT: "Draft",
  PUBLISHED: "Published",
  ARCHIVED: "Archived",
};
