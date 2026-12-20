import type { z } from "zod";
import { sectionSchemas } from "./content-schema";
import type { ContentDomain } from "@/generated/prisma/enums";

export function editorialMedia(
  domain: ContentDomain,
  payload: unknown,
  publishing = false,
) {
  if (domain === "PROFILE") {
    const profile = sectionSchemas.PROFILE.parse(payload);
    return [profile.professionalPortrait, profile.casualPortrait].flatMap(
      (id) => (id ? [{ id, category: "portrait", mimeType: "image/png" }] : []),
    );
  }
  if (domain === "ACHIEVEMENTS") {
    return sectionSchemas.ACHIEVEMENTS.parse(payload).flatMap(
      ({ certificateDocument, certificateReviewed }) => {
        if (!certificateDocument) return [];
        if (publishing && !certificateReviewed)
          throw new Error("Review each certificate before publication");
        return [
          {
            id: certificateDocument,
            category: "certificate",
            mimeType: "application/pdf",
          },
        ];
      },
    );
  }
  return [];
}

export type Achievements = z.output<typeof sectionSchemas.ACHIEVEMENTS>;
