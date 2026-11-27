import "server-only";
import { siteLocale } from "@/lib/i18n/server";
import { getCopy } from "@/lib/i18n/messages";

export const {
  navigation,
  blog,
  contact,
  approaches,
  services,
  testimonials,
  faq,
  ui,
  sections,
  seo,
  projectAlts,
} = getCopy(siteLocale);
