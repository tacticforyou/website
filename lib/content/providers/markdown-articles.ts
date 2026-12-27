import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { parseArticleMarkdown, slugSchema } from "../article-markdown.mjs";
import type { Locale } from "../../i18n/locales";
import type { Article, ArticleRepository } from "../types";

function isMissing(error: unknown) {
  return error instanceof Error && "code" in error && error.code === "ENOENT";
}

async function readRecord(root: string, locale: Locale, filename: string) {
  const path = join(root, locale, filename);
  let source: string;
  try {
    source = await readFile(path, "utf8");
  } catch (error) {
    if (isMissing(error)) return null;
    throw error;
  }

  const article = parseArticleMarkdown(source, path);
  if (`${article.slug}.md` !== filename) {
    throw new Error(`The slug must match the filename in ${path}`);
  }
  return article.sites.includes(locale) ? article : null;
}

// Includes drafts. Only the development editor may present these directly.
export async function readMarkdownArticles(root: string, locale: Locale) {
  let entries;
  try {
    entries = await readdir(join(root, locale), { withFileTypes: true });
  } catch (error) {
    if (isMissing(error)) return [];
    throw error;
  }
  const articles = await Promise.all(
    entries
      .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
      .map((entry) => readRecord(root, locale, entry.name)),
  );
  return articles
    .filter((article) => article !== null)
    .sort(
      (a, b) =>
        b.publishedAt.localeCompare(a.publishedAt) ||
        a.slug.localeCompare(b.slug),
    );
}

export function createMarkdownArticleRepository(
  root: string,
): ArticleRepository {
  function published(
    record: Awaited<ReturnType<typeof readRecord>>,
    locale: Locale,
  ): Article | null {
    if (!record || record.status !== "published") return null;
    const { status: _status, sites: _sites, markdown, ...article } = record;
    if (!markdown) {
      throw new Error(
        `Published articles need a nonempty body: ${join(root, locale, article.slug + ".md")}`,
      );
    }
    return {
      ...article,
      locale,
      body: { format: "markdown", value: markdown },
    };
  }
  return {
    async getArticleBySlug(slug, locale) {
      if (!slugSchema.safeParse(slug).success) return null;
      return published(await readRecord(root, locale, slug + ".md"), locale);
    },
    async getPublishedArticles(locale) {
      const records = await readMarkdownArticles(root, locale);
      return records
        .map((record) => published(record, locale))
        .filter((article) => article !== null);
    },
  };
}
