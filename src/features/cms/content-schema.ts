import { z } from "zod";

const label = z.string().trim().min(1).max(240);
const text = z.string().trim().min(1).max(12000);
const labels = z.array(label).max(100);
const slug = z
  .string()
  .max(100)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const https = z
  .url({ protocol: /^https$/ })
  .max(2048)
  .refine((value) => {
    try {
      const url = new URL(value);
      return /^https:\/\//i.test(value) && !url.username && !url.password;
    } catch {
      return false;
    }
  }, "Use an HTTPS link without credentials");
const path = z
  .string()
  .max(200)
  .regex(/^\/[a-z0-9]+(?:[/-][a-z0-9]+)*$/);
const passage = z.object({ title: label, body: text });
const passages = z.array(passage).max(100);
const email = z.email().max(254);
const link = z.object({
  label,
  href: z.union([
    https,
    z
      .string()
      .max(261)
      .startsWith("mailto:")
      .refine((value) => email.safeParse(value.slice(7)).success),
  ]),
  detail: label.optional(),
});

export const projectContent = z.object({
  slug,
  title: label,
  role: label,
  status: label,
  group: z.enum(["ventures", "collaborative", "independent", "academic"]),
  description: text.optional(),
  url: https.optional(),
  research: z.object({
    category: label,
    summary: text,
    detail: text,
    contributions: labels.optional(),
    technologies: labels.optional(),
    features: labels.optional(),
    repository: https.optional(),
  }),
  coverText: label.optional(),
  palette: z
    .object({
      background: z.string().regex(/^#[a-fA-F0-9]{6}$/),
      foreground: z.string().regex(/^#[a-fA-F0-9]{6}$/),
      accent: z.string().regex(/^#[a-fA-F0-9]{6}$/),
    })
    .optional(),
  businessObjectives: text.optional(),
  developmentApproach: text.optional(),
  challenges: text.optional(),
  learningOutcomes: text.optional(),
  featured: z.boolean().default(false),
  position: z.number().int().min(0).max(10000).optional(),
  seoTitle: label.optional(),
  seoDescription: label.optional(),
});

export const sectionSchemas = {
  PROFILE: z.object({
    professionalPortrait: z.uuid().optional(),
    casualPortrait: z.uuid().optional(),
    professionalFocalX: z.number().int().min(0).max(100).optional(),
    professionalFocalY: z.number().int().min(0).max(100).optional(),
    casualFocalX: z.number().int().min(0).max(100).optional(),
    casualFocalY: z.number().int().min(0).max(100).optional(),
    name: label,
    headline: label,
    hometown: label,
    company: label,
    statement: label,
    philosophy: text,
    email,
    whatsapp: label,
    location: label.optional(),
    biography: z.object({
      introduction: text,
      background: text,
      motivation: text,
      practice: text,
    }),
    story: z.array(text).max(30),
    traits: labels,
    ambitions: z.array(text).max(30),
  }),
  SOCIAL_LINKS: z.array(link).max(25),
  EDUCATION: z.object({
    degree: label,
    institution: label,
    years: label,
    specialization: label.optional(),
    grade: label.optional(),
    description: text.optional(),
  }),
  EXPERIENCE: z.object({
    employer: label,
    role: label,
    period: label,
    href: path,
    employmentType: label.optional(),
    startedAt: z.iso.date().optional(),
    endedAt: z.iso.date().optional(),
    responsibilities: z.array(text).max(30).optional(),
    achievements: z.array(text).max(30).optional(),
  }),
  SKILLS: z.array(passage.extend({ context: label, items: labels })).max(50),
  VENTURES: z
    .array(
      z.object({
        slug,
        focus: label,
        motivation: text,
        objective: text.optional(),
      }),
    )
    .max(50),
  JOURNEY: z
    .array(
      passage.extend({
        id: slug,
        context: label,
        date: z.iso.date().optional(),
        link: z.object({ href: path, label }).optional(),
      }),
    )
    .max(50)
    .refine(
      (items) => new Set(items.map((item) => item.id)).size === items.length,
      "Chapter anchors must be unique",
    ),
  PHILOSOPHY: z.object({ passages, values: labels, inspirations: passages }),
  INTERESTS: passages,
  IMPACT: z.object({
    statement: text,
    commitments: passages,
    documentedInitiatives: z
      .array(passage.extend({ evidenceUrl: https }))
      .max(50),
  }),
  ACHIEVEMENTS: z
    .array(
      z.object({
        title: label,
        issuer: label,
        kind: z.enum([
          "CERTIFICATION",
          "TRAINING",
          "PARTICIPATION",
          "QUALIFICATION",
          "ACADEMIC_AWARD",
        ]),
        date: z.iso.date().optional(),
        description: text,
        verificationUrl: https.optional(),
        certificateDocument: z.uuid().optional(),
        certificateReviewed: z.boolean().optional(),
      }),
    )
    .max(100),
  HOMEPAGE: z.object({
    introduction: text.optional(),
    dimensions: passages,
    selectedWork: z
      .array(
        z.object({
          slug,
          category: label,
          summary: text,
          technology: label.optional(),
        }),
      )
      .max(30),
    capabilities: z.array(passage.extend({ tools: labels })).max(30),
    interests: z.array(z.array(label).max(10)).max(20),
    values: labels,
    pathways: z.array(passage.extend({ href: path, action: label })).max(20),
  }),
  SETTINGS: z.object({
    title: label,
    description: text,
    careerSummary: text,
    recruiterProjects: z.array(slug).max(30),
    footer: text.optional(),
  }),
  AVAILABILITY: z.object({
    status: z.enum(["UNSPECIFIED", "AVAILABLE", "LIMITED", "UNAVAILABLE"]),
    note: label.optional(),
  }),
};
