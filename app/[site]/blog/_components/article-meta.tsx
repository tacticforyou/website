import { getServerCopy } from "@/app/_landing/server-copy";
import type { Article } from "@/lib/content/types";
import { localeSettings } from "@/lib/i18n/locales";

export async function ArticleDate({ date }: { date: string }) {
  const { siteLocale } = await getServerCopy();
  return (
    <time dateTime={date}>
      {new Intl.DateTimeFormat(localeSettings[siteLocale].numberLocale, {
        dateStyle: "long",
        timeZone: "UTC",
      }).format(new Date(date + "T00:00:00Z"))}
    </time>
  );
}

export async function ArticleMeta({ article }: { article: Article }) {
  const { siteLocale, blog } = await getServerCopy();
  const minutes = Math.max(
    1,
    Math.ceil(article.body.value.split(/\s+/u).length / 200),
  );
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm leading-7 text-muted">
      <ArticleDate date={article.publishedAt} />
      <span aria-hidden="true">·</span>
      <span>
        {new Intl.NumberFormat(localeSettings[siteLocale].numberLocale).format(
          minutes,
        )}{" "}
        {blog.readingTime}
      </span>
    </div>
  );
}
