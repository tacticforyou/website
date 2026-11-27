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
