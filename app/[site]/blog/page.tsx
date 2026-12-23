import { getServerCopy } from "@/app/_landing/server-copy";
import { CollectionHero } from "@/app/_landing/components/collection";
import type { Metadata } from "next";
import { getPublishedArticles } from "@/lib/content/articles";
import { pageMetadata } from "@/lib/metadata";
import { ArticleList } from "./_components/article-list";

export async function generateMetadata(): Promise<Metadata> {
  const { blog, seo, siteUrl, blogFeedUrl } = await getServerCopy();
  return {
    ...(await pageMetadata({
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
    })),
    alternates: {
      canonical: siteUrl ? new URL("/blog", siteUrl).href : undefined,
      types: blogFeedUrl ? { "application/rss+xml": blogFeedUrl } : undefined,
    },
  };
}
export default async function BlogPage() {
  const { blog, siteLocale } = await getServerCopy();
  const articles = await getPublishedArticles(siteLocale);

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
