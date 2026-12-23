import "server-only";
import type { Metadata } from "next";
import { getSite } from "./i18n/server";
import { getCopy } from "./i18n/messages";
import {
  locales,
  localizedUrl,
  localeSettings,
  type Locale,
} from "./i18n/locales";

export function languageAlternates(
  path: string,
  available: readonly Locale[] = locales,
) {
  return Object.fromEntries(
    available.map((locale) => [locale, localizedUrl(locale, path)]),
  );
}

export async function pageMetadata({
  title,
  description,
  path,
  image,
  availableLocales = locales,
  absoluteTitle = true,
}: {
  title: string;
  description: string;
  path: string;
  image: { url: string; alt: string; width: number; height: number };
  availableLocales?: readonly Locale[];
  absoluteTitle?: boolean;
}): Promise<Metadata> {
  const { siteLocale, siteUrl } = await getSite();
  const { siteName } = getCopy(siteLocale).seo;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: siteUrl
      ? {
          canonical: path,
          languages: languageAlternates(path, availableLocales),
        }
      : undefined,
    openGraph: siteUrl
      ? {
          type: "website",
          locale: localeSettings[siteLocale].openGraphLocale,
          alternateLocale: availableLocales
            .filter((locale) => locale !== siteLocale)
            .map((locale) => localeSettings[locale].openGraphLocale),
          siteName,
          title,
          description,
          url: path,
          images: [image],
        }
      : undefined,
    twitter: siteUrl
      ? { card: "summary_large_image", title, description, images: [image] }
      : undefined,
  };
}
