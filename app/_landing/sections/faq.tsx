import { getServerCopy } from "@/app/_landing/server-copy";
import { SectionHeading } from "../components/section-heading";
import { FaqGrid, type Questions } from "../faq-grid";

export async function Faq({ questions }: { questions?: Questions }) {
  const { faq, sections, siteLocale } = await getServerCopy();
  return (
    <section
      aria-labelledby="faq-title"
      className="studio-shell studio-faq relative z-1 pt-[calc(153*var(--u))] pb-[calc(100*var(--u))] studio-mobile:pt-18 studio-mobile:pb-16 studio-tablet:grid studio-tablet:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] studio-tablet:items-start studio-tablet:gap-8 studio-tablet:pb-24"
    >
      <SectionHeading
        id="faq-title"
        {...sections.faq}
        {...(questions
          ? {
              title: siteLocale === "fa" ? "سؤالات رایج" : "Common questions",
              subtitle:
                siteLocale === "fa"
                  ? "+ پاسخ‌های تاکتیک"
                  : "Answers from Tactic",
            }
          : {})}
        stackOnTablet={siteLocale === "en"}
      />
      <FaqGrid faq={questions ?? faq} />
    </section>
  );
}
