import type { ServiceKey } from "@/lib/services";
import { sections, ui } from "../server-copy";
import Link from "next/link";
import { Wave } from "../components/art";
import { SectionHeading } from "../components/section-heading";
import { PortfolioCarousel } from "../portfolio-carousel";
import {
  laptopImage,
  portfolioProjects,
  webPortfolioProjects,
} from "../portfolio-projects";

export function Portfolio({ service }: { service?: ServiceKey }) {
  const [first, ...rest] = portfolioProjects;
  const featured =
    service === "content"
      ? { ...first, scene: undefined, image: laptopImage, alt: first.name }
      : first;
  return (
    <PortfolioCarousel
      projects={service === "web" ? webPortfolioProjects : [featured, ...rest]}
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
