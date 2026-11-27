import Link from "next/link";
import type { Article } from "@/lib/content/types";
import { articlePath } from "@/lib/content/article-publication";
import { ArticleMeta } from "./article-meta";

export function ArticleList({
  articles,
  compact = false,
}: {
  articles: Article[];
  compact?: boolean;
}) {
  const Heading = compact ? "h3" : "h2";
  return (
    <ul className="divide-y divide-border border-y border-border">
      {articles.map((article) => (
        <li key={article.slug}>
          <Link
            href={articlePath(article.slug)}
            className="group grid gap-5 rounded-sm py-8 md:grid-cols-[8rem_1fr_2rem] md:gap-8 md:py-10"
          >
            <span className="pt-1 text-sm font-semibold text-studio-focus">
              {article.category}
            </span>
            <div>
              <Heading
                className={
                  (compact ? "text-xl md:text-2xl" : "text-2xl md:text-3xl") +
                  " leading-relaxed font-bold text-balance underline-offset-8 group-hover:underline"
                }
              >
                {article.title}
              </Heading>
              {!compact && (
                <p className="mt-3 max-w-2xl text-base leading-8 text-pretty text-muted">
                  {article.description}
                </p>
              )}
              <div className="mt-4">
                <ArticleMeta article={article} />
              </div>
            </div>
            <span
              aria-hidden="true"
              className="hidden self-start pt-1 text-2xl text-studio-focus motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 md:block rtl:-scale-x-100"
            >
              ↗
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
