import "server-only";
import { headers } from "next/headers";
import { siteForHost, siteSettings } from "./i18n/locales";

// Route handlers and metadata files do not have access to next/root-params.
export async function getRequestSite() {
  return siteSettings(siteForHost((await headers()).get("host")));
}

export function projectPath(slug: string) {
  return `/projects/${slug}`;
}
