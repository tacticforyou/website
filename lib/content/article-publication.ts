import type { Metadata } from "next";
import type { Article } from "./types";

export const blogIndexPath = "/blog";
export const articlePath = (slug: string) => `${blogIndexPath}/${slug}`;

const shareImage = {
  url: "/images/social/tactic-studio.png",
  width: 1200,
  height: 630,
  alt: "Tactic",
};

/** Article identity is scoped to this publication; there are no language alternates. */
export function articleMetadata(
  article: Article,
  origin: URL | undefined,
  feedUrl: string | undefined,
): Metadata {
  const image = article.coverImage
    ? { ...article.coverImage, url: article.coverImage.src }
    : shareImage;
  const url = origin
    ? new URL(articlePath(article.slug), origin).href
    : undefined;
  return {
    title: article.title,
    description: article.description,
    alternates: {
      ...(url ? { canonical: url } : {}),
      ...(feedUrl ? { types: { "application/rss+xml": feedUrl } } : {}),
    },
    openGraph: url
      ? {
          type: "article",
          title: article.title,
          description: article.description,
          url,
          publishedTime: article.publishedAt,
          ...(article.updatedAt ? { modifiedTime: article.updatedAt } : {}),
          images: [image],
        }
      : undefined,
    twitter: url
      ? {
          card: "summary_large_image",
          title: article.title,
          description: article.description,
          images: [image],
        }
      : undefined,
  };
}

export function articleStructuredData(
  article: Article,
  origin: URL,
  publisher: string,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.description,
    datePublished: article.publishedAt,
    ...(article.updatedAt ? { dateModified: article.updatedAt } : {}),
    inLanguage: article.locale,
    mainEntityOfPage: new URL(articlePath(article.slug), origin).href,
    image: new URL(article.coverImage?.src ?? shareImage.url, origin).href,
    author: { "@type": "Organization", name: publisher },
    publisher: { "@type": "Organization", name: publisher },
  };
}

export function articleSitemapEntries(
  articles: readonly Article[],
  origin: URL,
) {
  return articles.map((article) => ({
    url: new URL(articlePath(article.slug), origin).href,
    lastModified: article.updatedAt ?? article.publishedAt,
  }));
}

function xml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&apos;",
      })[character]!,
  );
}

export function articleFeed(
  articles: readonly Article[],
  origin: URL,
  title: string,
  description: string,
  locale: string,
) {
  const items = articles
    .map((article) => {
      const url = xml(new URL(articlePath(article.slug), origin).href);
      return `<item><title>${xml(article.title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><description>${xml(article.description)}</description><pubDate>${new Date(article.publishedAt + "T00:00:00Z").toUTCString()}</pubDate></item>`;
    })
    .join("");
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${xml(title)}</title><link>${xml(new URL(blogIndexPath, origin).href)}</link><description>${xml(description)}</description><language>${xml(locale)}</language><atom:link href="${xml(new URL("/blog/feed.xml", origin).href)}" rel="self" type="application/rss+xml"/>${items}</channel></rss>`;
}
