import { ArticleView } from "../_components/article-view";
import { SiteHeader } from "@/app/_landing/site-header";
import { ArticleSidebar } from "../_components/article-sidebar";
import { siteSettings } from "@/lib/i18n/locales";
import { getServerCopy } from "@/app/_landing/server-copy";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getArticleBySlug, getPublishedArticles } from "@/lib/content/articles";
import {
  articleMetadata,
  articleStructuredData,
} from "@/lib/content/article-publication";
import type { Article } from "@/lib/content/types";
import { getRelatedCards } from "../_components/article-list";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams({
  params,
}: {
  params: { site: string };
}) {
  const { siteLocale } = siteSettings(params.site);
  return (await getPublishedArticles(siteLocale)).map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { siteLocale, siteUrl, blogFeedUrl, ui } = await getServerCopy();
  const { slug } = await params;
  const article = await getArticleBySlug(slug, siteLocale);
  if (!article) {
    return { title: ui.notFoundTitle, robots: { index: false, follow: false } };
  }
  return articleMetadata(article, siteUrl, blogFeedUrl);
}

async function ArticleDetails({ article }: { article: Article }) {
  const { siteUrl, seo } = await getServerCopy();
  return (
    <ArticleView
      article={article}
      navigation={<SiteHeader path="/blog" />}
      sidebar={<ArticleSidebar />}
      related={await getRelatedCards()}
    >
      {siteUrl && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(
              articleStructuredData(article, siteUrl, seo.siteName),
            ).replace(/</g, "\\u003c"),
          }}
        />
      )}
    </ArticleView>
  );
}
// Keep the previous page visible until the complete prefetched detail is ready.
export const instant = false;

export default async function ArticlePage({ params }: Props) {
  const { siteLocale } = await getServerCopy();
  const { slug } = await params;
  const article = await getArticleBySlug(slug, siteLocale);
  if (!article) notFound();
  return <ArticleDetails article={article} />;
}
