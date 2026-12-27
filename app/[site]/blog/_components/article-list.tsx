import { getServerCopy } from "@/app/_landing/server-copy";
import Link from "next/link";
import Image from "next/image";
import type { Article } from "@/lib/content/types";
import { articlePath } from "@/lib/content/article-publication";
import { ArticleDate } from "./article-meta";
import { CollectionGrid } from "@/app/_landing/components/collection-grid";
import { getPublishedArticles } from "@/lib/content/articles";

function articleCards(articles: Article[], compact: boolean) {
  const Heading = compact ? "h3" : "h2";
  return articles.map((article, index) => (
    <Link
      className="story-card group"
      key={article.slug}
      href={articlePath(article.slug)}
      prefetch={true}
    >
      {article.coverImage && (
        <div className="overflow-hidden rounded-(--studio-radius)">
          <Image
            {...article.coverImage}
            loading={!compact && index < 3 ? "eager" : "lazy"}
            sizes="(max-width:640px) 90vw, 32vw"
            className="aspect-4/3 w-full object-cover motion-safe:group-hover:scale-105"
          />
        </div>
      )}
      <div className="px-3">
        <div className="mt-1 mb-4 flex flex-wrap justify-between gap-2 text-base text-studio-sage">
          <span>{article.category}</span>
          <ArticleDate locale={article.locale} date={article.publishedAt} />
        </div>
        <Heading className="text-[clamp(1.2rem,1.3vw,1.5rem)] leading-snug font-bold group-hover:text-studio-focus">
          {article.title}
        </Heading>
        <p className="studio-text mt-2 line-clamp-2">{article.description}</p>
      </div>
      <span className="studio-pill">
        {article.locale === "fa" ? "مطالعه" : "Read article"}
      </span>
    </Link>
  ));
}

export async function getRelatedCards() {
  const { siteLocale } = await getServerCopy();
  const articles = await getPublishedArticles(siteLocale);
  const cards = articleCards(articles, true);
  return articles.map(({ slug }, i) => ({ slug, card: cards[i] }));
}

export async function ArticleList({ articles }: { articles: Article[] }) {
  const { serviceTitles } = await getServerCopy();
  const cards = articleCards(articles, false);
  return (
    <CollectionGrid
      serviceTitles={serviceTitles}
      articles
      items={articles.map((article, index) => ({
        key: article.slug,
        categories: article.services ?? [],
        card: cards[index],
      }))}
    />
  );
}
