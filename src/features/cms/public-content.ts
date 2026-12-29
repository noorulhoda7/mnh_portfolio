import { cache } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { z } from "zod";
import type { Project } from "@/features/projects/catalog";
import { projects as fixtureProjects } from "@/features/projects/catalog";
import { projectContent, sectionSchemas } from "./content-schema";
import { withDatabase } from "./database";

export const usesPublishedContent = process.env.MNH_PUBLISHED_CONTENT === "1";

async function databaseUrl() {
  await connection();
  const value = process.env.DATABASE_URL;
  if (!value) throw new Error("Published content is temporarily unavailable");
  return value;
}

function queryPublished<T>(url: string) {
  return async (query: TemplateStringsArray): Promise<T[]> => {
    if (process.env.CMS_NEON_HTTP_READS === "true") {
      try {
        const { neon } = await import("@neondatabase/serverless");
        const sql = neon(url, {
          fetchOptions: {
            cache: "no-store",
            signal: AbortSignal.timeout(3000),
          },
        });
        return (await sql(query)) as T[];
      } catch {
        // Keep the established database path available if HTTPS reads fail.
      }
    }
    return withDatabase(url, (db) => db.$queryRaw<T[]>(query));
  };
}

// React deduplicates repeated calls within a render. Published reads deliberately
// bypass shared caches until an invalidation strategy is qualified on Workerd.
const readDatabaseProjects = cache(async () => {
  const url = await databaseUrl();
  try {
    const rows = await queryPublished<{ slug: string; content: unknown }>(url)`
      SELECT p.slug, r.content FROM "Project" p JOIN "ProjectRevision" r
        ON r.id = p."publishedId" AND r."projectId" = p.id
      WHERE p.status = 'PUBLISHED' ORDER BY p.position, p.slug
    `;
    return rows.map(
      ({ slug, content }) =>
        ({ ...projectContent.parse(content), slug }) as Project,
    );
  } catch {
    throw new Error("Published projects are temporarily unavailable");
  }
});

export async function readProjects(): Promise<readonly Project[]> {
  return usesPublishedContent ? readDatabaseProjects() : fixtureProjects;
}

type Domain = keyof typeof sectionSchemas;
const readSections = cache(async () => {
  const url = await databaseUrl();
  try {
    return await queryPublished<{ domain: Domain; payload: unknown }>(url)`
      SELECT e.domain, r.payload FROM "ContentEntry" e JOIN "ContentRevision" r
        ON r.id = e."publishedId" AND r."entryId" = e.id
      WHERE e.key = 'main' AND e.status = 'PUBLISHED'
    `;
  } catch {
    throw new Error("Published content is temporarily unavailable");
  }
});

export async function publishedSection<K extends Domain, T>(
  domain: K,
  offline: T,
) {
  if (!usesPublishedContent) return offline;
  const row = (await readSections()).find((entry) => entry.domain === domain);
  if (!row) notFound();
  const result = sectionSchemas[domain].safeParse(row.payload);
  if (!result.success)
    throw new Error("Published content is temporarily unavailable");
  return result.data as z.output<(typeof sectionSchemas)[K]>;
}

export async function optionalPublishedSection<K extends Domain>(domain: K) {
  if (!usesPublishedContent) return undefined;
  const row = (await readSections()).find((entry) => entry.domain === domain);
  if (!row) return undefined;
  const result = sectionSchemas[domain].safeParse(row.payload);
  if (!result.success)
    throw new Error("Published content is temporarily unavailable");
  return result.data as z.output<(typeof sectionSchemas)[K]>;
}

export const publishedPortrait = cache(
  async (kind: "professional" | "casual") => {
    const profile = await optionalPublishedSection("PROFILE");
    const id =
      kind === "professional"
        ? profile?.professionalPortrait
        : profile?.casualPortrait;
    if (!id) return undefined;
    const url = await databaseUrl();
    const asset = await withDatabase(url, (db) =>
      db.mediaAsset.findFirst({
        where: {
          id,
          category: "portrait",
          status: { not: "ARCHIVED" },
          consentConfirmed: true,
          editorialUses: {
            some: {
              revision: {
                publishedFor: { domain: "PROFILE", status: "PUBLISHED" },
              },
            },
          },
        },
        select: { id: true, altText: true, caption: true },
      }),
    );
    const x =
      kind === "professional"
        ? profile?.professionalFocalX
        : profile?.casualFocalX;
    const y =
      kind === "professional"
        ? profile?.professionalFocalY
        : profile?.casualFocalY;
    return (
      asset && {
        ...asset,
        position:
          x === undefined && y === undefined
            ? undefined
            : `${x ?? 50}% ${y ?? 50}%`,
      }
    );
  },
);

export const approvedResumeSelection = cache(async () => {
  if (!usesPublishedContent) return null;
  const url = await databaseUrl();
  try {
    return await withDatabase(url, (db) =>
      db.resumeVersion.findFirst({
        where: {
          active: true,
          approvedAt: { not: null },
          media: { status: "PUBLISHED", mimeType: "application/pdf" },
        },
        select: { id: true, revisedAt: true },
      }),
    );
  } catch {
    return null;
  }
});
