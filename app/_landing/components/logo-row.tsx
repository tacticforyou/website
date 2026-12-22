"use client";

import { useEffect, useRef } from "react";
import { Art } from "./art";

const clientLogos = [
  { word: "Magny", asset: "logo-magny.svg" },
  { word: "Aura", asset: "logo-aura.svg" },
  { word: "Exilex", asset: "logo-exilex.svg" },
  { word: "Cryptolemos", asset: "logo-cryptolemos.svg" },
  { word: "Visa2Go", asset: "logo-visa2go.svg" },
];

export function LogoRow({ featuredProject }: { featuredProject?: string }) {
  const row = useRef<HTMLUListElement>(null);
  const activeLogo = useRef<number | null>(null);

  useEffect(() => {
    const list = row.current;
    if (!list || featuredProject) return;
    const hero = list.closest(".studio-hero");
    const wave = hero?.querySelector<HTMLElement>(":scope > .studio-wave");
    if (!hero || !wave) return;

    let offsets: number[] = [];
    const measure = () => {
      const band = hero.getBoundingClientRect();
      const center = band.left + band.width / 2;
      offsets = Array.from(list.children, (item) => {
        const logo = item.getBoundingClientRect();
        return logo.left + logo.width / 2 - center;
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(hero);
    observer.observe(list);

    let previousTime = performance.now();
    let follow = 0;
    let position = 0;
    const tick = (now: number) => {
      const elapsed = Math.min(50, Math.max(0, now - previousTime));
      previousTime = now;
      const active = activeLogo.current;
      const target = active === null ? 0 : offsets[active];

      // Smooth the target as well as the position so retargeting keeps momentum.
      if (position !== target || follow !== target) {
        follow += (target - follow) * (1 - Math.exp(-elapsed / 80));
        position += (follow - position) * (1 - Math.exp(-elapsed / 135));
        if (
          Math.abs(target - follow) < 0.05 &&
          Math.abs(target - position) < 0.05
        ) {
          position = follow = target;
        }
        wave.style.setProperty("--logo-offset", `${position}px`);
      }
      frame = requestAnimationFrame(tick);
    };
    let frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      wave.style.removeProperty("--logo-offset");
    };
  }, [featuredProject]);

  return (
    <ul
      ref={row}
      onPointerLeave={() => {
        activeLogo.current = null;
      }}
      className={
        "mx-auto grid items-center justify-items-center gap-(--logo-gap) [--logo-gap:0.6rem] studio-mobile:mt-8 studio-compact:[--logo-gap:0.35rem] " +
        (featuredProject
          ? "mt-[calc(94*var(--u))] w-full grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]"
          : "studio-hero-logos grid-cols-5")
      }
      dir="ltr"
    >
      {clientLogos.map(({ word, asset }, index) =>
        featuredProject && word === "Exilex" ? (
          <li key={word} className="w-[min(100%,calc(278*var(--u)))]">
            {featuredProject === "Prevaisor" ? (
              <Art
                className="h-[calc(55*var(--u))] studio-mobile:h-[2.4rem] studio-compact:h-[1.85rem]"
                name="logo-previsore.svg"
                alt={featuredProject}
                sizes="150px"
              />
            ) : (
              <span className="grid h-[calc(55*var(--u))] place-items-center text-center font-sans text-[clamp(0.65rem,1.55vw,1.5rem)] leading-tight font-bold text-white studio-mobile:h-[2.4rem] studio-compact:h-[1.85rem]">
                {featuredProject}
              </span>
            )}
          </li>
        ) : (
          <li
            key={word}
            onPointerEnter={(event) => {
              if (!featuredProject && event.pointerType === "mouse")
                activeLogo.current = index;
            }}
            className={
              featuredProject
                ? "w-[min(90%,calc(139*var(--u)))] opacity-66"
                : "w-[calc(100%+var(--logo-gap))] px-[calc(var(--logo-gap)/2)] opacity-90 motion-safe:[transition:opacity_var(--studio-fade)] motion-safe:hover:opacity-100"
            }
          >
            <Art
              className={
                "mx-auto h-[calc(55*var(--u))] studio-mobile:h-[2.4rem] studio-compact:h-[1.85rem] " +
                (featuredProject ? "" : "w-[min(90%,calc(120*var(--u)))]")
              }
              name={asset}
              alt={word}
              sizes="150px"
            />
          </li>
        ),
      )}
    </ul>
  );
}
