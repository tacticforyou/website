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
  return (
    <main className="mx-auto max-w-6xl px-6 md:px-10">
      <header className="my-6 rounded-[2rem] bg-canvas px-6 py-10 sm:px-10 md:my-10 md:px-14 md:py-16">
        <p className="mb-5 text-sm font-semibold text-studio-focus">
          {blog.title}
        </p>
        <h1 className="max-w-3xl text-4xl leading-snug font-black text-balance md:text-6xl md:leading-tight">
          {blog.heading}
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-9 text-pretty text-muted">
          {blog.description}
        </p>
      </header>
      <div className="mt-12 md:mt-16">
        {articles.length ? (
          <ArticleList articles={articles} />
        ) : (
          <p className="py-12 text-lg text-muted">{blog.empty}</p>
        )}
      </div>
    </main>
  );
}
