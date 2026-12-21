import type { Metadata } from "next";
import { getPublishedProjects } from "@/lib/content/projects";
import { siteLocale } from "@/lib/i18n/server";
import { seo, serviceTitles } from "../_landing/server-copy";
import { pageMetadata } from "@/lib/metadata";
import { CollectionHero } from "../_landing/components/collection";
import { ConsultationLink } from "../_landing/components/actions";
import { CollectionGrid } from "../_landing/components/collection-grid";
import { projectCards, ProjectRails } from "./project-cards";
export const metadata: Metadata = pageMetadata({
  title: seo.projectsTitle,
  description: seo.projectsDescription,
  path: "/projects",
  image: {
    url: "/images/social/tactic-studio.png",
    width: 1200,
    height: 630,
    alt: seo.socialAlt,
  },
});

export default async function ProjectsPage() {
  const fa = siteLocale === "fa";
  const items = projectCards(await getPublishedProjects(), true);
  return (
    <>
      <CollectionHero
        path="/projects"
        title={fa ? "نمونه‌کارهای تاکتیک" : "Tactic projects"}
        subtitle={
          fa
            ? "پروژه‌هایی که با دقت طراحی و ساخته شده‌اند."
            : "Designed and built with care."
        }
        description={
          fa
            ? "هر پروژه بر اساس نیاز واقعی کسب‌وکار طراحی شده است. می‌توانید بر اساس نوع خدمت فیلتر کنید و نمونه‌های مرتبط را ببینید."
            : "Filter by service to find work that matches your business needs."
        }
      />
      <CollectionGrid serviceTitles={serviceTitles} items={items} />
      <div className="studio-shell collection-lead">
        <ConsultationLink />
        <p>
          {fa
            ? "اگر هنوز مشخص نیست کدام مدل مناسب‌تر است، همین موضوع را در گفت‌وگوی اولیه روشن می‌کنیم."
            : "Let’s discuss which service would best fit your project."}
        </p>
      </div>
      <ProjectRails items={items} />
    </>
  );
}
