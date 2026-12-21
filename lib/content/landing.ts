import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { siteLocale } from "../i18n/server";
import { readContentSource } from "./config";
import { parseLanding } from "./providers/markdown-landing";

readContentSource(process.env.CONTENT_SOURCE);
export const landing = parseLanding(
  readFileSync(
    join(process.cwd(), "content", "landing", siteLocale + ".md"),
    "utf8",
  ),
);
