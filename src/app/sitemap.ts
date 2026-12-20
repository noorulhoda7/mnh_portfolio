import type { MetadataRoute } from "next";
import { siteEnv } from "@/config/env";
import { sections } from "@/config/routes";
import { readProjects } from "@/features/cms/public-content";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { origin, indexable } = siteEnv;
  if (!indexable || !origin) return [];
  const projects = await readProjects();
  const paths = [
    "/",
    "/projects",
    ...Object.entries(sections)
      .filter(([, section]) => !("pending" in section))
      .map(([slug]) => "/" + slug),
    ...projects.map(({ slug }) => "/projects/" + slug),
  ];
  return paths.map((path) => ({ url: new URL(path, origin).href }));
}
