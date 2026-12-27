import type { ReactNode } from "react";
import { getCopy } from "@/lib/i18n/messages";
import { localeSettings, type Locale } from "@/lib/i18n/locales";

export function ArticleDate({
  date,
  locale,
}: {
  date: string;
  locale: Locale;
}) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  return (
    <time dateTime={date}>
      {new Intl.DateTimeFormat(localeSettings[locale].numberLocale, {
        dateStyle: "long",
        timeZone: "UTC",
      }).format(new Date(date + "T00:00:00Z"))}
    </time>
  );
}

export function ArticleMeta({
  locale,
  body,
  date,
}: {
  locale: Locale;
  body: string;
  date: ReactNode;
}) {
  const { blog } = getCopy(locale);
  const minutes = Math.max(1, Math.ceil(body.split(/\s+/u).length / 200));
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm leading-7 text-muted">
      {date}
      <span aria-hidden="true">·</span>
      <span>
        {new Intl.NumberFormat(localeSettings[locale].numberLocale).format(
          minutes,
        )}{" "}
        {blog.readingTime}
      </span>
    </div>
  );
}
