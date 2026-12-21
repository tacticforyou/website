import Image from "next/image";
import Link from "next/link";
import { siteLocale } from "@/lib/i18n/server";
import { imageQuality } from "@/lib/image-quality";
import type { ServiceKey } from "@/lib/services";
import { sections, ui } from "../server-copy";
import { Wave } from "../components/art";
import { SectionHeading } from "../components/section-heading";
import { PortfolioBand, PortfolioCarousel } from "../portfolio-carousel";
import {
  inshopa,
  portfolioProjects,
  webPortfolioProjects,
} from "../portfolio-projects";

const postPages = [
  {
    src: "/images/projects/inshopa/post-1-1.webp",
    fa: "آنلاین‌شاپ داری؟ مدیریت فروشگاه در دایرکت با اینشاپ",
    en: "Inshopa introduces an alternative to managing a shop through direct messages.",
  },
  {
    src: "/images/projects/inshopa/post-1-2.webp",
    fa: "پیام‌های بی‌پایان، سفارش‌های فراموش‌شده و موجودی نامشخص",
    en: "A shop owner weighed down by unanswered messages, missed orders and uncertain stock.",
  },
  {
    src: "/images/projects/inshopa/post-1-3.webp",
    fa: "مشتری‌ها محصولات را ببینند، سفارش ثبت کنند و پرداخت را انجام دهند.",
    en: "Customers can browse products, order and pay without waiting for a reply.",
  },
];

function InshopaPost() {
  const { name, logo } = inshopa;
  return (
    <figure className="studio-content-post">
      <div dir="rtl" className="grid">
        {postPages.map((page) => (
          <Image
            key={page.src}
            src={page.src}
            width={1240}
            height={1550}
            quality={imageQuality}
            sizes="(max-width: 700px) min(100vw, 420px), (max-width: 1306px) 276px, (max-width: 1920px) 21vw, 405px"
            alt={page[siteLocale]}
            className="h-auto w-full"
          />
        ))}
      </div>
      <figcaption>
        <Image
          src={"/images/landing/" + logo.asset}
          alt={name}
          width={logo.width}
          height={logo.height}
          className="mx-auto h-auto"
        />
      </figcaption>
    </figure>
  );
}

export function Portfolio({ service }: { service?: ServiceKey }) {
  const heading = (
    <SectionHeading
      id="work-title"
      {...sections.portfolio}
      action={
        <Link href="/projects" className="studio-pill mt-5">
          {ui.viewAll}
        </Link>
      }
    />
  );
  if (service === "content") {
    return (
      <PortfolioBand
        projects={[{ name: inshopa.name, color: "#DDEA99" }]}
        heading={heading}
        wave={<Wave />}
      >
        <InshopaPost />
      </PortfolioBand>
    );
  }
  const [first, ...rest] = portfolioProjects;
  return (
    <PortfolioCarousel
      projects={service === "web" ? webPortfolioProjects : [first, ...rest]}
      heading={heading}
      wave={<Wave />}
    />
  );
}
