import type { ReactNode } from "react";
import Link from "next/link";
import { Actions } from "../components/actions";
import { Art, Portrait, Wave } from "../components/art";
import { BackToTopLink } from "../components/back-to-top-link";
import { Tagline } from "../components/tagline";
import { StudioLockup } from "../components/studio-wordmark";
import { FooterWaterBackground } from "../components/footer-water-background";
import { servicePath, serviceKeys } from "@/lib/services";
import { siteLocale } from "@/lib/i18n/server";
import { blogFeedUrl } from "@/lib/content/blog-site";
import { services, blog, contact, ui } from "../server-copy";

function FooterColumn({
  title,
  children,
  className = "studio-tablet:col-span-2",
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={"studio-footer-column " + className}>
      <h2 className="mb-[calc(20*var(--u))] text-[max(0.87rem,calc(20*var(--u)))] leading-[max(1.2rem,calc(28*var(--u)))] font-semibold">
        {title}
      </h2>
      <ul className="grid gap-[calc(12*var(--u))]">{children}</ul>
    </div>
  );
}

export function Footer() {
  const fa = siteLocale === "fa";
  const footerServices = fa
    ? (["brand", "web", "ai", "content"] as const)
    : serviceKeys;
  const titles = {
    brand: "استراتژی و هویت برند",
    web: "طراحی وب‌سایت",
    ai: services.ai.title,
    content: services.content.title,
  };
  const emailDomainStart = contact.email.lastIndexOf("@");
  const whatsappUrl = `https://wa.me/${contact.phoneNumber.replace(/\D/g, "")}?text=${encodeURIComponent(contact.inquiryMessage)}`;

  return (
    <footer id="contact" className="studio-band studio-footer">
      <FooterWaterBackground>
        <Portrait className="studio-footer-face" />
      </FooterWaterBackground>
      <div className="studio-shell relative text-center studio-tablet:grid studio-tablet:grid-cols-6 studio-tablet:items-start studio-tablet:gap-x-6 studio-tablet:gap-y-10 studio-tablet:[&>p]:col-span-full">
        <Tagline />
        <div className="mx-auto mt-[calc(106*var(--u))] grid min-h-[calc(210*var(--u))] w-full max-w-[calc(1117*var(--u))] grid-cols-4 gap-x-[min(12.44%,calc(139*var(--u)))] text-start studio-mobile:mt-12 studio-mobile:grid-cols-2 studio-mobile:gap-x-4 studio-mobile:gap-y-6 studio-tablet:contents">
          <FooterColumn title={ui.quickAccess}>
            <li>
              <Link href="/blog">{blog.title}</Link>
              {blogFeedUrl && (
                <>
                  {" "}
                  ·{" "}
                  <a href={blogFeedUrl} aria-label={blog.feed}>
                    RSS
                  </a>
                </>
              )}
            </li>
            <li>
              <Link href="/">{ui.home}</Link>
            </li>
            <li>
              <Link href="/#team">{ui.about}</Link>
            </li>
            <li>
              <Link href="/#approach-title">{ui.approach}</Link>
            </li>
            <li>
              <Link href="/projects">{ui.work}</Link>
            </li>
            <li>
              <a href="#contact">{ui.contact}</a>
            </li>
          </FooterColumn>
          <FooterColumn title={ui.ourServices}>
            {footerServices.map((key) => (
              <li key={key}>
                <Link href={servicePath(key)}>
                  {fa ? titles[key] : services[key].title}
                </Link>
              </li>
            ))}
            <li>{ui.productDesign}</li>
          </FooterColumn>
          <FooterColumn title={ui.followUs}>
            <li>
              <a
                href="https://www.instagram.com/tacticgroup/"
                target="_blank"
                rel="noopener noreferrer"
              >
                {ui.instagram}
              </a>
            </li>
            <li>
              <a
                href="https://www.linkedin.com/in/sina-amiri-b19b081b6/"
                target="_blank"
                rel="noopener noreferrer"
              >
                {ui.linkedin}
              </a>
            </li>
            <li>
              <a
                href="https://dribbble.com/sinaamiri"
                target="_blank"
                rel="noopener noreferrer"
              >
                {ui.dribbble}
              </a>
            </li>
            <li>
              <a
                href="http://behance.net/sinaamiri"
                target="_blank"
                rel="noopener noreferrer"
              >
                {ui.behance}
              </a>
            </li>
            <li>
              <a
                href="https://t.me/Brandsaz_1"
                target="_blank"
                rel="noopener noreferrer"
              >
                {ui.telegram}
              </a>
            </li>
          </FooterColumn>
          <FooterColumn
            title={ui.getInTouch}
            className="studio-tablet:col-span-2 studio-tablet:row-start-3"
          >
            <li>
              <a
                className="inline-block max-w-full text-start"
                dir="ltr"
                href={"mailto:" + contact.email}
              >
                <span className="whitespace-nowrap">
                  {contact.email.slice(0, emailDomainStart)}
                </span>
                <wbr />
                <span className="whitespace-nowrap">
                  {contact.email.slice(emailDomainStart)}
                </span>
              </a>
            </li>
            <li>
              <a
                className="inline-block wrap-anywhere"
                dir="ltr"
                href={"tel:" + contact.phoneNumber}
              >
                {contact.phone}
              </a>
            </li>
            <li>
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                {ui.whatsapp}
              </a>
            </li>
            <li>
              <a
                href="https://t.me/Brandsaz_1"
                target="_blank"
                rel="noopener noreferrer"
              >
                {ui.telegram}
              </a>
            </li>
            <li>{ui.bale}</li>
          </FooterColumn>
        </div>
        <div className="studio-tablet:col-span-4 studio-tablet:row-start-3 studio-tablet:mt-4 studio-tablet:w-[calc(50%+0.75rem+193*var(--u))] studio-tablet:justify-self-start studio-tablet:[&_.studio-button]:min-h-11 studio-tablet:[&_.studio-button]:min-w-0 studio-tablet:[&_.studio-button]:flex-1 studio-tablet:[&_.studio-button]:px-2 studio-tablet:[&>div]:mx-auto studio-tablet:[&>div]:w-full studio-tablet:[&>div]:max-w-80">
          <Link
            href="/"
            className="mx-auto mt-[calc(46*var(--u))] mb-[calc(33*var(--u))] block w-[calc(438*var(--u))] max-w-full studio-tablet:mt-0 studio-tablet:mb-6"
          >
            <StudioLockup footer />
          </Link>
          <Actions />
        </div>
      </div>
      <BackToTopLink>
        <Art name="icon-arrow-up.svg" sizes="108px" />
      </BackToTopLink>
      <Wave name="footer-wave.svg" className="studio-footer-wave" />
      <Wave />
      <Wave name="footer-wave-left.svg" className="studio-footer-wave-left" />
      <Wave name="footer-wave-left.svg" className="studio-footer-wave-right" />
    </footer>
  );
}
