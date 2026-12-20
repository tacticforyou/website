import { siteLocale } from "@/lib/i18n/server";
import { CollectionHero } from "../_landing/components/collection";
import type { Metadata } from "next";
import { blog, seo } from "@/app/_landing/server-copy";
import { getPublishedArticles } from "@/lib/content/articles";
import { blogFeedUrl } from "@/lib/content/blog-site";
import { pageMetadata } from "@/lib/metadata";
import { siteUrl } from "@/lib/site";
import { ArticleList } from "./_components/article-list";

export const metadata: Metadata = {
  ...pageMetadata({
    title: blog.title,
    description: blog.description,
    path: "/blog",
    image: {
      url: "/images/social/tactic-studio.png",
      alt: seo.socialAlt,
      width: 1200,
      height: 630,
    },
    absoluteTitle: false,
    availableLocales: [],
  }),
  alternates: {
    canonical: siteUrl ? new URL("/blog", siteUrl).href : undefined,
    types: blogFeedUrl ? { "application/rss+xml": blogFeedUrl } : undefined,
  },
};

export default async function BlogPage() {
  const articles = await getPublishedArticles();

  const fa = siteLocale === "fa";
  return (
    <>
      <CollectionHero
        path="/blog"
        title={fa ? "بلاگ تاکتیک" : blog.title}
        subtitle={fa ? "نوشته‌هایی درباره طراحی، برند و محتوا" : blog.heading}
        description={blog.description}
      />
      {articles.length ? (
        <ArticleList articles={articles} />
      ) : (
        <p className="studio-shell editorial-section">{blog.empty}</p>
      )}
    </>
  );
}
