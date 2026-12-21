import { Art } from "./server-art";
import { ServiceCopy } from "./service-copy";

export function WebServiceCard() {
  return (
    <article className="studio-hero-card studio-hero-web studio-phone grid min-w-0 grid-cols-1 overflow-hidden">
      <ServiceCopy service="web" />
      <span className="hero-band" aria-hidden="true" />
      <div
        className="studio-phone-frame pointer-events-none relative z-0 row-start-3"
        aria-hidden="true"
      >
        <Art
          name="shared-web-phone.webp"
          className="studio-phone-art"
          sizes="(max-width:640px) 78vw, 508px"
          eager
        />
      </div>
    </article>
  );
}
