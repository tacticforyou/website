import type { ServiceKey } from "@/lib/services";
import { sections, ui } from "../server-copy";
import Link from "next/link";
import { Wave } from "../components/art";
import { SectionHeading } from "../components/section-heading";
import { PortfolioCarousel } from "../portfolio-carousel";
import { portfolioProjects } from "../portfolio-projects";

export function Portfolio({ service }: { service?: ServiceKey }) {
  const laptop = service === "web" || service === "content";
  const [first, ...rest] = portfolioProjects;
  const featured = laptop
    ? {
        ...first,
        scene: undefined,
        image: {
          src: "/images/landing/laptop.webp",
          width: 1160,
          height: 653,
          // Align the display area to the shared frame. The bezel extends beyond it.
          cardBounds: [224, 52, 936, 601] as const,
          wide: true,
        },
        alt: first.name,
      }
    : first;
  return (
    <PortfolioCarousel
      projects={[featured, ...rest]}
      heading={
        <SectionHeading
          id="work-title"
          {...sections.portfolio}
          action={
            <Link href="/projects" className="studio-pill mt-5">
              {ui.viewAll}{" "}
            </Link>
          }
        />
      }
      wave={<Wave />}
    />
  );
}
