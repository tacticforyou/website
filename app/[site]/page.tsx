import { getServerCopy } from "@/app/_landing/server-copy";
import type { Metadata } from "next";
import { LandingPage } from "@/app/_landing/landing";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getServerCopy();
  return pageMetadata({
    title: seo.homeTitle,
    description: seo.homeDescription,
    path: "/",
    image: {
      url: "/images/social/tactic-studio.png",
      width: 1200,
      height: 630,
      alt: seo.socialAlt,
    },
  });
}
export default LandingPage;
