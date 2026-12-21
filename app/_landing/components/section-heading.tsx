import type { ReactNode } from "react";
import { Art } from "./art";

export function SectionHeading({
  id,
  title,
  subtitle,
  description,
  stars = false,
  stackOnTablet = false,
  action,
}: {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  stars?: boolean;
  stackOnTablet?: boolean;
  action?: ReactNode;
}) {
  return (
    <div
      className={
        "studio-section-heading flex items-start justify-between gap-6 studio-mobile:block " +
        (stackOnTablet ? "studio-tablet:block" : "")
      }
    >
      <div className="relative">
        <h2
          id={id}
          className="relative text-[clamp(2.35rem,calc(69*var(--u)),4.3125rem)] leading-[1.34] font-black studio-mobile:text-[clamp(1.75rem,7.4vw,2.5rem)]"
        >
          <span className="relative block w-fit">
            {" "}
            {stars && (
              <Art
                className="studio-heading-stars"
                name="process-stars.webp"
                sizes="178px"
              />
            )}
            <span className="relative">{title}</span>
          </span>
          <span className="mt-[0.08em] block text-[clamp(1.6rem,calc(62*var(--u)),3.875rem)] leading-[1.38] font-light studio-mobile:text-[clamp(1.25rem,5.6vw,2rem)] studio-mobile:text-balance">
            {subtitle}
          </span>
        </h2>
      </div>
      <div
        className={
          (id === "purpose"
            ? "w-[min(30%,calc(376*var(--u)))] "
            : "me-[calc(25*var(--u))] w-[min(28%,calc(351*var(--u)))] ") +
          "mt-[calc(14*var(--u))] flex-none studio-mobile:me-0 studio-mobile:mt-[0.9rem] studio-mobile:w-full studio-mobile:max-w-104 " +
          (stackOnTablet
            ? "studio-tablet:me-0 studio-tablet:mt-4 studio-tablet:w-full"
            : "")
        }
      >
        <p
          className={
            id === "purpose" || id === "faq-title"
              ? "text-[max(0.9rem,calc(20*var(--u)))] leading-[1.46] font-light text-studio-ink"
              : "text-[max(0.84rem,calc(18*var(--u)))] leading-[1.64] font-light text-[#4e5149]"
          }
        >
          {description}
        </p>
        {action}
      </div>
    </div>
  );
}
