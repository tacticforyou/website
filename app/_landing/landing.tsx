import { getServerCopy } from "@/app/_landing/server-copy";
import { studioMotion } from "./motion-timing";
import { localeSettings } from "@/lib/i18n/locales";
import { LandingClickSounds } from "./landing-click-sounds";
import { QuickAccessMenu } from "./quick-access-menu";
import { PortfolioThemeProvider } from "./portfolio-theme";
import { SectionEdgeAlignment } from "./section-edge-alignment";
import { Approach } from "./sections/approach";
import type { Questions } from "./faq-grid";
import { Faq } from "./sections/faq";
import { Footer } from "./sections/footer";
import { Hero } from "./sections/hero";
import { Portfolio } from "./sections/portfolio";
import { Services } from "./sections/services";
import { Testimonials } from "./sections/testimonials";
import { ProjectRequestDialog } from "./project-request-dialog";
import "./landing.css";

import type { ServiceKey } from "@/lib/services";
import type { ReactNode } from "react";
import { NextStep, Team, Difference } from "./sections/studio";
export async function StudioPage({
  children,
  showServices = false,
  questions,
  service,
}: {
  children: ReactNode;
  showServices?: boolean;
  questions?: Questions;
  service?: ServiceKey;
}) {
  const { siteLocale } = await getServerCopy();
  return (
    <PortfolioThemeProvider>
      <div
        className="studio-landing overflow-clip bg-studio-white pt-[calc(12*var(--u))] pb-[calc(14*var(--u))] font-studio-body leading-normal text-studio-ink"
        dir={localeSettings[siteLocale].direction}
        style={studioMotion}
      >
        <main>
          {children}
          {showServices && <Services />}
          <Faq questions={questions} />
          <NextStep service={service} />
        </main>
        <Footer />
        <QuickAccessMenu />
        <LandingClickSounds />
        <SectionEdgeAlignment />
        <ProjectRequestDialog />
      </div>
    </PortfolioThemeProvider>
  );
}

export function LandingPage() {
  return (
    <StudioPage>
      <Hero />
      <Approach />
      <Services />
      <Portfolio />
      <Team />
      <Difference />
      <Testimonials />
    </StudioPage>
  );
}
