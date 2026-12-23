import "server-only";
import { cache } from "react";
import { getLanding } from "@/lib/content/landing";
import { blogSite } from "@/lib/content/blog-site";
import { getSite } from "@/lib/i18n/server";
import { getCopy } from "@/lib/i18n/messages";

export const getServerCopy = cache(async () => {
  const { siteLocale, siteUrl } = await getSite();
  const landing = getLanding(siteLocale);
  const { services } = landing;
  return {
    ...getCopy(siteLocale),
    ...landing,
    siteLocale,
    siteUrl,
    ...blogSite(siteLocale, siteUrl),
    serviceTitles: {
      web: services.web.title,
      brand: services.brand.title,
      ai: services.ai.title,
      content: services.content.title,
    },
  };
});
