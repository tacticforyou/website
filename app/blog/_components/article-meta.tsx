import type { Article } from "@/lib/content/types";
import { siteLocale } from "@/lib/i18n/server";
import { localeSettings } from "@/lib/i18n/locales";
import { blog } from "@/app/_landing/server-copy";

export function ArticleDate({ date }: { date: string }) {
  return (
    <time dateTime={date}>
      {new Intl.DateTimeFormat(localeSettings[siteLocale].numberLocale, {
        dateStyle: "long",
        timeZone: "UTC",
      }).format(new Date(date + "T00:00:00Z"))}
    </time>
  );
}

export function ArticleMeta({ article }: { article: Article }) {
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
