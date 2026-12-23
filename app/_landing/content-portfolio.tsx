"use client";

import { useInView } from "motion/react";
import Image from "next/image";
import { useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import type { PortfolioSlug } from "@/content/portfolio";
import { imageQuality } from "@/lib/image-quality";
import { useLocale } from "../_components/locale-provider";
import { firstCard, moveCards } from "./content-navigation";
import { PortfolioArrow } from "./portfolio-arrow";
import { PortfolioBand } from "./portfolio-carousel";
import { PortfolioLogos } from "./portfolio-logos";
import type { PortfolioProject } from "./portfolio-project";

export type ContentProject = Pick<
  PortfolioProject,
  "name" | "color" | "leftColor" | "logo"
> & {
  slug: PortfolioSlug;
  captions: readonly [string, string, string, ...string[]];
};

const mobileQuery = "(max-width: 760px)";
function subscribe(onChange: () => void) {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export function ContentPortfolio({
  projects,
  heading,
  wave,
}: {
  projects: readonly ContentProject[];
  heading: ReactNode;
  wave: ReactNode;
}) {
  const locale = useLocale();
  const gallery = useRef<HTMLDivElement>(null);
  const nearby = useInView(gallery, { margin: "250px 0px", once: true });
  const mobile = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(mobileQuery).matches,
    () => false,
  );
  // Keep the track keys continuous even when wrapping from the last project.
  const [position, setPosition] = useState({ project: 0, card: 0, track: 0 });
  const { name, slug, captions } = projects[position.project];
  const count = captions.length;
  const start = firstCard(position.card, count, mobile);
  const visible = mobile ? 1 : 3;
  const end = start + visible;
  const counts = projects.map((item) => item.captions.length);
  const fa = locale === "fa";
  const numbers = (n: number) => n.toLocaleString(locale);
  const range = mobile
    ? numbers(end)
    : [numbers(start + 1), numbers(end)].join("–");

  function move(direction: 1 | -1) {
    setPosition((current) => {
      const next = moveCards(current, counts, mobile, direction);
      // Crossing the boundary also advances the track for a single post.
      const wrapped =
        direction === 1
          ? next.card === 0
          : next.card === counts[next.project] - visible;
      return { ...next, track: current.track + (wrapped ? direction : 0) };
    });
  }

  return (
    <PortfolioBand
      projects={projects}
      active={position.project}
      heading={heading}
      wave={wave}
    >
      <div ref={gallery} className="studio-content-post" dir="rtl">
        <PortfolioArrow
          direction="right"
          onSelect={() => move(1)}
          label={
            projects.length > 1 && end === count
              ? undefined
              : fa
                ? "ادامه پست"
                : "Next cards"
          }
        />
        <div className="content-window" dir="ltr" key={visible}>
          {[-1, 0, 1].map((offset) => {
            const index =
              (position.project + offset + projects.length) % projects.length;
            const post = projects[index];
            // Move adjacent posts as one strip, including direct logo jumps.
            const origin =
              offset < 0 ? -post.captions.length : offset > 0 ? count : 0;
            const shift = origin - start;
            return (
              <div
                key={position.track + offset}
                className="content-track"
                aria-hidden={offset !== 0}
                style={{
                  transform: `translateX(calc(${shift} * var(--card-width)))`,
                }}
              >
                {post.captions.map((alt, card) => (
                  <div key={card} aria-hidden={card < start || card >= end}>
                    <Image
                      src={`/images/projects/${post.slug}/post-1-${card + 1}.webp`}
                      alt={alt}
                      loading={nearby ? "eager" : "lazy"}
                      width={1080}
                      height={1350}
                      quality={imageQuality}
                      sizes="(max-width: 760px) min(100vw, 420px), (max-width: 1306px) 276px, (max-width: 1920px) 21vw, 405px"
                      className="h-auto w-full"
                    />
                  </div>
                ))}
              </div>
            );
          })}
        </div>
        <PortfolioArrow
          direction="left"
          onSelect={() => move(-1)}
          label={
            projects.length > 1 && start === 0
              ? undefined
              : fa
                ? "بازگشت در پست"
                : "Previous cards"
          }
        />
        <div className="content-brand" data-project={slug}>
          <PortfolioLogos
            compact
            projects={projects}
            position={position.project}
            onSelect={(project) =>
              setPosition((current) => ({
                project,
                card: 0,
                track: current.track + project - current.project,
              }))
            }
          />
          <div
            className="content-progress"
            dir="ltr"
            aria-hidden="true"
            style={{ width: `calc(${count} * var(--step) - var(--gap))` }}
          >
            {Array.from({ length: Math.max(...counts) }, (_, index) => (
              <span key={index} data-unused={index >= count} />
            ))}
            <div
              className="content-progress-active"
              style={{ transform: `translateX(calc(${start} * var(--step)))` }}
            >
              {captions.slice(0, visible).map((_, index) => (
                <span key={index} />
              ))}
            </div>
          </div>
          <output className="sr-only">
            {name} <bdi dir="ltr">{range}</bdi> {fa ? "از" : "of"}{" "}
            {numbers(count)}
          </output>
        </div>
      </div>
    </PortfolioBand>
  );
}
