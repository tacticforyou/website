import "server-only";
import { site } from "next/root-params";
import { notFound } from "next/navigation";
import { sites, siteSettings } from "./locales";

export function routeSite(segment: string) {
  if (!sites.some((value) => value === segment)) notFound();
  return siteSettings(segment);
}

export async function getSite() {
  return routeSite(await site());
}
