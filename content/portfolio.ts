import type { Locale } from "../lib/i18n/locales";
import type { ServiceKey } from "../lib/services";

type Listing = {
  sites: [Locale, ...Locale[]];
  services: [ServiceKey, ...ServiceKey[]];
};

// One entry per client project, shared by every language and presentation.
const both: Listing["sites"] = ["fa", "en"];
export const portfolio = {
  prevaisor: { sites: both, services: ["brand"] },
  doshi: { sites: both, services: ["brand"] },
  radian: { sites: both, services: ["brand"] },
  uninect: { sites: both, services: ["brand"] },
  north: { sites: both, services: ["brand"] },
  milan: { sites: both, services: ["brand", "web"] },
  puressis: { sites: both, services: ["brand"] },
  "social-puppy": { sites: both, services: ["web", "brand", "content"] },
  feronex: { sites: both, services: ["brand", "web"] },
  inshopa: { sites: ["fa"], services: ["web", "content"] },
  "joseph-law": { sites: both, services: ["web"] },
} satisfies Record<string, Listing>;

export type PortfolioSlug = keyof typeof portfolio;

export function projectServices(
  slug: string,
  locale: Locale,
): ServiceKey[] | null {
  if (!Object.hasOwn(portfolio, slug)) {
    throw new Error(`Missing portfolio entry for ${slug}`);
  }
  const entry: Listing = portfolio[slug as PortfolioSlug];
  return entry.sites.includes(locale) ? entry.services : null;
}

export function projectsForSite<T extends { slug: PortfolioSlug }>(
  projects: readonly T[],
  locale: Locale,
  service?: ServiceKey,
) {
  return projects.flatMap((project) => {
    const categories = projectServices(project.slug, locale);
    if (!categories || (service && !categories.includes(service))) return [];
    return [{ ...project, categories }];
  });
}
