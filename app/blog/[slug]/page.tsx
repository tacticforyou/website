import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentBody } from "@/app/_components/content-body";
import { blog, ui } from "@/app/_landing/server-copy";
import { getArticleBySlug, getPublishedArticles } from "@/lib/content/articles";
import {
  articleMetadata,
  articleStructuredData,
} from "@/lib/content/article-publication";
import { blogFeedUrl } from "@/lib/content/blog-site";
import { siteName, siteUrl } from "@/lib/site";
import type { Article } from "@/lib/content/types";
import { ArticleDate, ArticleMeta } from "../_components/article-meta";
import { ArticleList } from "../_components/article-list";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) {
    return { title: ui.notFoundTitle, robots: { index: false, follow: false } };
  }
  return articleMetadata(article, siteUrl, blogFeedUrl);
}

async function ArticleDetails({ article }: { article: Article }) {
  const others = (await getPublishedArticles()).filter(
    (item) => item.slug !== article.slug,
  );
  return (
    <>
      <article className="mx-auto max-w-3xl">
        <Link
          href="/blog"
          className="inline-flex min-h-11 items-center rounded-sm text-sm font-semibold text-studio-focus underline-offset-4 hover:underline"
        >
          {blog.allArticles}
        </Link>
        <header className="mt-8 border-b border-border pb-10 md:mt-12">
          <p className="mb-5 text-sm font-semibold text-studio-focus">
            {article.category}
          </p>
          <h1 className="text-4xl leading-snug font-black text-balance md:text-5xl md:leading-snug">
            {article.title}
          </h1>
          <p className="mt-6 text-xl leading-9 text-muted">
            {article.description}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm font-semibold">{blog.editorial}</p>
            <ArticleMeta article={article} />
          </div>
          {article.updatedAt && (
            <p className="mt-3 text-sm text-muted">
              {blog.updated}: <ArticleDate date={article.updatedAt} />
            </p>
          )}
        </header>
        <div className="blog-prose mt-10 md:mt-14">
          <ContentBody body={article.body} />
        </div>
        {siteUrl && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(
                articleStructuredData(article, siteUrl, siteName),
              ).replace(/</g, "\\u003c"),
            }}
          />
        )}
        <aside className="mt-14 rounded-3xl bg-canvas px-6 py-8 md:mt-20 md:p-10">
          <h2 className="text-2xl font-bold">{blog.outro}</h2>
          <p className="mt-3 text-base leading-8 text-muted">
            {blog.outroDescription}
          </p>
          <Link
            href="/#contact"
            className="mt-5 inline-flex min-h-11 items-center rounded-full bg-studio-focus px-6 py-2 text-sm font-semibold text-white motion-safe:transition-transform motion-safe:hover:-translate-y-0.5"
          >
            {blog.contact}
          </Link>
        </aside>
      </article>
      {others.length > 0 && (
        <section className="mt-20 md:mt-28" aria-labelledby="other-articles">
          <h2 id="other-articles" className="mb-8 text-2xl font-bold">
            {blog.next}
          </h2>
          <ArticleList articles={others} compact />
        </section>
      )}
    </>
  );
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) notFound();
  return (
    <main className="mx-auto max-w-6xl px-6 pt-6 md:px-10 md:pt-10">
      <ArticleDetails article={article} />
    </main>
  );
}
