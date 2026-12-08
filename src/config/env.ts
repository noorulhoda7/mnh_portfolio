import { z } from "zod";

const httpUrl = z.url({ protocol: /^https?$/ });
const siteOrigin = httpUrl.refine((value) => {
  const url = new URL(value);
  return (
    url.pathname === "/" &&
    !url.search &&
    !url.hash &&
    !url.username &&
    !url.password
  );
});

const siteSchema = z
  .object({
    SITE_URL: siteOrigin.optional(),
    SITE_INDEXING: z.enum(["true", "false"]).default("false"),
  })
  .superRefine((env, ctx) => {
    if (env.SITE_INDEXING === "true" && !env.SITE_URL?.startsWith("https://")) {
      ctx.addIssue({
        code: "custom",
        path: ["SITE_URL"],
        message: "Indexing requires an HTTPS site origin",
      });
    }
  });

export function readSiteEnv(values: Record<string, string | undefined>) {
  const result = siteSchema.safeParse(values);
  if (!result.success) {
    const fields = result.error.issues.map(({ path }) => path.join("."));
    throw new Error(
      "Invalid site configuration: " + [...new Set(fields)].join(", "),
    );
  }
  return {
    origin: result.data.SITE_URL,
    indexable:
      values.NODE_ENV === "production" && result.data.SITE_INDEXING === "true",
  };
}

export const siteEnv = readSiteEnv(process.env);
