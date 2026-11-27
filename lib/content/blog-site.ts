import "server-only";
import { developmentPorts } from "../i18n/development.mjs";
import { siteLocale } from "../i18n/server";
import { siteUrl } from "../site";

// Local feeds can be inspected without assigning a canonical origin to previews.
export const blogFeedOrigin =
  siteUrl ??
  (process.env.NODE_ENV === "development"
    ? new URL(`http://localhost:${developmentPorts[siteLocale]}`)
    : undefined);
export const blogFeedUrl = blogFeedOrigin
  ? new URL("/blog/feed.xml", blogFeedOrigin).href
  : undefined;
