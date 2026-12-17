import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { getPublishedProjects } from "@/lib/projects";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/projects", "/about"].map((path) => ({
    url: `${site.url}${path}`,
    changeFrequency: "monthly" as const,
    priority: path === "" ? 1 : 0.8,
  }));
  const projects = getPublishedProjects().map((p) => ({
    url: `${site.url}/projects/${p.slug}`,
    changeFrequency: "monthly" as const,
    priority: p.featured ? 0.8 : 0.6,
  }));
  return [...pages, ...projects];
}
