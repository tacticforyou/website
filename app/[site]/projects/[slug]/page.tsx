import { siteSettings } from "@/lib/i18n/locales";
import { getServerCopy } from "@/app/_landing/server-copy";
import type { Metadata } from "next";
import Image from "next/image";

import { notFound } from "next/navigation";
import {
  getProjectBySlug,
  getPublishedProjects,
  getPublishedProjectLocales,
} from "@/lib/content/projects";
import { ProjectBody } from "@/app/_components/project-body";
import { imageQuality } from "@/lib/image-quality";
import { projectPath } from "@/lib/site";
import { pageMetadata } from "@/lib/metadata";
import { otherLocale } from "@/lib/i18n/locales";
import { Art } from "@/app/_landing/components/art";
import { DetailHero } from "@/app/_landing/components/collection";
import { Gallery } from "@/app/_landing/components/gallery";

import { projectCards, ProjectRails } from "../project-cards";

type ProjectPageProps = Pick<PageProps<"/[site]/projects/[slug]">, "params">;

export async function generateStaticParams({
  params,
}: {
  params: { site: string };
}) {
  const { siteLocale } = siteSettings(params.site);
  return (await getPublishedProjects(siteLocale)).map(({ slug }) => ({ slug }));
}
export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { siteLocale } = await getServerCopy();
  const { slug } = await params;
  const project = await getProjectBySlug(slug, siteLocale);
  if (!project) notFound();

  const { title, description, coverImage } = project;
  const path = projectPath(project.slug);
  const { src, alt, width, height } = coverImage;
  const image = { url: src, alt, width, height };

  return pageMetadata({
    title,
    description,
    path,
    image,
    absoluteTitle: false,
    availableLocales: await getPublishedProjectLocales(slug),
  });
}

// Keep the previous page visible until the complete prefetched detail is ready.
export default async function ProjectPage({ params }: ProjectPageProps) {
  const { siteLocale, ui, services } = await getServerCopy();
  const { slug } = await params;
  const project = await getProjectBySlug(slug, siteLocale);
  if (!project) notFound();
  const publishedLocales = await getPublishedProjectLocales(slug);

  const fa = siteLocale === "fa";
  const related = (
    await projectCards(await getPublishedProjects(siteLocale))
  ).filter((item) => item.key !== slug);
  const study = project.caseStudy;
  const title = fa ? "گالری تصاویر پروژه" : "Project gallery";
  return (
    <>
      <article>
        <DetailHero
          back="/projects"
          path={
            publishedLocales.includes(otherLocale(siteLocale))
              ? projectPath(slug)
              : "/projects"
          }
          title={project.heading?.name ?? project.title}
          subtitle={project.heading?.type}
          label={
            project.services
              ?.map((key) => services[key].title)
              .join(fa ? "، " : ", ") ?? ui.allProjects
          }
          meta={null}
          cover={
            <Image
              {...project.coverImage}
              loading="eager"
              sizes="(max-width:760px) 90vw, 42vw"
              quality={imageQuality}
            />
          }
        >
          <h2 className="studio-subtitle mt-[calc(81*var(--u))] studio-mobile:mt-8">
            {fa ? "خلاصه پروژه" : "Project summary"}
          </h2>
          <p className="studio-text mt-3">{project.description}</p>
        </DetailHero>
        <div className="studio-shell">
          {project.gallery?.length ? (
            <Gallery wide label={title}>
              {project.gallery.map((img) => (
                <Image
                  key={img.src}
                  {...img}
                  sizes="(max-width:760px) 88vw, 52vw"
                />
              ))}
            </Gallery>
          ) : null}
          {study && (
            <section className="project-study">
              <h2 className="studio-title">
                {fa ? "چالش و راه‌حل" : "Challenge and solution"}
                <span>{fa ? "چه تصمیمی گرفتیم؟" : "What did we decide?"}</span>
              </h2>
              <div className="project-decisions">
                {[
                  [fa ? "چه مشکلی وجود داشت؟" : "Challenge", study.challenge],
                  [fa ? "رویکرد ما" : "Our approach", study.approach],
                  [fa ? "نتیجه" : "Result", study.result],
                ].map(([heading, text], i) => (
                  <div
                    key={heading}
                    className="paper-card"
                    data-active={i === 2}
                  >
                    <span className="paper-texture" aria-hidden="true" />
                    <h3 className="studio-subtitle">
                      {heading}
                      {i === 2 && (
                        <Art name="spark.webp" className="title-badge" />
                      )}
                    </h3>
                    <p>{text}</p>
                    <span
                      className="studio-card-wave"
                      data-tone={i === 0 ? "rose" : undefined}
                    />
                  </div>
                ))}
              </div>
              {study.testimonial && (
                <figure className="sidebar-panel mt-12 max-w-2xl">
                  <figcaption className="font-bold">
                    {study.testimonial.name}
                  </figcaption>
                  <blockquote>{study.testimonial.quote}</blockquote>
                </figure>
              )}
            </section>
          )}
          <div className="blog-prose case-body">
            <ProjectBody body={project.body} />
          </div>
          {project.gallery?.length ? (
            <section>
              <h2 className="studio-title mb-[calc(99*var(--u))]">
                {title}
                <span>
                  {fa
                    ? "ایده‌ای که اجرا شد، و به نتیجه رسید"
                    : "An idea brought to life"}
                </span>
              </h2>
              <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2">
                {[project.coverImage, ...project.gallery].map((img) => (
                  <Image
                    className="case-image"
                    key={img.src}
                    {...img}
                    sizes="(max-width:640px) 90vw, 42vw"
                  />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </article>
      <ProjectRails items={related} related />
    </>
  );
}
