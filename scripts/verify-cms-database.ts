import assert from "node:assert/strict";
import { withDatabase } from "@/features/cms/database";

const url = requireLocalTestDatabase(process.env.DATABASE_URL);

function requireLocalTestDatabase(value: string | undefined) {
  if (!value)
    throw new Error("Set DATABASE_URL for the disposable test database");
  const address = new URL(value);
  if (
    !["postgresql:", "postgres:"].includes(address.protocol) ||
    !["localhost", "127.0.0.1", "[::1]"].includes(address.hostname) ||
    address.pathname !== "/mnh_test"
  ) {
    throw new Error("Use a local disposable database named mnh_test");
  }
  return value;
}

async function main() {
  await withDatabase(url, async (db) => {
    assert.equal(
      await db.project.count({ where: { status: "PUBLISHED" } }),
      10,
    );
    assert.equal(await db.projectRevision.count(), 10);
    assert.equal(
      await db.contentEntry.count({ where: { status: "PUBLISHED" } }),
      14,
    );
    assert.equal(await db.contentRevision.count(), 14);
    assert.equal(await db.adminUser.count(), 0);
    assert.equal(await db.mediaAsset.count(), 0);
    assert.equal(await db.resumeVersion.count(), 0);

    const first = await db.project.findUniqueOrThrow({
      where: { slug: "petbasket" },
      include: { published: true },
    });
    const second = await db.project.findUniqueOrThrow({
      where: { slug: "janvritt" },
      select: { publishedId: true },
    });
    assert.equal(first.published?.title, "PetBasket");
    assert.equal(first.published?.role, "Flutter Developer Intern");
    assert.equal(first.published?.externalUrl, "https://petbasket.in/");
    assert(second.publishedId);
    await assert.rejects(
      db.project.update({
        where: { id: first.id },
        data: { publishedId: second.publishedId },
      }),
      { code: "P2003" },
    );
    await assert.rejects(
      db.project.update({
        where: { id: first.id },
        data: { publishedId: null },
      }),
    );
    const rollback = new Error("End test transaction");
    await assert.rejects(
      db.$transaction(async (tx) => {
        const draft = await tx.projectRevision.create({
          data: {
            projectId: first.id,
            title: "Test revision",
            role: first.published!.role,
            lifecycle: "Draft",
          },
        });
        await tx.project.update({
          where: { id: first.id },
          data: { draftId: draft.id },
        });
        const result = await tx.project.findUniqueOrThrow({
          where: { id: first.id },
          include: { draft: true, published: true },
        });
        assert.equal(result.draft?.title, "Test revision");
        assert.equal(result.published?.title, "PetBasket");
        throw rollback;
      }),
      (error) => error === rollback,
    );
  });
  console.log(
    "Seed counts, public project facts, revision ownership, publication constraints and draft isolation passed.",
  );
}

main().catch(() => {
  console.error("CMS database verification failed.");
  process.exitCode = 1;
});
