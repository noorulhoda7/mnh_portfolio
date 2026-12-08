export const sections = {
  about: { title: "About", group: "Profile" },
  journey: { title: "Roots to Horizons", group: "Profile" },
  experience: { title: "Experience", group: "Profile" },
  skills: {
    title: "Skills",
    group: "Profile",
    pending: "The verified skills inventory is pending owner review.",
  },
  ventures: { title: "Ventures", group: "Work" },
  recruiter: {
    title: "Recruiter",
    group: "Work",
    pending: "Recruiter Mode and the downloadable résumé are planned.",
  },
  journal: {
    title: "Journal",
    group: "Ideas",
    pending: "Articles will appear here once they are ready to publish.",
  },
  lab: {
    title: "Innovation Lab",
    group: "Ideas",
    pending: "Experiments and demonstrations are planned.",
  },
  gallery: {
    title: "Gallery",
    group: "Profile",
    pending:
      "The full gallery and additional owner-approved photographs are planned.",
  },
  philosophy: { title: "Philosophy", group: "Ideas" },
  impact: { title: "Impact", group: "Ideas" },
  connect: { title: "Connect", group: "Contact" },
  contact: { title: "Contact", group: "Contact" },
  card: {
    title: "Digital business card",
    group: "Contact",
    pending: "The shareable business card and QR code are planned.",
  },
  privacy: { title: "Privacy", group: "Site" },
} as const;

export type Section = keyof typeof sections;

export const primaryNav = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/projects", label: "Work" },
  { href: "/ventures", label: "Ventures" },
  { href: "/journal", label: "Journal" },
  { href: "/connect", label: "Connect" },
] as const;
