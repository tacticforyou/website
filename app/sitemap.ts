import type { MetadataRoute } from "next";
import {
  getPublishedProjects,
  getPublishedProjectLocales,
} from "@/lib/content/projects";
import { projectPath, siteUrl } from "@/lib/site";
import { languageAlternates } from "@/lib/metadata";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!siteUrl) return [];

  const projects = await getPublishedProjects();
  const projectEntries = await Promise.all(
    projects.map(async ({ slug }) => ({
      url: new URL(projectPath(slug), siteUrl).href,
      alternates: {
        languages: languageAlternates(
          projectPath(slug),
          await getPublishedProjectLocales(slug),
        ),
      },
    })),
  );
  return [
    { url: siteUrl.origin, alternates: { languages: languageAlternates("/") } },
    {
      url: new URL("/projects", siteUrl).href,
      alternates: { languages: languageAlternates("/projects") },
    },
    ...projectEntries,
  ];
}
