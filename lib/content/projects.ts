import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Locale } from "../i18n/locales";
import { projectRepository } from "./provider";

export type { Project } from "./types";

export async function getPublishedProjects(locale: Locale) {
  "use cache";
  cacheLife("max");
  cacheTag("projects", `projects:${locale}`);
  return projectRepository.getPublishedProjects(locale);
}

export async function getProjectBySlug(slug: string, locale: Locale) {
  "use cache";
  cacheLife("max");
  cacheTag("projects", `projects:${locale}`);
  return projectRepository.getProjectBySlug(slug, locale);
}

export async function getPublishedProjectLocales(slug: string) {
  "use cache";
  cacheLife("max");
  cacheTag("projects");
  return projectRepository.getPublishedProjectLocales(slug);
}
