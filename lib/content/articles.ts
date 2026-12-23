import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Locale } from "../i18n/locales";
import { articleRepository } from "./provider";

export type { Article } from "./types";

export async function getPublishedArticles(locale: Locale) {
  "use cache";
  cacheLife("max");
  cacheTag("articles", `articles:${locale}`);
  return articleRepository.getPublishedArticles(locale);
}

export async function getArticleBySlug(slug: string, locale: Locale) {
  "use cache";
  cacheLife("max");
  cacheTag("articles", `articles:${locale}`, `article:${locale}:${slug}`);
  return articleRepository.getArticleBySlug(slug, locale);
}
