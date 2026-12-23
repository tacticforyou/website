import { notFound } from "next/navigation";
import { getPublishedArticles } from "@/lib/content/articles";
import { articleFeed } from "@/lib/content/article-publication";
import { blogSite } from "@/lib/content/blog-site";
import { routeSite } from "@/lib/i18n/server";
import { getCopy } from "@/lib/i18n/messages";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/[site]/blog/feed.xml">,
) {
  const { siteLocale, siteUrl } = routeSite((await params).site);
  const { blogFeedOrigin } = blogSite(siteLocale, siteUrl);
  const { seo, blog } = getCopy(siteLocale);
  if (!blogFeedOrigin) notFound();
  const articles = await getPublishedArticles(siteLocale);
  return new Response(
    articleFeed(
      articles,
      blogFeedOrigin,
      `${blog.title} | ${seo.siteName}`,
      blog.description,
      siteLocale,
    ),
    {
      headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
    },
  );
}
