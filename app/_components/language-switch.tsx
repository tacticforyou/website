import { developmentPorts } from "@/lib/i18n/development.mjs";
import { getSite } from "@/lib/i18n/server";
import { localizedUrl, localeSettings, otherLocale } from "@/lib/i18n/locales";

export async function LanguageSwitch({
  path = "/",
  className = "",
}: {
  path?: string;
  className?: string;
}) {
  const { siteLocale, siteUrl } = await getSite();
  const target = otherLocale(siteLocale);
  const productionUrl = localizedUrl(target, path);
  const targetUrl =
    !siteUrl && process.env.NODE_ENV === "development"
      ? new URL(path, `http://localhost:${developmentPorts[target]}`).href
      : productionUrl;
  return (
    <a
      href={targetUrl}
      lang={target}
      hrefLang={target}
      dir={localeSettings[target].direction}
      className={
        "inline-flex min-h-11 items-center rounded-sm px-3 text-sm font-semibold text-studio-focus underline-offset-4 hover:underline " +
        (target === "fa"
          ? "[font-family:var(--font-peyda)] "
          : "[font-family:var(--font-geist)] ") +
        className
      }
    >
      {localeSettings[target].label}
    </a>
  );
}
