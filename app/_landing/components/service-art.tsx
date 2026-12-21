import { useId } from "react";
import { TacticMark } from "./tactic-mark";
import { FloatingBadge } from "./hero-brand-card";
import { Art, Portrait } from "./art";
import type { ServiceKey } from "@/lib/services";

const layers = {
  web: ["monitor", "handset", "watch"],
  brand: [],
  content: [],
  ai: [],
};
// Reference just the path, outside the orb's shadow-producing filter group.
function ConsultationStar() {
  const shape = useId();
  const color = useId();
  return (
    <svg className="studio-art part-services-ai-stars" viewBox="0 0 79.1 79.1">
      <defs>
        <clipPath id={shape}>
          <use href="/images/landing/hero-orb-star.svg#star" />
        </clipPath>
        <linearGradient id={color} x2="0" y2="1">
          <stop offset="20%" stopColor="#bccaa3" />
          <stop offset="73%" stopColor="#1e201a" />
        </linearGradient>
      </defs>
      <rect
        width="100%"
        height="100%"
        fill={`url(#${color})`}
        clipPath={`url(#${shape})`}
      />
    </svg>
  );
}

export function ServiceArt({
  service,
  consultation = false,
}: {
  service: ServiceKey;
  consultation?: boolean;
}) {
  return (
    <span className={"service-art art-" + service} aria-hidden="true">
      {service === "brand" && <Billboard className="part-billboard" />}
      {service === "ai" && <Portrait className="card-face" />}
      {service === "content" && (
        <>
          <SocialPost />
          <StoryPhone className="part-stories" />
        </>
      )}
      {service === "ai" &&
        (consultation ? (
          <ConsultationStar />
        ) : (
          <span className="studio-art part-services-ai-stars" />
        ))}
      {layers[service].map((name) => (
        <Art
          key={name}
          name={name + ".webp"}
          className={"part-" + name}
          sizes="(max-width:760px) 55vw, 340px"
        />
      ))}
      {service === "web" && <TacticMark className="watch-symbol" />}
    </span>
  );
}

export function SocialPost({ hero = false }: { hero?: boolean }) {
  return (
    <span className={hero ? "piece social-post" : "studio-art part-post"}>
      <Art name="post.webp" className="post-frame" eager={hero} sizes="260px" />
      <span className="post-content">
        <Art
          name={hero ? "team.webp" : "drone.webp"}
          className="post-image"
          eager={hero}
          sizes="260px"
        />
        {hero && <FloatingBadge className="post-mark" eager />}
      </span>
    </span>
  );
}

type ExposureProps = { className: string; eager?: boolean; sizes?: string };
export function Billboard({
  className,
  eager = false,
  sizes = "(max-width:760px) 75vw, 490px",
}: ExposureProps) {
  const artwork = { name: "billboard.webp", eager, sizes };
  return (
    <span
      className={"studio-art billboard-art " + className}
      aria-hidden="true"
    >
      <Art {...artwork} className="billboard-frame" />
      <Art {...artwork} className="billboard-paper" />
    </span>
  );
}

// Both exposures share the same source. Only reverse the notification's ink
// and paper, preserving the icon and the two photos.
export function StoryPhone({
  className,
  eager = false,
  sizes = "(max-width:760px) 55vw, 340px",
}: ExposureProps) {
  const frame = { name: "stories.webp", eager, sizes };
  return (
    <span className={"story-phone " + className} aria-hidden="true">
      <Art {...frame} className="story-glass" />
      <Art {...frame} className="story-notification" />
    </span>
  );
}
