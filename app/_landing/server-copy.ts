import { landing } from "@/lib/content/landing";
import "server-only";
import { siteLocale } from "@/lib/i18n/server";
import { getCopy } from "@/lib/i18n/messages";

export const { navigation, blog, contact, approaches, ui, sections, seo } =
  getCopy(siteLocale);
export const { services, testimonials, faq, featured } = landing;
export const serviceTitles = {
  web: services.web.title,
  brand: services.brand.title,
  ai: services.ai.title,
  content: services.content.title,
};
