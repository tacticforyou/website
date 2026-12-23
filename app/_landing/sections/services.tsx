import { getServerCopy } from "@/app/_landing/server-copy";
import Link from "next/link";
import { ConsultationLink } from "../components/actions";
import { Wave } from "../components/art";
import { SectionHeading } from "../components/section-heading";
import { serviceKeys, servicePath } from "@/lib/services";
import { ServiceArt } from "../components/service-art";

export async function ServiceCards({ compact = false }: { compact?: boolean }) {
  const { services, siteLocale } = await getServerCopy();
  return (
    <div className="service-grid" data-compact={compact}>
      {serviceKeys.map((key) => (
        <Link
          className="service-tile paper-card"
          data-service={key}
          key={key}
          href={servicePath(key)}
          id={compact ? undefined : "service-" + key}
        >
          <span className="paper-texture" aria-hidden="true" />
          <ServiceArt service={key} />
          <div className="tile-label">
            <h3>
              {siteLocale === "fa" && key === "content"
                ? "تولید محتوای شبکه‌های اجتماعی"
                : services[key].title}
            </h3>
            {!compact && <p>{services[key].description}</p>}
          </div>
        </Link>
      ))}
    </div>
  );
}

export async function Services() {
  const { sections } = await getServerCopy();
  return (
    <section
      id="services"
      aria-labelledby="services-title"
      className="studio-band studio-services"
    >
      <Wave className="studio-wave-top" />
      <div className="studio-shell relative">
        <SectionHeading id="services-title" {...sections.services} />
        <ServiceCards />
        <div className="text-center">
          <ConsultationLink />
        </div>
      </div>
    </section>
  );
}
