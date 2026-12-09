export const sections = {
  about: { title: "About", group: "Profile", identity: true },
  journey: { title: "Roots to Horizons", group: "Profile", identity: true },
  interests: { title: "Beyond the Work", group: "Profile", identity: true },
  experience: { title: "Experience", group: "Profile", professional: true },
  skills: { title: "Skills", group: "Profile", professional: true },
  ventures: { title: "Ventures", group: "Work", professional: true },
  recruiter: { title: "Recruiter", group: "Work", professional: true },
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
  philosophy: { title: "Philosophy", group: "Ideas", identity: true },
  impact: { title: "Impact", group: "Ideas", identity: true },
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
