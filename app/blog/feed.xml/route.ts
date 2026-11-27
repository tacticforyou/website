import { notFound } from "next/navigation";
import { getPublishedArticles } from "@/lib/content/articles";
import { articleFeed } from "@/lib/content/article-publication";
import { blogFeedOrigin } from "@/lib/content/blog-site";
import { siteLocale } from "@/lib/i18n/server";
import { siteName } from "@/lib/site";
import { blog } from "@/app/_landing/server-copy";

export async function GET() {
  if (!blogFeedOrigin) notFound();
  const articles = await getPublishedArticles();
  return new Response(
    articleFeed(
      articles,
      blogFeedOrigin,
      `${blog.title} | ${siteName}`,
      blog.description,
      siteLocale,
    ),
    {
      headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
    },
  );
}
