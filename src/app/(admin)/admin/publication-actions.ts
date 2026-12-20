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

const targetSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("project"),
    slug: z
      .string()
      .regex(/^[a-z0-9-]+$/)
      .max(100),
  }),
  z.object({
    type: z.literal("section"),
    module: z.string(),
    domain: z.enum(
      Object.keys(sectionSchemas) as [
        keyof typeof sectionSchemas,
        ...(keyof typeof sectionSchemas)[],
      ],
    ),
  }),
]);
const operationSchema = z.enum([
  "publish",
  "unpublish",
  "archive",
  "restore",
  "restore_revision",
]);
type Target = z.infer<typeof targetSchema>;
type Operation = z.infer<typeof operationSchema>;

export async function updatePublication(
  target: Target,
  operation: Operation,
  revisionId: string | null,
  fields: FormData,
) {
  const config = requireLocalAdminConfig();
  const validated = targetSchema.safeParse(target);
  if (
    !validated.success ||
    !operationSchema.safeParse(operation).success ||
    !(await sameOrigin(config))
  )
    redirect("/admin");
  if (
    target.type === "section" &&
    (!Object.hasOwn(editorialSections, target.module) ||
      !(
        editorialSections[target.module as keyof typeof editorialSections]
          .domains as string[]
      ).includes(target.domain))
  )
    redirect("/admin");
  const path =
    target.type === "project"
      ? "/admin/projects/" + target.slug
      : "/admin/" + target.module;
  const session = await requireAdmin(config);
  if (fields.get("confirm") !== "yes") redirect(path + "?error=1");
  let success = false;
  try {
    success = await withDatabase(config.database, (db) =>
      db.$transaction(async (tx) => {
        const project =
          target.type === "project"
            ? await tx.project.findUnique({
                where: { slug: target.slug },
                include: { draft: true, published: true },
              })
            : null;
        const entry =
          target.type === "section"
            ? await tx.contentEntry.findUnique({
                where: { domain_key: { domain: target.domain, key: "main" } },
                include: { draft: true, published: true },
              })
            : null;
        const record = project ?? entry;
        if (!record) return false;
        const where = {
          id: record.id,
          draftId: record.draftId,
          publishedId: record.publishedId,
          status: record.status,
        };
        const data: {
          status?: "DRAFT" | "PUBLISHED" | "ARCHIVED";
          draftId?: string | null;
          publishedId?: string | null;
          publishedAt?: Date;
          position?: number;
        } = {};
        if (operation === "publish") {
          const revision = record.draft ?? record.published;
          if (
            !revision ||
            revision.id !== revisionId ||
            record.status === "ARCHIVED"
          )
            return false;
          if (target.type === "project") {
            const content = projectContent.parse(
              (project?.draft ?? project?.published)?.content,
            );
            data.position = content.position ?? project!.position;
          } else {
            const payload = sectionSchemas[target.domain].parse(
              (entry?.draft ?? entry?.published)?.payload,
            );
            editorialMedia(target.domain, payload, true);
          }
          Object.assign(data, {
            status: "PUBLISHED",
            draftId: null,
            publishedId: revision.id,
            publishedAt: new Date(),
          });
        } else if (operation === "unpublish" && record.status === "PUBLISHED") {
          data.status = "DRAFT";
        } else if (operation === "archive" && record.status !== "ARCHIVED") {
          data.status = "ARCHIVED";
        } else if (operation === "restore" && record.status === "ARCHIVED") {
          data.status = "DRAFT";
        } else if (
          operation === "restore_revision" &&
          revisionId &&
          z.uuid().safeParse(revisionId).success
        ) {
          const revision = project
            ? await tx.projectRevision.findFirst({
                where: { id: revisionId, projectId: record.id },
                select: { id: true },
              })
            : await tx.contentRevision.findFirst({
                where: { id: revisionId, entryId: record.id },
                select: { id: true },
              });
          if (!revision) return false;
          data.draftId = revision.id;
        } else return false;
        const result = project
          ? await tx.project.updateMany({ where, data })
          : await tx.contentEntry.updateMany({ where, data });
        if (result.count !== 1) return false;
        await tx.auditLog.create({
          data: {
            adminId: session.adminId,
            action: "content." + operation,
            entityId: record.id,
            entityType: target.type === "project" ? "Project" : target.domain,
            context: revisionId ? { revisionId } : undefined,
          },
        });
        return true;
      }),
    );
  } catch {
    // Return a neutral error without printing content or database details.
  }
  redirect(path + (success ? "?publication=1" : "?error=1"));
}
