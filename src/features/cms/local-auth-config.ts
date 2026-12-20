const loopback = new Set(["localhost", "127.0.0.1", "[::1]"]);

export function localDatabase(value: string | undefined) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (
      ["postgresql:", "postgres:"].includes(url.protocol) &&
      loopback.has(url.hostname)
    ) {
      return value;
    }
  } catch {
    return undefined;
  }
}

export function localAdminConfig(env = process.env) {
  const database = localDatabase(env.DATABASE_URL);
  if (!database || !env.CMS_LOCAL_ADMIN_ORIGIN) return undefined;
  try {
    const origin = new URL(env.CMS_LOCAL_ADMIN_ORIGIN);
    if (
      !["http:", "https:"].includes(origin.protocol) ||
      !loopback.has(origin.hostname) ||
      origin.origin !== env.CMS_LOCAL_ADMIN_ORIGIN
    )
      return undefined;
    return {
      database,
      origin: origin.origin,
      secure: origin.protocol === "https:",
    };
  } catch {
    return undefined;
  }
}
