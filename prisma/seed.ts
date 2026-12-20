import { z } from "zod";
import { owner, contactLinks, story } from "@/content/owner";
import * as personal from "@/content/personal";
import * as professional from "@/content/professional";
import * as home from "@/features/home/content";
import { projects } from "@/features/projects/catalog";
import { projectContent, sectionSchemas } from "@/features/cms/content-schema";
import { withDatabase } from "@/features/cms/database";
import type { ContentDomain } from "@/generated/prisma/enums";

const seeds = {
  PROFILE: {
    name: owner.name,
    headline: owner.identity,
    hometown: owner.hometown,
    company: owner.company,
    statement: owner.statement,
    philosophy: owner.philosophy,
    email: owner.email,
    whatsapp: owner.whatsapp,
    biography: personal.biography,
    story,
    traits: personal.traits,
    ambitions: personal.ambitions,
  },
  SOCIAL_LINKS: contactLinks,
  EDUCATION: personal.education,
  EXPERIENCE: personal.internship,
  SKILLS: professional.professionalCapabilities,
  VENTURES: professional.ventures,
  JOURNEY: personal.chapters,
  PHILOSOPHY: {
    passages: personal.philosophy,
    values: personal.values,
    inspirations: personal.inspirations,
  },
  INTERESTS: personal.interests,
  IMPACT: personal.impact,
  ACHIEVEMENTS: [],
  HOMEPAGE: {
    dimensions: home.dimensions,
    selectedWork: home.selectedWork.map((entry) => ({
      slug: entry.slug,
      category: entry.category,
      summary: entry.summary,
      technology: "technology" in entry ? entry.technology : undefined,
    })),
    capabilities: home.capabilities,
    interests: home.interests,
    values: home.values,
    pathways: home.pathways,
  },
  SETTINGS: {
    title: "MNH — Beyond Conventional",
    description: owner.identity,
    careerSummary: professional.careerSummary,
    recruiterProjects: professional.recruiterProjects,
  },
  AVAILABILITY: { status: "UNSPECIFIED" },
} satisfies Record<ContentDomain, unknown>;

// Snapshot of the approved Phase 4 case study covers. The public CSS remains
// authoritative until the CMS renderer is integrated.
const covers: Record<string, readonly [string, string, string]> = {
  petbasket: ["#dbe6df", "#182f25", "#557b65"],
  "vekrion-technology": ["#e8dcca", "#3f2a14", "#9e7046"],
  sajdah: ["#182d2c", "#e5f4e9", "#abd2be"],
  "angel-home-salon": ["#ede1ea", "#422640", "#956b91"],
  askmaa: ["#e5e5ce", "#353e20", "#878050"],
  zaien: ["#272345", "#f0eafd", "#bdaceb"],
  "jobpilot-ai": ["#263740", "#f5fbff", "#a7d1de"],
  "shifting-wallah": ["#f1dfd0", "#492719", "#9f5e48"],
  "smart-campus-face-attendance": ["#dee7ef", "#243b56", "#6686a6"],
};

export async function seedPublishedContent(url: string, staging = false) {
  // Remote imports require an explicitly selected, pinned staging endpoint.
  const target = new URL(url);
  if (staging) {
    if (
      process.env.MNH_STAGING_DIRECT_HOST !== target.hostname ||
      !/^ep-[a-z0-9-]+(?<!-pooler)\.[a-z0-9.-]+\.neon\.tech$/.test(
        target.hostname,
      ) ||
      target.protocol !== "postgresql:" ||
      target.pathname !== "/mnh_staging" ||
      target.username !== "mnh_migrator" ||
      target.searchParams.get("sslmode") !== "verify-full" ||
      process.env.SITE_INDEXING !== "false"
    )
      throw new Error("Invalid dedicated staging seed target");
  } else if (!["localhost", "127.0.0.1", "[::1]"].includes(target.hostname)) {
    throw new Error("Seeding requires a loopback PostgreSQL URL");
  }
  const sections = (Object.keys(seeds) as ContentDomain[]).map((domain) => ({
    domain,
    payload: z
      .json()
      .parse(
        JSON.parse(JSON.stringify(sectionSchemas[domain].parse(seeds[domain]))),
      ),
  }));
  const entries = projects.map((project) => {
    const [background, foreground, accent] = covers[project.slug] ?? [
      "#142848",
      "#f2f6ff",
      "#91b1ff",
    ];
    return projectContent.parse({
      ...project,
      coverText: project.title,
      palette: { background, foreground, accent },
      featured: home.selectedWork.some((entry) => entry.slug === project.slug),
    });
  });

  return withDatabase(url, (db) =>
    db.$transaction(
      async (tx) => {
        if (staging) {
          const [identity] = await tx.$queryRaw<
            { database: string; role: string }[]
          >`
          SELECT current_database() AS database, current_user AS role
        `;
          if (
            identity?.database !== "mnh_staging" ||
            identity.role !== "mnh_migrator"
          )
            throw new Error("Unexpected staging database identity");
        }
        // Prevent overlapping imports from generating duplicate initial revisions.
        await tx.$queryRaw`SELECT 1 AS locked FROM pg_advisory_xact_lock(51202406)`;
        const publishedAt = new Date();
        let createdSections = 0;
        let createdProjects = 0;
        for (const { domain, payload } of sections) {
          const key = "main";
          if (
            await tx.contentEntry.findUnique({
              where: { domain_key: { domain, key } },
              select: { id: true },
            })
          )
            continue;
          const entry = await tx.contentEntry.create({
            data: { domain, key },
            select: { id: true },
          });
          const revision = await tx.contentRevision.create({
            data: { entryId: entry.id, payload: payload ?? {} },
            select: { id: true },
          });
          await tx.contentEntry.update({
            where: { id: entry.id },
            data: {
              status: "PUBLISHED",
              publishedId: revision.id,
              publishedAt,
            },
          });
          createdSections++;
        }
        for (const [position, project] of entries.entries()) {
          if (
            await tx.project.findUnique({
              where: { slug: project.slug },
              select: { id: true },
            })
          )
            continue;
          const row = await tx.project.create({
            data: { slug: project.slug, position },
            select: { id: true },
          });
          const revision = await tx.projectRevision.create({
            data: {
              projectId: row.id,
              title: project.title,
              role: project.role,
              summary: project.research.summary,
              externalUrl: project.url,
              lifecycle: project.status,
              content:
                z.json().parse(JSON.parse(JSON.stringify(project))) ?? {},
            },
            select: { id: true },
          });
          const technologies = [
            ...new Set(project.research.technologies ?? []),
          ];
          for (const [position, name] of technologies.entries()) {
            const technology = await tx.technology.upsert({
              where: { name },
              update: {},
              create: { name },
              select: { id: true },
            });
            await tx.projectTechnology.create({
              data: {
                revisionId: revision.id,
                technologyId: technology.id,
                position,
              },
            });
          }
          await tx.project.update({
            where: { id: row.id },
            data: {
              status: "PUBLISHED",
              publishedId: revision.id,
              publishedAt,
            },
          });
          createdProjects++;
        }
        return { createdSections, createdProjects };
      },
      { timeout: staging ? 90_000 : 5_000 },
    ),
  );
}

async function main() {
  const staging = process.argv[2] === "--staging";
  if (process.argv.length > (staging ? 3 : 2))
    throw new Error("Unknown seed arguments");
  const url = staging
    ? process.env.DIRECT_DATABASE_URL
    : process.env.DATABASE_URL;
  if (!url) throw new Error("Set DATABASE_URL for the local database");
  console.log(await seedPublishedContent(url, staging));
}

main().catch(() => {
  console.error(
    "Content import failed. Check the database target, schema and configuration.",
  );
  process.exitCode = 1;
});
