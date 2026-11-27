import "server-only";
import { parseLocale } from "./locales";

export const siteLocale = parseLocale(process.env.SITE_LOCALE);
