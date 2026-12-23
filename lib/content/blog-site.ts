import "server-only";
import { developmentPorts } from "../i18n/development.mjs";
import type { Locale } from "../i18n/locales";

export function blogSite(siteLocale: Locale, siteUrl: URL | undefined) {
  const blogFeedOrigin =
    siteUrl ??
    (process.env.NODE_ENV === "development"
      ? new URL(`http://localhost:${developmentPorts[siteLocale]}`)
      : undefined);
  const blogFeedUrl = blogFeedOrigin
    ? new URL("/blog/feed.xml", blogFeedOrigin).href
    : undefined;
  return { blogFeedOrigin, blogFeedUrl };
}
