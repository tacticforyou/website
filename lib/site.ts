import "server-only";
import { siteLocale } from "./i18n/server";
import { localeSettings } from "./i18n/locales";
import { getCopy } from "./i18n/messages";

const { seo } = getCopy(siteLocale);
export const siteName = seo.siteName;
export const siteDescription = seo.homeDescription;

function readSiteUrl(value: string | undefined) {
  if (!value) return undefined;

  if (!process.env.SITE_LOCALE) {
    throw new Error("Set SITE_LOCALE explicitly when setting SITE_URL.");
  }

  const url = new URL(value);
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.pathname !== "/" ||
    url.search ||
    url.hash ||
    url.username ||
    url.password
  ) {
    throw new Error(
      "SITE_URL must be an HTTP or HTTPS origin, such as https://example.com.",
    );
  }

  if (
    Object.values(localeSettings).some(({ origin }) => origin === url.origin) &&
    url.origin !== localeSettings[siteLocale].origin
  ) {
    throw new Error("SITE_URL does not match the domain for SITE_LOCALE.");
  }

  return url;
}

export const siteUrl = readSiteUrl(process.env.SITE_URL);

export function projectPath(slug: string) {
  return `/projects/${slug}`;
}
