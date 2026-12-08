import type { MetadataRoute } from "next";
import { siteEnv } from "@/config/env";

export default function robots(): MetadataRoute.Robots {
  if (!siteEnv.indexable || !siteEnv.origin)
    return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api"] },
    sitemap: new URL("/sitemap.xml", siteEnv.origin).href,
  };
}
