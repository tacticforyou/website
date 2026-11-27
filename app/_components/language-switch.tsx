import { siteLocale } from "@/lib/i18n/server";
import { localizedUrl, localeSettings, otherLocale } from "@/lib/i18n/locales";

export function LanguageSwitch({
  path = "/",
  className = "",
}: {
  path?: string;
  className?: string;
}) {
  const target = otherLocale(siteLocale);
  return (
    <a
      href={localizedUrl(target, path)}
      lang={target}
      hrefLang={target}
      dir={localeSettings[target].direction}
      className={
        "inline-flex min-h-11 items-center rounded-sm px-3 text-sm font-semibold text-studio-focus underline-offset-4 hover:underline " +
        className
      }
    >
      {localeSettings[target].label}
    </a>
  );
}
