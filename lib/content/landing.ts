import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Locale } from "../i18n/locales";
import { readContentSource } from "./config";
import { parseLanding } from "./providers/markdown-landing";

readContentSource(process.env.CONTENT_SOURCE);
export function getLanding(siteLocale: Locale) {
  return parseLanding(
    readFileSync(
      join(process.cwd(), "content", "landing", siteLocale + ".md"),
      "utf8",
    ),
  );
}
