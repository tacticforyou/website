import { ui } from "../server-copy";
import type { ReactNode } from "react";
import { AnimatedActionLink } from "./animated-action-link";
import { Art } from "./art";
import { ButtonShadow } from "./button-shadow";
import { siteLocale } from "@/lib/i18n/server";

const buttonTones = {
  outline: "studio-button-outline min-w-[calc(150*var(--u))] text-studio-focus",
  sage: "studio-button-sage min-w-[calc(193*var(--u))] text-white",
  rose: "studio-button-rose min-w-[calc(193*var(--u))] text-white",
};

export function StudioButton({
  tone,
  href,
  children,
}: {
  tone: "outline" | "sage" | "rose";
  href: string;
  children: ReactNode;
}) {
  return (
    <AnimatedActionLink
      className={
        "studio-button relative inline-flex min-h-[calc(48*var(--u))] items-center justify-center rounded-[999px] border px-4 py-1 text-center text-[max(0.75rem,calc(16*var(--u)))] leading-[1.1511] whitespace-nowrap studio-mobile:min-h-11 " +
        buttonTones[tone] +
        " " +
        (siteLocale === "en"
          ? "font-medium"
          : tone === "outline"
            ? "font-bold"
            : "font-semibold")
      }
      href={href}
    >
      <span className="relative z-1">{children}</span>
      <Art
        name={"button-wave-" + tone + ".svg"}
        className="studio-button-glint"
      />
      {tone !== "outline" && <ButtonShadow tone={tone} />}
    </AnimatedActionLink>
  );
}

export function ConsultationLink({ header = false }: { header?: boolean }) {
  return (
    <StudioButton tone={header ? "outline" : "sage"} href="#consultation">
      {header ? ui.getStarted : ui.consultation}
    </StudioButton>
  );
}

export function Actions() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-[calc(16*var(--u))]">
      <ConsultationLink />
      <StudioButton tone="rose" href="/projects">
        {ui.work}
      </StudioButton>
    </div>
  );
}
