"use client";

import {
  domAnimation,
  LazyMotion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
  type MotionStyle,
} from "motion/react";
import * as m from "motion/react-m";
import {
  useEffect,
  useRef,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import { followLogo } from "./logo-motion";
import { useCopy } from "./use-copy";
import { Art } from "./components/art";

export type PortfolioLogo = {
  asset: string;
  width: number;
  height: number;
  // Horizontal bounds of the compact mark in the original SVG.
  symbolLeft?: number;
  symbolWidth: number;
};

type LogoProject = { name: string; logo: PortfolioLogo };

const mobileLogoQuery = "(max-width: 760px)";
const phoneLogoQuery = "(width < 600px)";

function subscribeToLogoViewport(onChange: () => void) {
  const queries = [mobileLogoQuery, phoneLogoQuery].map((query) =>
    window.matchMedia(query),
  );
  queries.forEach((query) => query.addEventListener("change", onChange));
  return () =>
    queries.forEach((query) => query.removeEventListener("change", onChange));
}

function getVisibleLogoCount() {
  if (window.matchMedia(phoneLogoQuery).matches) return 1;
  return window.matchMedia(mobileLogoQuery).matches ? 3 : 5;
}

function getServerLogoCount() {
  return 5;
}

function cyclicOffset(index: number, position: number, count: number) {
  const half = count / 2;
  return ((((index - position + half) % count) + count) % count) - half;
}

function PortfolioLogoItem({
  project,
  index,
  count,
  position,
  progress,
  visibleCount,
  fixed,
  monochrome,
  centerPair,
  onSelect,
  onPrepare,
}: {
  project: LogoProject;
  index: number;
  count: number;
  position: number;
  progress: MotionValue<number>;
  visibleCount: number;
  fixed: boolean;
  monochrome: boolean;
  centerPair: boolean;
  onSelect: (index: number) => void;
  onPrepare?: (index: number) => void;
}) {
  const { ui } = useCopy();
  // With two logos, keep the other one on its own side of the active logo.
  const offset = useTransform(progress, (value) =>
    centerPair ? index - value : cyclicOffset(index, value, count),
  );
  const x = useTransform(offset, (value) => `${value * 100 - 50}%`);
  const scale = useTransform(offset, [-1, 0, 1], [0.8, 1.2, 0.8]);
  const opacity = useTransform(offset, (value) => {
    const distance = Math.abs(value);
    if (visibleCount === 1) return Math.max(0, 1 - distance);
    if (distance <= 1) return 1 - 0.34 * distance;
    if (fixed) return 0.66;
    const half = count / 2;
    // Keep the outer logos legible at rest and fade them only as they wrap.
    const fadeStart = Math.min(2, Math.floor((count - 1) / 2));
    return 0.66 * Math.min(1, (half - distance) / (half - fadeStart));
  });
  const targetOffset = cyclicOffset(index, position, count);
  const isActive = targetOffset === 0;
  const isVisible = fixed || Math.abs(targetOffset) <= (visibleCount - 1) / 2;

  return (
    <m.li
      aria-hidden={!isVisible}
      inert={!isVisible}
      className="absolute top-0 left-1/2 flex h-full w-1/5 items-center justify-center px-[min(1rem,1vw)] max-[600px]:w-5/6 studio-tablet:studio-mobile:w-1/3"
      style={
        {
          x: fixed ? `${(index - count / 2) * 100}%` : x,
          scale,
          "--project-logo-opacity": opacity,
        } as MotionStyle
      }
    >
      <button
        type="button"
        aria-label={`${ui.showProject} ${project.name}`}
        aria-pressed={isActive}
        onClick={() => onSelect(index)}
        onPointerEnter={() => onPrepare?.(index)}
        onFocus={() => onPrepare?.(index)}
        className="group flex size-full cursor-pointer items-center justify-center rounded-xl focus-visible:-outline-offset-8 focus-visible:outline-studio-focus"
      >
        <span
          className="studio-project-logo group-hover:opacity-100 group-focus-visible:opacity-100"
          data-active={isActive}
          style={
            {
              "--project-logo-aspect": project.logo.width / project.logo.height,
              "--project-logo-symbol-left": `${(100 * (project.logo.symbolLeft ?? 0)) / project.logo.width}%`,
              "--project-logo-symbol-width": `${(100 * project.logo.symbolWidth) / project.logo.width}%`,
            } as CSSProperties
          }
        >
          {monochrome ? (
            <span
              className="absolute inset-0 bg-current"
              style={{
                mask: `url("/images/landing/${project.logo.asset}") center / contain no-repeat`,
              }}
            />
          ) : (
            <Art
              className="absolute inset-0 size-full"
              name={project.logo.asset}
              sizes="(max-width: 760px) 50vw, 280px"
            />
          )}
        </span>
      </button>
    </m.li>
  );
}

export function PortfolioLogos({
  projects,
  position,
  compact = false,
  fixedLogosWhenFit = false,
  onSelect,
  onPrepare,
}: {
  projects: readonly LogoProject[];
  position: number;
  compact?: boolean;
  fixedLogosWhenFit?: boolean;
  onSelect: (index: number) => void;
  onPrepare?: (index: number) => void;
}) {
  const { ui } = useCopy();
  const progress = useMotionValue(position);
  const target = useRef(position);
  const reduceMotion = useReducedMotion();
  const viewportCount = useSyncExternalStore(
    subscribeToLogoViewport,
    getVisibleLogoCount,
    getServerLogoCount,
  );
  const visibleCount = compact ? Math.max(3, viewportCount) : viewportCount;
  const fixed = fixedLogosWhenFit && projects.length <= visibleCount;
  const rowAspect = Math.min(
    5.3,
    Math.max(...projects.map(({ logo }) => logo.width / logo.height)),
  );

  useEffect(() => {
    target.current = position;
    if (reduceMotion) progress.set(position);
  }, [position, progress, reduceMotion]);

  useEffect(() => {
    if (reduceMotion) return;
    return followLogo(
      progress.get(),
      () => target.current,
      (value) => progress.set(value),
      0.0001, // Logo positions are measured in slots, not pixels.
    );
  }, [progress, reduceMotion]);

  return (
    <LazyMotion features={domAnimation} strict>
      <ul
        aria-label={ui.projectLogos}
        className={
          compact
            ? "studio-project-logos relative w-full overflow-hidden"
            : "studio-project-logos relative col-span-full mx-auto mt-[calc(94*var(--u))] h-[calc(70*var(--u))] w-full overflow-hidden max-[600px]:col-span-1 max-[600px]:col-start-2 max-[600px]:row-start-2 max-[600px]:mt-0 studio-mobile:h-12 studio-compact:h-10 studio-tablet:studio-mobile:mt-8"
        }
        dir="ltr"
        style={{ "--row-logo-aspect": rowAspect } as CSSProperties}
      >
        {projects.map((project, index) => (
          <PortfolioLogoItem
            key={project.name}
            project={project}
            index={index}
            count={projects.length}
            position={position}
            progress={progress}
            visibleCount={visibleCount}
            fixed={fixed}
            monochrome={compact}
            centerPair={!fixed && compact && projects.length === 2}
            onSelect={onSelect}
            onPrepare={onPrepare}
          />
        ))}
      </ul>
    </LazyMotion>
  );
}
