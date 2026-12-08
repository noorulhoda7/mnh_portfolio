import type { Metadata } from "next";
import { siteEnv } from "./env";

export function pageMetadata(
  title: string,
  description: string,
  path: string,
  indexable = true,
): Metadata {
  const url = siteEnv.origin ? new URL(path, siteEnv.origin) : undefined;
  const allowed = indexable && siteEnv.indexable;
  return {
    title,
    description,
    alternates: url ? { canonical: url } : undefined,
    openGraph: {
      title,
      description,
      url,
      type: "website",
      siteName: "MNH — Beyond Conventional",
    },
    twitter: { card: "summary", title, description },
    robots: { index: allowed, follow: allowed },
  };
}
