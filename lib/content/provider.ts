import "server-only";
import { projectServices } from "../../content/portfolio";
import { join } from "node:path";
import { locales } from "../i18n/locales";
import { readContentSource } from "./config";
import { createMarkdownProjectRepository } from "./providers/markdown";
import { createMarkdownArticleRepository } from "./providers/markdown-articles";
import type { ArticleRepository, ProjectRepository } from "./types";

readContentSource(process.env.CONTENT_SOURCE);

// Both sites will use the same Payload service.
// No CMS package, database, credential, or network request is needed for Markdown.
export const projectRepository: ProjectRepository =
  createMarkdownProjectRepository(
    join(process.cwd(), "content", "projects"),
    locales,
    projectServices,
  );

export const articleRepository: ArticleRepository =
  createMarkdownArticleRepository(join(process.cwd(), "content", "blog"));
