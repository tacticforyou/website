import { getServerCopy } from "@/app/_landing/server-copy";
import Image from "next/image";
import { StudioLockup } from "@/app/_landing/components/studio-wordmark";
import { ServiceCards } from "@/app/_landing/sections/services";
import { ConsultationLink } from "@/app/_landing/components/actions";
import { Art } from "@/app/_landing/components/art";
import { getPortfolio } from "@/app/_landing/portfolio-projects";
import Link from "next/link";

export async function ArticleSidebar() {
  const { siteLocale, blog, sections, ui } = await getServerCopy();
  const { portfolioProjects } = await getPortfolio();
  const fa = siteLocale === "fa";
  return (
    <aside>
      <div className="sidebar-panel mb-14 text-center">
        <div className="article-lockup relative mx-auto w-[58%] max-w-52 translate-x-[30%]">
          <StudioLockup />
          <Art
            name="spark.webp"
            className="absolute -top-[110%] -left-[86%] aspect-[188/155] w-[93%]"
          />
        </div>
        <h2 className="sr-only">{blog.outro}</h2>
        <p className="studio-text article-invite mt-9 mb-[calc(47*var(--u))] text-start">
          {blog.outroDescription}{" "}
          {fa && <strong>چه مسیری منطقی‌تر است.</strong>}
        </p>
        <ConsultationLink />
      </div>
      <div className="article-resources">
        <h2 className="studio-subtitle">
          {fa ? "خدمات تاکتیک" : ui.ourServices}
        </h2>
        <p className="studio-text mt-2 mb-7">
          {fa
            ? "طراحی وب و اپلیکیشن، برندینگ، هوش مصنوعی و تولید محتوا."
            : "From the first idea through design and development."}
        </p>
        <ServiceCards compact />
        <h2 className="studio-subtitle mt-12 mb-6">
          {fa ? "پروژه‌های اخیر" : ui.work}
        </h2>
        {fa && (
          <p className="studio-text mb-7">{sections.portfolio.description}</p>
        )}
        <Link href="/projects" className="sidebar-panel grid grid-cols-2 gap-3">
          {portfolioProjects.slice(0, 2).map((p) => (
            <Image
              key={p.name}
              src={p.image.src}
              width={p.image.width}
              height={p.image.height}
              alt={p.alt}
              className="aspect-4/3 w-full rounded-2xl object-cover p-4"
              style={{ background: p.color }}
              sizes="220px"
            />
          ))}
          <span className="studio-pill col-span-2 w-full">
            {fa ? "همه نمونه کار ها" : ui.allProjects}
          </span>
        </Link>
      </div>
    </aside>
  );
}
