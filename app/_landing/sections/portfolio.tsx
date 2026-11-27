import { sections, ui } from "../server-copy";
import Link from "next/link";
import { Art, Wave } from "../components/art";
import { SectionHeading } from "../components/section-heading";
import { PortfolioCarousel } from "../portfolio-carousel";
import { portfolioProjects } from "../portfolio-projects";

export function Portfolio() {
  return (
    <PortfolioCarousel
      projects={portfolioProjects}
      heading={
        <SectionHeading
          id="work-title"
          {...sections.portfolio}
          action={
            <Link
              href="/projects"
              className="group mt-[calc(20*var(--u))] inline-flex min-h-11 items-center gap-3 rounded-sm text-[max(0.9rem,calc(18*var(--u)))] font-semibold hover:text-studio-focus active:opacity-70 motion-safe:transition-colors"
            >
              <span>{ui.viewAll}</span>
              <span
                aria-hidden="true"
                className="relative block h-6 w-9 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ltr:group-hover:translate-x-1 motion-safe:ltr:group-focus-visible:translate-x-1 motion-safe:rtl:group-hover:-translate-x-1 motion-safe:rtl:group-focus-visible:-translate-x-1"
              >
                <Art
                  name="icon-arrow-right.svg"
                  className="absolute top-1/2 left-1/2 aspect-179/96 w-[calc(36px*179/83)] -translate-1/2 opacity-60 rtl:rotate-180"
                />
              </span>
            </Link>
          }
        />
      }
      wave={<Wave />}
    />
  );
}
