import { localAdminConfig } from "./local-auth-config";

export function googleAdminConfig(env = process.env) {
  const origin = "https://mnh.noorulhoda.workers.dev";
  if (
    env.SITE_URL !== origin ||
    env.SITE_INDEXING !== "false" ||
    !env.DATABASE_URL ||
    !env.CMS_GOOGLE_CLIENT_ID ||
    !env.CMS_GOOGLE_CLIENT_SECRET
  )
    return undefined;

  return {
    mode: "google" as const,
    database: env.DATABASE_URL,
    origin,
    secure: true,
    clientId: env.CMS_GOOGLE_CLIENT_ID,
    clientSecret: env.CMS_GOOGLE_CLIENT_SECRET,
  };
}

export function adminConfig() {
  const local = localAdminConfig();
  return local ? { ...local, mode: "local" as const } : googleAdminConfig();
}
