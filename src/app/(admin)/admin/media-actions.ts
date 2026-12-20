"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { z } from "zod";
import { withDatabase } from "@/features/cms/database";
import {
  requireAdmin,
  requireLocalAdminConfig,
  sameOrigin,
} from "@/features/cms/local-auth";
import { inspectMedia } from "@/features/cms/media";

const uploadFields = z.object({
  category: z.enum([
    "portrait",
    "personal",
    "travel",
    "certificate",
    "resume",
    "gallery",
  ]),
  label: z.string().trim().max(180),
  altText: z.string().trim().max(500),
  consent: z.boolean(),
});

export async function uploadMedia(resume: boolean, form: FormData) {
  const config = requireLocalAdminConfig();
  if (!(await sameOrigin(config))) redirect("/admin");
  const session = await requireAdmin(config);
  const path = resume ? "/admin/resume" : "/admin/media";
  let success = false;
  try {
    const file = form.get("file");
    if (!(file instanceof File)) throw new Error("Select a file");
    const fields = uploadFields.parse({
      category: resume ? "resume" : form.get("category"),
      label: form.get("label"),
      altText: resume ? "" : form.get("altText"),
      consent: form.get("consent") === "yes",
    });
    const verified = await inspectMedia(file);
    const document = verified.mimeType === "application/pdf";
    if (document !== ["resume", "certificate"].includes(fields.category))
      throw new Error("File type does not match its category");
    if (
      (fields.category === "resume" && !fields.label) ||
      (!document && !fields.altText)
    )
      throw new Error("Missing required media information");
    await withDatabase(config.database, (db) =>
      db.$transaction(async (tx) => {
        const asset = await tx.mediaAsset.create({
          data: {
            provider: "local-postgres",
            assetKey: randomUUID(),
            category: fields.category,
            ...verified,
            byteSize: verified.data.length,
            caption: fields.label || null,
            altText: fields.altText || null,
            consentConfirmed: fields.consent,
          },
          select: { id: true },
        });
        if (resume)
          await tx.resumeVersion.create({
            data: { mediaId: asset.id, name: fields.label },
          });
        await tx.auditLog.create({
          data: {
            adminId: session.adminId,
            entityType: "MediaAsset",
            entityId: asset.id,
            action: "media.upload",
          },
        });
      }),
    );
    success = true;
  } catch {
    // Share no file data or internal identifiers in errors.
  }
  redirect(path + (success ? "?media=1" : "?uploadError=1"));
}

export async function setResumeActive(
  id: string,
  active: boolean,
  form: FormData,
) {
  const config = requireLocalAdminConfig();
  if (!(await sameOrigin(config))) redirect("/admin");
  const session = await requireAdmin(config);
  let success = false;
  if (form.get("confirm") === "yes" && z.uuid().safeParse(id).success) {
    try {
      success = await withDatabase(config.database, (db) =>
        db.$transaction(async (tx) => {
          await tx.$queryRaw`SELECT 1 AS locked FROM pg_advisory_xact_lock(51202408)`;
          const resume = await tx.resumeVersion.findUnique({
            where: { id },
            include: { media: { select: { status: true } } },
          });
          if (!resume || resume.media.status === "ARCHIVED") return false;
          const previous = await tx.resumeVersion.findFirst({
            where: { active: true },
            select: { id: true, mediaId: true },
          });
          const now = new Date();
          if (previous && (active || previous.id === id)) {
            await tx.resumeVersion.update({
              where: { id: previous.id },
              data: { active: false },
            });
            await tx.mediaAsset.update({
              where: { id: previous.mediaId },
              data: { status: "DRAFT", publishedAt: null },
            });
          }
          if (active) {
            await tx.resumeVersion.update({
              where: { id },
              data: { active: true, approvedAt: resume.approvedAt ?? now },
            });
            await tx.mediaAsset.update({
              where: { id: resume.mediaId },
              data: { status: "PUBLISHED", publishedAt: now },
            });
          }
          await tx.auditLog.create({
            data: {
              adminId: session.adminId,
              entityType: "ResumeVersion",
              entityId: id,
              action: active ? "resume.publish" : "resume.unpublish",
            },
          });
          return true;
        }),
      );
    } catch {
      // A failed replacement rolls back to the previous approved version.
    }
  }
  redirect("/admin/resume" + (success ? "?media=1" : "?error=1"));
}

export async function archiveMedia(id: string, form: FormData) {
  const config = requireLocalAdminConfig();
  if (!(await sameOrigin(config))) redirect("/admin");
  const session = await requireAdmin(config);
  let success = false;
  if (form.get("confirm") === "yes" && z.uuid().safeParse(id).success) {
    try {
      success = await withDatabase(config.database, (db) =>
        db.$transaction(async (tx) => {
          await tx.$queryRaw`SELECT id FROM "MediaAsset" WHERE id = ${id}::uuid FOR UPDATE`;
          const result = await tx.mediaAsset.updateMany({
            where: {
              id,
              status: "DRAFT",
              projectUses: { none: {} },
              resumes: { none: {} },
              editorialUses: { none: {} },
            },
            data: { status: "ARCHIVED", data: null },
          });
          if (!result.count) return false;
          await tx.auditLog.create({
            data: {
              adminId: session.adminId,
              entityId: id,
              entityType: "MediaAsset",
              action: "media.delete",
            },
          });
          return true;
        }),
      );
    } catch {
      // Report the mutation as unsuccessful.
    }
  }
  redirect("/admin/media" + (success ? "?media=1" : "?error=1"));
}
