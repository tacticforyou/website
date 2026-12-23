import { getServerCopy } from "@/app/_landing/server-copy";
import { servicePath, type ServiceKey } from "@/lib/services";
import { pageMetadata } from "@/lib/metadata";
import { StudioPage } from "@/app/_landing/landing";
import { HeroWaterBackground } from "@/app/_landing/components/hero-water-background";
import { Faces, SiteHeader } from "@/app/_landing/site-header";
import { Difference } from "@/app/_landing/sections/studio";
import { Portfolio } from "@/app/_landing/sections/portfolio";
import {
  Actions,
  ConsultationLink,
  StudioButton,
} from "@/app/_landing/components/actions";
import { StatPin } from "@/app/_landing/components/stat-pin";
import { WebDescription } from "@/app/_landing/components/web-description";
import { Art, Wave } from "@/app/_landing/components/art";
import { SectionHeading } from "@/app/_landing/components/section-heading";
import {
  Illustration,
  scenes,
} from "@/app/_landing/components/service-illustration";
import { serviceFa } from "@/app/_landing/service-fa";
import { serviceEn } from "@/app/_landing/service-en";

export async function serviceMetadata(service: ServiceKey) {
  const { seo, services, siteLocale } = await getServerCopy();
  const fa = siteLocale === "fa";
  const catalog = fa ? serviceFa : serviceEn;
  return pageMetadata({
    title: services[service].title,
    absoluteTitle: false,
    description: catalog[service].lead,
    path: servicePath(service),
    image: {
      url: "/images/social/tactic-studio.png",
      width: 1200,
      height: 630,
      alt: seo.socialAlt,
    },
  });
}

async function ServiceHero({ service }: { service: ServiceKey }) {
  const { siteLocale } = await getServerCopy();
  const fa = siteLocale === "fa";
  const catalog = fa ? serviceFa : serviceEn;
  const { title, lead } = catalog[service];
  const emphasis = fa
    ? { web: "وب‌سایت", brand: "هویتی", content: "محتوای", ai: "هوش مصنوعی" }[
        service
      ]
    : title.split(" ")[0];
  return (
    <div
      id="top"
      data-service={service}
      className="studio-hero studio-band service-hero"
    >
      {service !== "ai" ? <Faces /> : <HeroWaterBackground />}
      <SiteHeader path={servicePath(service)} />
      <div className="service-intro">
        <h1>
          <strong>
            {emphasis}
            <Art
              name={
                service === "ai" ? "ai-underline.svg" : "tagline-hero-brush.svg"
              }
              className="studio-tagline-underline"
            />
          </strong>
          {title.slice(emphasis.length)}
        </h1>
        <div className="main-actions">
          <Actions />
          <p className="studio-text">{lead}</p>
        </div>
      </div>
      <div className="service-hero-art">
        <Illustration layers={scenes[service].hero} hero />
        {(service === "web" || service === "content") && (
          <div className="scene-stats">
            {(service === "web"
              ? [
                  [210, fa ? "وب‌سایت اجرا شده" : "Websites"],
                  [48, fa ? "اپلیکیشن موبایل" : "Mobile apps"],
                ]
              : [
                  [1245, fa ? "محتوای خلاقانه" : "Creative posts"],
                  [60000, fa ? "دنبال کننده" : "Followers"],
                ]
            ).map(([value, label]) => (
              <div key={label} className="studio-pane">
                <StatPin />
                {service === "web" ? (
                  <>
                    <b dir="ltr">
                      <span>+</span>
                      {Number(value).toLocaleString(fa ? "fa" : "en")}
                    </b>
                    {label}
                  </>
                ) : (
                  <>
                    <Art
                      className="counter-figure"
                      name={
                        value === 1245 ? "creative-posts.svg" : "followers.svg"
                      }
                      alt={Number(value).toLocaleString("en", {
                        notation:
                          Number(value) >= 10000 ? "compact" : "standard",
                      })}
                      eager
                    />
                    <span className="counter-caption">{label}</span>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      <Wave />
    </div>
  );
}

export async function ServicePage({ service }: { service: ServiceKey }) {
  const { siteLocale, ui } = await getServerCopy();
  const fa = siteLocale === "fa";
  const catalog = fa ? serviceFa : serviceEn;
  const copy = catalog[service],
    scene = scenes[service];
  return (
    <StudioPage questions={copy.questions} service={service}>
      <ServiceHero service={service} />
      <section className="studio-shell service-intro-section">
        <SectionHeading id="purpose" stars {...copy.intro} />
        <div className="compare-grid">
          {copy.comparison.map(([heading, text], i) => (
            <div key={heading} data-active={i === 0} className="paper-card">
              <span className="paper-texture" aria-hidden="true" />
              <h3>{heading}</h3>
              <p>{text}</p>
              <span
                className="studio-card-wave"
                data-tone={i === 1 ? "rose" : undefined}
              />
            </div>
          ))}
          <div>
            <h3 className="studio-title">
              {fa ? (
                <>
                  چرا این موضوع{" "}
                  <strong className="relative font-bold">
                    مهم
                    <Art
                      name="tagline-hero-brush.svg"
                      className="studio-tagline-underline"
                    />
                  </strong>{" "}
                  است
                </>
              ) : (
                "Why this matters"
              )}
            </h3>
            <p className="studio-text mt-[calc(60*var(--u))]">
              {fa && (
                <>
                  در <strong>تاکتیک</strong>{" "}
                </>
              )}
              {copy.why}
            </p>
          </div>
        </div>
      </section>
      <section className="studio-band studio-services service-offer">
        <Wave className="studio-wave-top" />
        <div className="studio-shell">
          <h2 className="studio-title">
            {copy.offer[0]}
            <span>{copy.offer[1]}</span>
          </h2>
          <div className="offer-grid">
            {copy.options.map(([name, description, option], i) => (
              <a
                href="#consultation"
                key={name}
                className="paper-card offer-card"
                data-service={service}
              >
                <div>
                  <h3 className="studio-subtitle">{name}</h3>
                  <p>
                    <WebDescription option={option}>
                      {description}
                    </WebDescription>
                  </p>
                </div>
                <span className="paper-texture" aria-hidden="true" />
                <Illustration layers={scene.cards[i]} />
              </a>
            ))}
          </div>
          <div className="collection-lead">
            <ConsultationLink />
            <p>
              {fa
                ? "اگر هنوز مشخص نیست کدام مدل مناسب‌تر است، همین موضوع را در گفت‌وگوی اولیه روشن می‌کنیم."
                : "Let’s find the right format in our first conversation."}
            </p>
          </div>
        </div>
      </section>
      <Portfolio service={service} />
      <section className="studio-shell service-process">
        <SectionHeading
          id="process"
          title={fa ? "مسیر همکاری" : "Working together"}
          subtitle={fa ? "چطوری انجامش می‌دیم؟" : "What to expect"}
          description={
            fa
              ? "هر مرحله با هدف مشخص پیش می‌رود و شما در تصمیم‌های اصلی حضور دارید."
              : "Every step has a clear goal. You have a say in each important decision."
          }
        />
        <ol>
          {copy.steps.map(([name, text], i) => (
            <li className="paper-card" key={name}>
              <span className="paper-texture" aria-hidden="true" />
              <span>
                {(i + 1).toLocaleString(fa ? "fa" : "en", {
                  minimumIntegerDigits: 2,
                })}
              </span>
              <h3>{name}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
        <SectionHeading
          id="quality"
          title={copy.quality[0]}
          subtitle={copy.quality[1]}
          description={copy.detail}
        />
        <div className="quality-body">
          <div>
            <p className="studio-text mb-8">{copy.note}</p>
            <StudioButton tone="rose" href="/projects">
              {ui.work}
            </StudioButton>
          </div>
          {service === "web" ? (
            <div className="score-list" dir="ltr">
              {["Performance", "SEO", "Accessibility"].map((item, i) => (
                <div key={item}>
                  <span>{[98, 100, 95][i]}</span>
                  <strong className="score-caption">
                    {fa && <bdi>{["عملکرد", "سئو", "دسترس‌پذیری"][i]}</bdi>}
                    {item}
                  </strong>
                </div>
              ))}
              <small>
                {fa ? "نمونه ارزیابی Lighthouse" : "Example Lighthouse report"}
              </small>
            </div>
          ) : (
            <Illustration layers={scene.detail} />
          )}
        </div>
      </section>
      <Difference
        experience={copy.experience}
        focus={"focus" in copy ? copy.focus : undefined}
      />
    </StudioPage>
  );
}
