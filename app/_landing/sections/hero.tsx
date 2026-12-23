import { getServerCopy } from "@/app/_landing/server-copy";
import { TacticMark } from "../components/tactic-mark";
import { Faces, SiteHeader } from "../site-header";
import { Actions } from "../components/actions";
import { StoryPhone } from "../components/service-art";
import { Art, Wave } from "../components/art";
import { HeroBrandCard } from "../components/hero-brand-card";
import { LogoRow } from "../components/logo-row";
import { ServiceCopy } from "../components/service-copy";
import { Tagline } from "../components/tagline";
import { StudioWordmark } from "../components/studio-wordmark";
import { WebServiceCard } from "../components/web-service-card";

export async function Hero() {
  const { ui, siteLocale } = await getServerCopy();
  return (
    <div
      id="top"
      className="studio-band studio-hero px-0 pt-[calc(58*var(--u))] pb-[calc(78*var(--u))] studio-mobile:pt-(--hero-mobile-padding-top) studio-tablet:pb-8"
    >
      <Faces />
      <SiteHeader />
      <div className="studio-shell relative studio-tablet:max-w-3xl">
        <div className="main-intro">
          <TacticMark className="main-symbol" />
          <h1>
            {siteLocale === "fa" ? (
              <>
                <strong>تاکتیک،</strong> راه رسیدن به نتایج{" "}
                <strong>واقعی</strong>
              </>
            ) : (
              <>
                <StudioWordmark variant="hero" />
                {ui.heroHeadline}
              </>
            )}
            <Art
              name="spark.webp"
              className="intro-spark"
              eager
              sizes="188px"
            />
          </h1>
          <div className="main-actions">
            <Actions />
            <Tagline />
          </div>
        </div>
        <section aria-label={ui.heroServices} className="main-cards">
          <WebServiceCard />
          <div className="main-middle">
            <article className="studio-hero-card hero-content">
              <StoryPhone className="content-phone" eager sizes="250px" />
              <ServiceCopy service="content" />
            </article>
            <article className="studio-hero-card studio-hero-ai">
              <Art
                name="brain.webp"
                className="split-brain"
                sizes="350px"
                eager
              />
              <Art
                name="ai-orbit.svg"
                className="ai-orbit"
                sizes="132px"
                eager
              />
              <span className="ai-spark" aria-hidden="true">
                <Art
                  name="hero-orb-star.svg"
                  className="size-full"
                  sizes="48px"
                  eager
                />
                <svg
                  className="absolute inset-0 size-full"
                  viewBox="0 0 79.1 79.1"
                >
                  <use href="/images/landing/hero-orb-star.svg#star" />
                </svg>
              </span>
              <div
                className="studio-hero-ai-lights pointer-events-none absolute inset-0 -z-1"
                aria-hidden="true"
              >
                <span />
                <span />
                <span />
                <span />
              </div>
              <ServiceCopy service="ai" />
              <span className="hero-band" aria-hidden="true" />
            </article>
          </div>
          <HeroBrandCard
            art={
              <>
                <span className="brand-scene">
                  <Art
                    name="brand-symbols.svg#home"
                    unoptimized
                    className="brand-symbols"
                    sizes="552px"
                    eager
                  />
                  <Art
                    name="brain.webp"
                    className="split-brain"
                    sizes="350px"
                    eager
                  />
                </span>
                <Art
                  name="hero-brand-badge-shadow.svg"
                  className="studio-hero-brand-art studio-hero-brand-shadow pointer-events-none"
                  eager
                />
              </>
            }
          >
            <ServiceCopy service="brand" />
          </HeroBrandCard>
        </section>
        <LogoRow />
      </div>
      <Wave />
    </div>
  );
}
