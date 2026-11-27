import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  getProjectBySlug,
  getPublishedProjectLocales,
} from "@/lib/content/projects";
import { ProjectBody } from "@/app/_components/project-body";
import { imageQuality } from "@/lib/image-quality";
import { projectPath } from "@/lib/site";
import { pageMetadata } from "@/lib/metadata";
import { siteLocale } from "@/lib/i18n/server";
import { otherLocale } from "@/lib/i18n/locales";
import { ui } from "@/app/_landing/server-copy";
import { LanguageSwitch } from "@/app/_components/language-switch";

type ProjectPageProps = Pick<PageProps<"/projects/[slug]">, "params">;

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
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

async function ProjectDetails({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();
  const publishedLocales = await getPublishedProjectLocales(slug);

  return (
    <article>
      <div className="mb-8 flex items-center justify-between gap-4">
        <Link
          className="inline-flex min-h-11 items-center text-accent underline underline-offset-4"
          href="/projects"
        >
          {ui.allProjects}
        </Link>
        <LanguageSwitch
          path={
            publishedLocales.includes(otherLocale(siteLocale))
              ? projectPath(slug)
              : "/projects"
          }
        />
      </div>
      <header className="mb-8">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          {project.title}
        </h1>
        <p className="mt-3 text-lg text-muted">{project.description}</p>
      </header>
      <Image
        {...project.coverImage}
        className="h-auto w-full rounded-lg"
        loading="eager"
        sizes="(max-width: 768px) calc(100vw - 3rem), 720px"
        quality={imageQuality}
      />
      <div className="markdown mt-8 max-w-prose">
        <ProjectBody body={project.body} />
      </div>
    </article>
  );
}

export default function ProjectPage({ params }: ProjectPageProps) {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12 font-studio-body sm:py-16">
      <Suspense
        fallback={<output className="block">{ui.loadingProject}</output>}
      >
        <ProjectDetails params={params} />
      </Suspense>
    </main>
  );
}
