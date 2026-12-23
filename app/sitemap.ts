import { serviceKeys, servicePath } from "@/lib/services";
import type { MetadataRoute } from "next";
import {
  getPublishedProjects,
  getPublishedProjectLocales,
} from "@/lib/content/projects";
import { projectPath, getRequestSite } from "@/lib/site";
import { languageAlternates } from "@/lib/metadata";
import { getPublishedArticles } from "@/lib/content/articles";
import { articleSitemapEntries } from "@/lib/content/article-publication";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { siteUrl, siteLocale } = await getRequestSite();
  if (!siteUrl) return [];

  const [projects, articles] = await Promise.all([
    getPublishedProjects(siteLocale),
    getPublishedArticles(siteLocale),
  ]);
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
    ...serviceKeys.map((key) => ({
      url: new URL(servicePath(key), siteUrl).href,
      alternates: { languages: languageAlternates(servicePath(key)) },
    })),
    ...projectEntries,
    { url: new URL("/blog", siteUrl).href },
    ...articleSitemapEntries(articles, siteUrl),
  ];
}
