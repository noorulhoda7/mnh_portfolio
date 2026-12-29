import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { withDatabase } from "./database";
import { adminConfig } from "./admin-config";
import { ownerEmail, ownerPassword, verifyPassword } from "./password";

const cookieName = "mnh-admin-session";
const lifetime = 8 * 60 * 60;
const cooldown = 15 * 60 * 1000;
const attempts = 8;
const credentials = z.object({ email: ownerEmail, password: ownerPassword });
type Config = NonNullable<ReturnType<typeof adminConfig>>;

function tokenDigest(value: string | undefined) {
  if (!value || !/^[a-f0-9]{64}$/.test(value)) return undefined;
  return createHash("sha256").update(value).digest("hex");
}

export function requireAdminConfig() {
  const config = adminConfig();
  if (!config) notFound();
  return config;
}

export async function establishGoogleSession(
  config: Extract<Config, { mode: "google" }>,
  subject: string,
  email: string,
) {
  const jar = await cookies();
  const token = randomBytes(32).toString("hex");
  const digest = tokenDigest(token)!;
  const formerDigest = tokenDigest(jar.get("__Host-mnh-admin-session")?.value);
  const now = new Date();
  const allowed = await withDatabase(config.database, (db) =>
    db.$transaction(async (tx) => {
      const identity = await tx.account.findFirst({
        where: {
          provider: "https://accounts.google.com",
          providerSubject: subject,
          admin: { email, disabledAt: null },
        },
        select: { adminId: true },
      });
      if (!identity) return false;
      await tx.session.deleteMany({
        where: {
          adminId: identity.adminId,
          OR: [
            { expiresAt: { lte: now } },
            ...(formerDigest ? [{ tokenDigest: formerDigest }] : []),
          ],
        },
      });
      await tx.session.create({
        data: {
          adminId: identity.adminId,
          tokenDigest: digest,
          expiresAt: new Date(now.getTime() + lifetime * 1000),
        },
      });
      await tx.auditLog.create({
        data: {
          adminId: identity.adminId,
          entityType: "Auth",
          entityId: identity.adminId,
          action: "login.success",
        },
      });
      return true;
    }),
  );
  if (allowed)
    jar.set("__Host-mnh-admin-session", token, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: lifetime,
    });
  return allowed;
}

function sessionCookie(config: Config) {
  return config.mode === "google" ? "__Host-mnh-admin-session" : cookieName;
}

export async function sameOrigin(config: Config) {
  return (await headers()).get("origin") === config.origin;
}

export async function currentAdmin(config: Config) {
  const digest = tokenDigest(
    (await cookies()).get(sessionCookie(config))?.value,
  );
  if (!digest) return null;
  try {
    return await withDatabase(config.database, (db) =>
      db.session.findFirst({
        where: {
          tokenDigest: digest,
          expiresAt: { gt: new Date() },
          admin: { disabledAt: null },
        },
        select: {
          id: true,
          adminId: true,
          expiresAt: true,
          admin: { select: { email: true } },
        },
      }),
    );
  } catch {
    return null;
  }
}

export async function requireAdmin(config: Config) {
  const session = await currentAdmin(config);
  if (!session) redirect("/admin/login");
  return session;
}

export async function establishSession(config: Config, fields: FormData) {
  if (config.mode !== "local") return false;
  const parsed = credentials.safeParse({
    email: fields.get("email"),
    password: fields.get("password"),
  });
  const jar = await cookies();
  const formerDigest = tokenDigest(jar.get(cookieName)?.value);
  const token = randomBytes(32).toString("hex");
  const digest = tokenDigest(token)!;
  const now = new Date();
  const expiresAt = new Date(now.getTime() + lifetime * 1000);

  const allowed = await withDatabase(config.database, async (db) => {
    const [limit] = await db.$queryRaw<{ count: number }[]>`
      INSERT INTO "LoginThrottle" ("key", "count", "expiresAt")
        VALUES ('local-owner', 1, ${new Date(now.getTime() + cooldown)})
      ON CONFLICT ("key") DO UPDATE SET
        "count" = CASE WHEN "LoginThrottle"."expiresAt" <= ${now} THEN 1
                      ELSE LEAST("LoginThrottle"."count" + 1, ${attempts + 1}) END,
        "expiresAt" = CASE WHEN "LoginThrottle"."expiresAt" <= ${now}
                      THEN EXCLUDED."expiresAt" ELSE "LoginThrottle"."expiresAt" END
      RETURNING "count"
    `;
    if (limit.count > attempts) return false;

    const admin = parsed.success
      ? await db.adminUser.findUnique({
          where: { email: parsed.data.email },
          select: { id: true, disabledAt: true, passwordHash: true },
        })
      : null;
    const verified =
      parsed.success &&
      (await verifyPassword(parsed.data.password, admin?.passwordHash));
    if (!admin || admin.disabledAt || !verified) {
      await db.auditLog.create({
        data: {
          entityType: "Auth",
          entityId: "local-owner",
          action: "login.failure",
        },
      });
      return false;
    }
    return db.$transaction(async (tx) => {
      if (formerDigest) {
        await tx.session.deleteMany({
          where: { tokenDigest: formerDigest, adminId: admin.id },
        });
      }
      await tx.session.deleteMany({
        where: { adminId: admin.id, expiresAt: { lte: now } },
      });
      await tx.session.create({
        data: { adminId: admin.id, tokenDigest: digest, expiresAt },
      });
      await tx.auditLog.create({
        data: {
          adminId: admin.id,
          entityType: "Auth",
          entityId: admin.id,
          action: "login.success",
        },
      });
      return true;
    });
  });
  if (allowed) {
    jar.set(cookieName, token, {
      httpOnly: true,
      sameSite: "strict",
      secure: config.secure,
      path: "/admin",
      maxAge: lifetime,
    });
  }
  return allowed;
}

export async function revokeSession(config: Config, all: boolean) {
  const session = await requireAdmin(config);
  await withDatabase(config.database, (db) =>
    db.$transaction(async (tx) => {
      await tx.session.deleteMany({
        where: { adminId: session.adminId, ...(all ? {} : { id: session.id }) },
      });
      await tx.auditLog.create({
        data: {
          adminId: session.adminId,
          entityType: "Auth",
          entityId: session.id,
          action: all ? "session.revoke_all" : "logout",
        },
      });
    }),
  );
  (await cookies()).set(sessionCookie(config), "", {
    httpOnly: true,
    sameSite: "strict",
    secure: config.secure,
    path: config.mode === "google" ? "/" : "/admin",
    maxAge: 0,
  });
}
