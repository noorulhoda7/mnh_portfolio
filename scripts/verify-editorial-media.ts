import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { withDatabase } from "@/features/cms/database";
import { localAdminConfig } from "@/features/cms/local-auth-config";
import { editorialMedia } from "@/features/cms/editorial-media";
import { inspectMedia } from "@/features/cms/media";

const config = localAdminConfig();
if (!config || new URL(config.database).pathname !== "/mnh_test")
  throw new Error("Use a disposable loopback mnh_test database");

async function main({ database, origin }: NonNullable<typeof config>) {
  const image = new File(
    [
      Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAADUlEQVQImWPwMEz6DwADewHbE6iLygAAAABJRU5ErkJggg==",
        "base64",
      ),
    ],
    "fixture.png",
    { type: "image/png" },
  );
  const pdf = new File(["%PDF-1.4\n%%EOF\n"], "fixture.pdf", {
    type: "application/pdf",
  });
  await withDatabase(database, async (db) => {
    for (const [domain, category, file] of [
      ["PROFILE", "portrait", image],
      ["ACHIEVEMENTS", "certificate", pdf],
    ] as const) {
      const entry = await db.contentEntry.findUniqueOrThrow({
        where: { domain_key: { domain, key: "main" } },
        include: { published: true },
      });
      const asset = await db.mediaAsset.create({
        data: {
          category,
          provider: "local-postgres",
          assetKey: randomUUID(),
          ...(await inspectMedia(file)),
          altText: "Synthetic portrait",
          consentConfirmed: true,
        },
      });
      const url = origin + "/documents/editorial/" + asset.id;
      const source = entry.published?.payload;
      const achievement = {
        title: "Synthetic award",
        issuer: "Test organization",
        kind: "TRAINING",
        description: "Test fixture",
        certificateDocument: asset.id,
        certificateReviewed: true,
      };
      const payload =
        domain === "PROFILE" &&
        source &&
        typeof source === "object" &&
        !Array.isArray(source)
          ? { ...source, professionalPortrait: asset.id }
          : [achievement];
      if (domain === "ACHIEVEMENTS")
        assert.throws(() =>
          editorialMedia(
            domain,
            [{ ...achievement, certificateReviewed: false }],
            true,
          ),
        );
      assert.equal(editorialMedia(domain, payload, true)[0].id, asset.id);
      const draft = await db.contentRevision.create({
        data: {
          entryId: entry.id,
          payload,
          media: { create: { mediaId: asset.id } },
        },
      });
      await db.contentEntry.update({
        where: { id: entry.id },
        data: { draftId: draft.id },
      });
      assert.equal((await fetch(url)).status, 404);
      assert.equal(
        (await fetch(origin + "/admin/files/" + asset.id)).status,
        401,
      );
      await db.contentEntry.update({
        where: { id: entry.id },
        data: { publishedId: draft.id, draftId: null },
      });
      const live = await fetch(url);
      assert.equal(live.status, 200);
      assert.equal(live.headers.get("cache-control"), "no-store");
      assert.equal(live.headers.get("content-type"), asset.mimeType);
      if (category === "certificate")
        assert.match(
          live.headers.get("content-disposition") ?? "",
          /^attachment/,
        );
      const page = await fetch(
        origin + (domain === "PROFILE" ? "/about" : "/recruiter"),
      );
      assert.match(
        await page.text(),
        new RegExp("/documents/editorial/" + asset.id),
      );
      await db.contentEntry.update({
        where: { id: entry.id },
        data: { publishedId: entry.publishedId, draftId: null },
      });
      assert.equal((await fetch(url)).status, 404);
    }
  });
  console.log(
    "Portrait and certificate draft isolation, published rendering, revocation and private delivery passed.",
  );
}

main(config).catch((error: unknown) => {
  console.error(
    error instanceof Error
      ? error.message
      : "Editorial media verification failed",
  );
  process.exitCode = 1;
});
