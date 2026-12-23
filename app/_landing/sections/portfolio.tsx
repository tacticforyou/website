import { getServerCopy } from "@/app/_landing/server-copy";
import Link from "next/link";
import { projectsForSite } from "@/content/portfolio";
import type { ServiceKey } from "@/lib/services";
import { Wave } from "../components/art";
import { SectionHeading } from "../components/section-heading";
import { ContentPortfolio, type ContentProject } from "../content-portfolio";
import { PortfolioCarousel } from "../portfolio-carousel";
import { getPortfolio, inshopa, socialPuppy } from "../portfolio-projects";

export async function Portfolio({ service }: { service?: ServiceKey }) {
  const { sections, ui, siteLocale } = await getServerCopy();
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
    const contentProjects = projectsForSite(
      [
        {
          ...inshopa,
          color: "#DDEA99",
          captions:
            siteLocale === "fa"
              ? [
                  "آنلاین‌شاپ داری؟ راهی برای مدیریت فروشگاه بدون دایرکت",
                  "پیام‌های بی‌پایان، سفارش‌های فراموش‌شده و موجودی نامشخص",
                  "مشتری‌ها محصولات را ببینند، سفارش ثبت کنند و پرداخت را انجام دهند.",
                  "اینجا اینشاپ است، راهی برای ساخت فروشگاه و مدیریت سفارش‌های آنلاین",
                  "با اینشاپ فروشگاه بساز، محصولات را مدیریت کن و سفارش‌ها را یکجا ببین.",
                  "فروش حرفه‌ای‌تر و مدیریت ساده‌تر با راه‌اندازی فروشگاه در اینشاپ",
                ]
              : [
                  "Inshopa introduces an alternative to managing a shop through direct messages.",
                  "A shop owner weighed down by unanswered messages, missed orders and uncertain stock.",
                  "Customers can browse products, order and pay without waiting for a reply.",
                  "Meet Inshopa, a tool for creating an online store and managing orders.",
                  "Build a shop, manage products and track orders in one place.",
                  "Start an online shop at inshopa.ir.",
                ],
        },
        {
          ...socialPuppy,
          captions:
            siteLocale === "fa"
              ? [
                  "لوگو را بپوشان. باز هم کسی برندت را می‌شناسد؟",
                  "یک رنگ ثابت انتخاب کن، از سبز نعنایی روی کاپشن تا دکمه سایت.",
                  "یک طرح تکرارشونده مثل رد پنجه روی آستین و ماگ داشته باش.",
                  "به متن پیام ارسال سفارش، لحن مخصوص برندت را بده.",
                  "لوگوی سه پست را بپوشان. هنوز رنگ، شکل و لحن برندت مشخص است؟",
                ]
              : [
                  "Hide your logo. Would anyone still know it’s you?",
                  "Pick a color. Stick with it. Match the mint on your jacket to the button on your site.",
                  "Put a paw on it. A paw on a sleeve. A paw on a mug. Same shape, different places.",
                  "Give your copy a voice. Turn “Your order has shipped” into “Paws up! Your parcel’s on its way.”",
                  "Run the test. Cover your logo on three posts. Can you spot your color, shape and voice?",
                ],
        },
      ] satisfies ContentProject[],
      siteLocale,
      "content",
    );

    if (!contentProjects.length) return null;
    return (
      <ContentPortfolio
        projects={contentProjects}
        heading={heading}
        wave={<Wave />}
      />
    );
  }
  const { portfolioProjects, brandPortfolioProjects, webPortfolioProjects } =
    await getPortfolio();
  const [first, ...rest] =
    service === "web"
      ? webPortfolioProjects
      : service === "brand"
        ? brandPortfolioProjects
        : portfolioProjects;
  if (!first) return null;
  return (
    <PortfolioCarousel
      projects={[first, ...rest]}
      fixedLogosWhenFit={service === "web" && rest.length < 4}
      heading={heading}
      wave={<Wave />}
    />
  );
}
