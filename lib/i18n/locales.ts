export const locales = ["fa", "en"] as const;
export type Locale = (typeof locales)[number];

export const localeSettings = {
  fa: {
    direction: "rtl",
    origin: "https://tacticstudio.ir",
    label: "فارسی",
    numberLocale: "fa-IR",
    openGraphLocale: "fa_IR",
  },
  en: {
    direction: "ltr",
    origin: "https://tacticforyou.com",
    label: "English",
    numberLocale: "en",
    openGraphLocale: "en_US",
  },
} as const;

export function parseLocale(value: string | undefined): Locale {
  if (!value) return "fa";
  if (value === "fa" || value === "en") return value;
  throw new Error("SITE_LOCALE must be fa or en.");
}

export function otherLocale(locale: Locale): Locale {
  return locale === "fa" ? "en" : "fa";
}

export function localizedUrl(locale: Locale, path: string) {
  if (!path.startsWith("/") || path.startsWith("//")) {
    throw new Error("A localized URL requires a site-relative path.");
  }
  return new URL(path, localeSettings[locale].origin).href;
}

// These are internal route segments. Only the two canonical hosts are indexable.
export const sites = ["fa", "en", "preview-fa", "preview-en"] as const;
export type Site = (typeof sites)[number];

export function siteForHost(
  host: string | null,
  fallback = process.env.SITE_LOCALE,
): Site {
  const hostname = host?.toLowerCase().replace(/:\d+$/, "");
  for (const locale of locales) {
    if (hostname === new URL(localeSettings[locale].origin).hostname)
      return locale;
  }
  return parseLocale(fallback) === "en" ? "preview-en" : "preview-fa";
}

export function siteSettings(site: string) {
  switch (site) {
    case "fa":
    case "en":
      return {
        siteLocale: site,
        siteUrl: new URL(localeSettings[site].origin),
      } as const;
    case "preview-en":
    case "preview-fa":
      return {
        siteLocale: site === "preview-en" ? "en" : "fa",
        siteUrl: undefined,
      } as const;
    default:
      throw new Error("Unknown internal site.");
  }
}
