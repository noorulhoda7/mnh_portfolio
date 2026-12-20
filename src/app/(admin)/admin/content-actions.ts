"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { editorialSections } from "@/features/cms/admin-sections";
import { projectContent, sectionSchemas } from "@/features/cms/content-schema";
import { withDatabase } from "@/features/cms/database";
import { editorialMedia } from "@/features/cms/editorial-media";
import {
  requireAdmin,
  requireLocalAdminConfig,
  sameOrigin,
} from "@/features/cms/local-auth";
import type { ContentDomain } from "@/generated/prisma/enums";

function readPayload(form: FormData) {
  const value = form.get("payload");
  if (typeof value !== "string" || value.length > 180_000)
    throw new Error("Invalid content");
  return JSON.parse(value) as unknown;
}

export async function saveEditorialDraft(
  module: keyof typeof editorialSections,
  domain: ContentDomain,
  expectedRevision: string | null,
  form: FormData,
) {
  const config = requireLocalAdminConfig();
  const path = "/admin/" + module;
  const section = editorialSections[module];
  if (
    !Object.hasOwn(editorialSections, module) ||
    !(section.domains as ContentDomain[]).includes(domain) ||
    !(await sameOrigin(config))
  )
    redirect("/admin");
  const session = await requireAdmin(config);
  let saved = false;
  try {
    const payload = z
      .json()
      .parse(
        JSON.parse(
          JSON.stringify(sectionSchemas[domain].parse(readPayload(form))),
        ),
      );
    saved = await withDatabase(config.database, (db) =>
      db.$transaction(async (tx) => {
        const entry = await tx.contentEntry.upsert({
          where: { domain_key: { domain, key: "main" } },
          update: {},
          create: { domain, key: "main" },
        });
        if ((entry.draftId ?? entry.publishedId) !== expectedRevision)
          return false;
        const revision = await tx.contentRevision.create({
          data: { entryId: entry.id, payload: payload ?? {} },
        });
        for (const asset of new Map(
          editorialMedia(domain, payload).map((item) => [item.id, item]),
        ).values()) {
          const rows = await tx.$queryRaw<{ id: string }[]>`
            SELECT id FROM "MediaAsset" WHERE id = ${asset.id}::uuid
              AND category = ${asset.category} AND "mimeType" = ${asset.mimeType}
              AND provider = 'local-postgres' AND status <> 'ARCHIVED'
              AND data IS NOT NULL AND (${asset.category} <> 'portrait' OR "consentConfirmed")
            FOR UPDATE
          `;
          if (rows.length !== 1) throw new Error("Invalid editorial asset");
          await tx.contentRevisionMedia.create({
            data: { revisionId: revision.id, mediaId: asset.id },
          });
        }
        const updated = await tx.contentEntry.updateMany({
          where: {
            id: entry.id,
            draftId: entry.draftId,
            publishedId: entry.publishedId,
          },
          data: { draftId: revision.id },
        });
        if (updated.count !== 1) throw new Error("Concurrent update");
        await tx.auditLog.create({
          data: {
            adminId: session.adminId,
            action: "draft.save",
            entityType: domain,
            entityId: entry.id,
          },
        });
        return true;
      }),
    );
  } catch {
    // Preserve the currently published revision on validation or transaction failure.
  }
  redirect(path + (saved ? "?saved=1" : "?error=1"));
}

export async function saveProjectDraft(
  slug: string | null,
  expectedRevision: string | null,
  form: FormData,
) {
  const config = requireLocalAdminConfig();
  if (!(await sameOrigin(config))) redirect("/admin/projects");
  const session = await requireAdmin(config);
  let target = slug;
  let result = "error=1";
  try {
    const content = projectContent.parse(readPayload(form));
    if (content.slug === "new") throw new Error("Reserved project address");
    const verificationNotes =
      z.string().max(6000).parse(form.get("verificationNotes")).trim() || null;
    if (slug && slug !== content.slug)
      throw new Error("The slug is fixed after creation");
    const payload = z.json().parse(JSON.parse(JSON.stringify(content)));
    await withDatabase(config.database, (db) =>
      db.$transaction(async (tx) => {
        const row = slug
          ? await tx.project.findUniqueOrThrow({ where: { slug } })
          : await tx.project.create({
              data: { slug: content.slug, position: content.position ?? 0 },
            });
        if ((row.draftId ?? row.publishedId) !== expectedRevision)
          throw new Error("Concurrent update");
        const revision = await tx.projectRevision.create({
          data: {
            projectId: row.id,
            title: content.title,
            role: content.role,
            summary: content.research.summary,
            externalUrl: content.url,
            lifecycle: content.status,
            seoTitle: content.seoTitle,
            seoDescription: content.seoDescription,
            content: payload ?? {},
            verificationNotes,
          },
        });
        for (const [position, name] of [
          ...new Set(content.research.technologies ?? []),
        ].entries()) {
          const technology = await tx.technology.upsert({
            where: { name },
            update: {},
            create: { name },
          });
          await tx.projectTechnology.create({
            data: {
              revisionId: revision.id,
              technologyId: technology.id,
              position,
            },
          });
        }
        const updated = await tx.project.updateMany({
          where: {
            id: row.id,
            draftId: row.draftId,
            publishedId: row.publishedId,
          },
          data: { draftId: revision.id },
        });
        if (updated.count !== 1) throw new Error("Concurrent update");
        await tx.auditLog.create({
          data: {
            adminId: session.adminId,
            action: slug ? "draft.save" : "project.create",
            entityType: "Project",
            entityId: row.id,
          },
        });
      }),
    );
    target = content.slug;
    result = "saved=1";
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2002"
    )
      result = "duplicate=1";
  }
  redirect("/admin/projects/" + (target ?? "new") + "?" + result);
}
