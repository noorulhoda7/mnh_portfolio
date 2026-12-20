import { withDatabase } from "@/features/cms/database";
import { localDatabase } from "@/features/cms/local-auth-config";
import {
  hashPassword,
  ownerEmail,
  ownerPassword,
} from "@/features/cms/password";

async function main() {
  const url = localDatabase(process.env.DATABASE_URL);
  const email = ownerEmail.safeParse(process.env.CMS_OWNER_EMAIL);
  const password = ownerPassword.safeParse(process.env.CMS_OWNER_PASSWORD);
  delete process.env.CMS_OWNER_PASSWORD;
  if (!url || !email.success || !password.success) {
    console.error(
      "Provide a loopback DATABASE_URL, a valid CMS_OWNER_EMAIL and a 16–128 character CMS_OWNER_PASSWORD.",
    );
    process.exitCode = 1;
    return;
  }
  const passwordHash = await hashPassword(password.data);
  const created = await withDatabase(url, (db) =>
    db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT 1 AS locked FROM pg_advisory_xact_lock(51202407)`;
      if (await tx.adminUser.count()) return false;
      const admin = await tx.adminUser.create({
        data: { email: email.data, passwordHash },
      });
      await tx.auditLog.create({
        data: {
          adminId: admin.id,
          entityType: "AdminUser",
          entityId: admin.id,
          action: "owner.provision",
        },
      });
      return true;
    }),
  );
  if (!created) {
    console.error(
      "An owner record already exists. Provisioning cannot replace it.",
    );
    process.exitCode = 1;
    return;
  }
  console.log("Local owner provisioned.");
}

main().catch(() => {
  console.error(
    "Owner provisioning failed. Check the local database and its migration status.",
  );
  process.exitCode = 1;
});
