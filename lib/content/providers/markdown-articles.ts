import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { VFile } from "vfile";
import { matter } from "vfile-matter";
import { z } from "zod";
import type { Locale } from "../../i18n/locales";
import type { Article, ArticleRepository } from "../types";

const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const text = z.string().trim().min(1);
const frontMatterSchema = z
  .strictObject({
    slug: slugSchema,
    title: text,
    description: text,
    category: text,
    services: z.array(z.enum(["web", "brand", "ai", "content"])).optional(),
    coverImage: z
      .strictObject({
        src: z.string().regex(/^\/images\/blog\/[a-z0-9-]+\.webp$/),
        alt: text,
        width: z.number().int().positive(),
        height: z.number().int().positive(),
      })
      .optional(),
    sites: z
      .array(z.enum(["fa", "en"]))
      .min(1)
      .refine(
        (sites) => new Set(sites).size === sites.length,
        "Repeated publication site",
      ),
    status: z.enum(["draft", "published"]),
    publishedAt: z.iso.date(),
    updatedAt: z.iso.date().optional(),
  })
  .refine(
    ({ publishedAt, updatedAt }) => !updatedAt || updatedAt >= publishedAt,
    {
      message: "updatedAt must not precede publishedAt.",
    },
  );

function isMissing(error: unknown) {
  return error instanceof Error && "code" in error && error.code === "ENOENT";
}

export function createMarkdownArticleRepository(
  root: string,
): ArticleRepository {
  async function readArticle(
    filename: string,
    locale: Locale,
  ): Promise<Article | null> {
    const path = join(root, locale, filename);
    let source: string;
    try {
      source = await readFile(path, "utf8");
    } catch (error) {
      if (isMissing(error)) return null;
      throw error;
    }
    const file = new VFile({ path, value: source });
    try {
      matter(file, { strip: true });
    } catch (cause) {
      throw new Error(`Invalid YAML in ${path}`, { cause });
    }
    const result = frontMatterSchema.safeParse(file.data.matter);
    if (!result.success) {
      throw new Error(
        `Invalid article front matter in ${path}\n${z.prettifyError(result.error)}`,
      );
    }
    const { status, sites, ...article } = result.data;
    if (`${article.slug}.md` !== filename) {
      throw new Error(`The slug must match the filename in ${path}`);
    }
    if (status !== "published" || !sites.includes(locale)) return null;
    const body = file.toString().trim();
    if (!body) {
      throw new Error(`Published articles need a nonempty body: ${path}`);
    }
    return { ...article, locale, body: { format: "markdown", value: body } };
  }

  return {
    async getArticleBySlug(slug, locale) {
      if (!slugSchema.safeParse(slug).success) return null;
      return readArticle(`${slug}.md`, locale);
    },
    async getPublishedArticles(locale) {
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
          .map((entry) => readArticle(entry.name, locale)),
      );
      return articles
        .filter((article) => article !== null)
        .sort(
          (a, b) =>
            b.publishedAt.localeCompare(a.publishedAt) ||
            a.slug.localeCompare(b.slug),
        );
    },
  };
}
