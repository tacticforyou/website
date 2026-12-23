import type { MetadataRoute } from "next";
import { getRequestSite } from "@/lib/site";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { siteUrl } = await getRequestSite();
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: siteUrl ? new URL("/sitemap.xml", siteUrl).href : undefined,
  };
}
