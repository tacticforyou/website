import { getServerCopy } from "@/app/_landing/server-copy";
import Image from "next/image";
import Link from "next/link";
import { getPortfolio } from "@/app/_landing/portfolio-projects";
import { Gallery } from "@/app/_landing/components/gallery";
import { projectPath } from "@/lib/site";
import type { Project } from "@/lib/content/types";
import type { ServiceKey } from "@/lib/services";

export async function projectCards(projects: Project[], eager = false) {
  const { portfolioProjects, webPortfolioProjects } = await getPortfolio();
  // Prefer a linked case study, then artwork, then the website poster.
  const seen = new Set(projects.map((project) => project.slug));
  const visuals = [
    ...portfolioProjects,
    ...webPortfolioProjects.map((project) => ({
      ...project,
      image: { src: project.preview.poster, width: 1440, height: 900 },
    })),
  ].filter(({ slug }) => {
    if (seen.has(slug)) return false;
    seen.add(slug);
    return true;
  });
  return [
    ...projects.map((p, i) => ({
      key: p.slug,
      categories: p.services ?? [],
      card: (
        <Link
          href={projectPath(p.slug)}
          prefetch={true}
          className="project-tile"
        >
          <Image
            loading={eager && i < 2 ? "eager" : "lazy"}
            {...p.coverImage}
            sizes="(max-width:640px) 90vw, 42vw"
          />
          <span>{p.heading?.name ?? p.title}</span>
        </Link>
      ),
    })),
    ...visuals.map((p, i) => ({
      key: p.slug,
      categories: p.categories,
      card: (
        <figure className="project-tile" style={{ backgroundColor: p.color }}>
          <Image
            loading={eager && projects.length + i < 2 ? "eager" : "lazy"}
            src={p.image.src}
            alt={p.alt}
            width={p.image.width}
            height={p.image.height}
            sizes="(max-width:640px) 90vw, 42vw"
          />
          <figcaption dir="ltr">{p.name}</figcaption>
        </figure>
      ),
    })),
  ];
}
export async function ProjectRails({
  items,
  related = false,
}: {
  items: Awaited<ReturnType<typeof projectCards>>;
  related?: boolean;
}) {
  const { siteLocale, services } = await getServerCopy();
  const fa = siteLocale === "fa";
  const title = related
    ? fa
      ? "پروژه‌های مرتبط"
      : "Related projects"
    : fa
      ? "نمونه‌کارهای بیشتر"
      : "More work";
  return (
    <section className="studio-shell editorial-section">
      <h2 className="studio-title">
        {title}
        {!related && (
          <span>
            {fa ? "چه خدماتی ارائه می‌دهیم؟" : "Explore our services"}
          </span>
        )}
      </h2>
      {(related ? [null] : (Object.keys(services) as ServiceKey[])).map(
        (key) => {
          const entries = items.filter(
            (i) => !key || i.categories.includes(key),
          );
          if (!entries.length) return null;
          return (
            <div key={key ?? "related"} className="project-rail">
              {key && (
                <h3 className="studio-subtitle">{services[key].title}</h3>
              )}
              <Gallery label={key ? services[key].title : title}>
                {entries.map((item) => (
                  <div key={item.key}>{item.card}</div>
                ))}
              </Gallery>
            </div>
          );
        },
      )}
    </section>
  );
}
