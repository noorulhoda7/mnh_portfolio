import { withDatabase } from "@/features/cms/database";
import { ownerEmail } from "@/features/cms/password";

async function main() {
  const url = new URL(process.env.DIRECT_DATABASE_URL ?? "");
  const email = ownerEmail.parse(process.env.CMS_OWNER_EMAIL);
  const subject = process.env.CMS_GOOGLE_OWNER_SUBJECT;
  if (
    !process.argv.includes("--staging") ||
    process.env.SITE_INDEXING !== "false" ||
    url.protocol !== "postgresql:" ||
    url.hostname !== "ep-icy-bar-bi5wamao.c-5.ap-southeast-1.aws.neon.tech" ||
    url.pathname !== "/mnh_staging" ||
    url.username !== "mnh_migrator" ||
    url.searchParams.get("sslmode") !== "verify-full" ||
    !subject ||
    !/^[\x21-\x7e]{1,255}$/.test(subject)
  )
    throw new Error("Invalid staging owner configuration");

  const created = await withDatabase(url.href, (db) =>
    db.$transaction(async (tx) => {
      const [identity] = await tx.$queryRaw<
        { database: string; role: string }[]
      >`
      SELECT current_database() AS database, current_user AS role
    `;
      if (
        identity?.database !== "mnh_staging" ||
        identity.role !== "mnh_migrator"
      )
        throw new Error("Unexpected database identity");
      await tx.$queryRaw`SELECT 1 AS locked FROM pg_advisory_xact_lock(51202407)`;
      const owners = await tx.adminUser.findMany({
        include: { accounts: true },
        take: 2,
      });
      const provider = "https://accounts.google.com";
      if (owners.length) {
        const [owner] = owners;
        if (
          owners.length === 1 &&
          owner.email === email &&
          !owner.disabledAt &&
          !owner.passwordHash &&
          owner.accounts.length === 1 &&
          owner.accounts[0].provider === provider &&
          owner.accounts[0].providerSubject === subject
        )
          return false;
        throw new Error("An owner already exists");
      }
      const admin = await tx.adminUser.create({
        data: {
          email,
          accounts: { create: { provider, providerSubject: subject } },
        },
      });
      await tx.auditLog.create({
        data: {
          adminId: admin.id,
          entityType: "AdminUser",
          entityId: admin.id,
          action: "owner.provision_google",
        },
      });
      return true;
    }),
  );
  console.log(
    created
      ? "Staging Google owner provisioned."
      : "Staging Google owner already provisioned.",
  );
}

main().catch(() => {
  console.error(
    "Staging owner provisioning failed. Verify the dedicated database, credentials and owner identity.",
  );
  process.exitCode = 1;
});
