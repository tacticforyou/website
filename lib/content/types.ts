import type { Locale } from "../i18n/locales";

export type ContentSource = "markdown" | "sanity" | "payload";

export type ProjectImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

// Add native rich-text formats when their provider and renderer ship together.
export type ContentBody = { format: "markdown"; value: string };
export type ProjectBody = ContentBody;

export type Project = {
  title: string;
  heading?: { name: string; type: string };
  slug: string;
  description: string;
  coverImage: ProjectImage;
  gallery?: ProjectImage[];
  caseStudy?: {
    challenge: string;
    approach: string;
    result: string;
    testimonial?: { name: string; quote: string };
  };
  services?: import("../services").ServiceKey[];
  body: ProjectBody;
};

/** Public, validated, published content only. Provider records stay behind this boundary. */
export interface ProjectRepository {
  getPublishedProjects(locale: Locale): Promise<Project[]>;
  getProjectBySlug(slug: string, locale: Locale): Promise<Project | null>;
  // Publication metadata is separate from fetching another language's full content.
  getPublishedProjectLocales(slug: string): Promise<Locale[]>;
}

export type Article = {
  locale: Locale;
  slug: string;
  title: string;
  description: string;
  category: string;
  services?: import("../services").ServiceKey[];
  coverImage?: ProjectImage;
  publishedAt: string;
  updatedAt?: string;
  body: ContentBody;
};

/** Independent publications. A matching slug never establishes a translation. */
export interface ArticleRepository {
  getPublishedArticles(locale: Locale): Promise<Article[]>;
  getArticleBySlug(slug: string, locale: Locale): Promise<Article | null>;
}
