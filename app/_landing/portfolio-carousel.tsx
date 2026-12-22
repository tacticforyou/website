"use client";

import { useInView, useReducedMotion } from "motion/react";
import {
  type CSSProperties,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { PortfolioArrow } from "./portfolio-arrow";
import { PortfolioLogos } from "./portfolio-logos";
import { projectFrame, type PortfolioProject } from "./portfolio-project";
import {
  LaptopScreen,
  prepareProjectArtwork,
  ProjectArtwork,
} from "./project-artwork";
import { useLandingFavicon } from "./use-landing-favicon";
import { usePortfolioTheme } from "./portfolio-theme";

function projectIndex(position: number, count: number) {
  return ((position % count) + count) % count;
}

export function PortfolioCarousel({
  projects,
  fixedLogosWhenFit = false,
  heading,
  wave,
}: {
  projects: readonly [PortfolioProject, ...PortfolioProject[]];
  fixedLogosWhenFit?: boolean;
  heading: ReactNode;
  wave: ReactNode;
}) {
  const section = useRef<HTMLElement>(null);
  const artwork = useRef<HTMLDivElement>(null);
  const inView = useInView(artwork, { amount: 0.5 });
  const reducedMotion = useReducedMotion();
  const [autoplayStopped, setAutoplayStopped] = useState(false);
  const [ambientActive, setAmbientActive] = useState(false);
  const [{ position, previous, visited }, setNavigation] = useState({
    position: 0,
    previous: 0,
    visited: [0],
  });
  const requestedPosition = useRef(0);
  const requestVersion = useRef(0);
  const pendingAutoplay = useRef(false);
  const nearby = useInView(section, { margin: "250px 0px", once: true });
  const active = projectIndex(position, projects.length);
  const project = projects[active];
  const widestFrameAspect = Math.max(
    ...projects.map((item) => {
      const [width, height] = projectFrame(item);
      return width / height;
    }),
  );
  useEffect(() => {
    if (!nearby) return;
    for (const offset of [-1, 0, 1]) {
      const index = (active + offset + projects.length) % projects.length;
      void prepareProjectArtwork(projects[index]).catch(() => {});
    }
  }, [active, nearby, projects]);

  useEffect(
    () => () => {
      requestVersion.current += 1;
    },
    [],
  );

  function prepare(index: number) {
    void prepareProjectArtwork(projects[index]).catch(() => {});
  }

  const navigate = useCallback(
    (next: number, automatic = false) => {
      pendingAutoplay.current = automatic;
      requestedPosition.current = next;
      const version = ++requestVersion.current;
      const index = projectIndex(next, projects.length);
      void prepareProjectArtwork(projects[index])
        .then(() => {
          if (version !== requestVersion.current) return;
          pendingAutoplay.current = false;
          setNavigation((current) => ({
            position: next,
            previous: current.position,
            visited: current.visited.includes(index)
              ? current.visited
              : [...current.visited, index],
          }));
        })
        .catch((error) => {
          if (version !== requestVersion.current) return;
          pendingAutoplay.current = false;
          requestedPosition.current = position;
          console.error("Unable to load project artwork", error);
        });
    },
    [position, projects],
  );

  const select = useCallback(
    (offset: number) => {
      navigate(requestedPosition.current + offset);
    },
    [navigate],
  );

  const stopAutoplay = useCallback(() => {
    setAutoplayStopped(true);
    // Cancel any automatic slide still decoding, preserving manual selections.
    if (pendingAutoplay.current) {
      requestVersion.current += 1;
      requestedPosition.current = position;
      pendingAutoplay.current = false;
    }
  }, [position]);

  useEffect(() => {
    if (!inView || reducedMotion || autoplayStopped || projects.length < 2)
      return;

    let timer: number | undefined;
    // Focus inside a cross-origin preview doesn't bubble to the section.
    function checkPreviewFocus() {
      if (section.current?.querySelector("iframe:focus")) stopAutoplay();
    }
    function restart() {
      window.clearInterval(timer);
      if (document.hidden) return;
      timer = window.setInterval(() => {
        if (document.hidden || requestedPosition.current !== position) return;
        if (section.current?.matches(":focus-within")) return stopAutoplay();
        navigate(position + 1, true);
      }, 8000);
    }

    restart();
    window.addEventListener("blur", checkPreviewFocus);
    document.addEventListener("visibilitychange", restart);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("blur", checkPreviewFocus);
      document.removeEventListener("visibilitychange", restart);
    };
  }, [
    stopAutoplay,
    autoplayStopped,
    inView,
    position,
    projects.length,
    reducedMotion,
    navigate,
  ]);

  function selectProject(index: number) {
    const current = requestedPosition.current;
    const currentIndex = projectIndex(current, projects.length);
    const distance = (index - currentIndex + projects.length) % projects.length;
    navigate(
      current +
        (distance > projects.length / 2
          ? distance - projects.length
          : distance),
    );
  }

  return (
    <PortfolioBand
      projects={projects}
      active={active}
      sectionRef={section}
      onInteract={stopAutoplay}
      heading={heading}
      wave={wave}
    >
      <div
        dir="rtl"
        data-laptop={projects[0].image.wide}
        className="mt-[calc(38*var(--u))] grid grid-cols-[minmax(0,1fr)_minmax(0,calc(694*var(--u)))_minmax(0,1fr)] place-items-center gap-x-4 data-[laptop=true]:mt-[calc(80*var(--u))] max-[600px]:grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] max-[600px]:gap-x-2 max-[600px]:gap-y-6 studio-tablet:studio-mobile:grid-cols-[minmax(0,1fr)_minmax(0,7fr)_minmax(0,1fr)] studio-tablet:studio-mobile:gap-x-[0.45rem]"
      >
        <div
          className={project.preview ? "studio-laptop-stage" : "contents"}
          data-ambient={ambientActive || undefined}
          onPointerLeave={() => setAmbientActive(false)}
        >
          <PortfolioArrow
            direction="right"
            position={position}
            onSelect={() => select(1)}
            onPrepare={() => prepare((active + 1) % projects.length)}
          />
          <div
            ref={artwork}
            data-preview={!!project.preview}
            className="relative w-full max-[600px]:col-span-full max-[600px]:col-start-1 max-[600px]:row-start-1"
            style={{ aspectRatio: widestFrameAspect }}
          >
            {project.preview ? (
              <ProjectArtwork
                project={project}
                active
                initial
                widestAspect={widestFrameAspect}
              >
                <LaptopScreen
                  onDisplayEnter={() => setAmbientActive(true)}
                  projects={projects}
                  visited={visited}
                  active={active}
                  previous={projectIndex(previous, projects.length)}
                  direction={position > previous ? "next" : "previous"}
                />
              </ProjectArtwork>
            ) : (
              projects.map((item, index) =>
                visited.includes(index) ? (
                  <ProjectArtwork
                    key={item.name}
                    project={item}
                    active={active === index}
                    initial={index === 0}
                    widestAspect={widestFrameAspect}
                  />
                ) : null,
              )
            )}
          </div>
          <PortfolioArrow
            direction="left"
            position={position}
            onSelect={() => select(-1)}
            onPrepare={() =>
              prepare((active - 1 + projects.length) % projects.length)
            }
          />
        </div>
        <PortfolioLogos
          projects={projects}
          fixedLogosWhenFit={fixedLogosWhenFit}
          position={position}
          onSelect={selectProject}
          onPrepare={prepare}
        />
      </div>
      <output className="sr-only">{project.name}</output>
    </PortfolioBand>
  );
}

export function PortfolioBand({
  projects,
  active = 0,
  sectionRef,
  onInteract,
  heading,
  children,
  wave,
}: {
  projects: readonly Pick<PortfolioProject, "name" | "color" | "leftColor">[];
  active?: number;
  sectionRef?: RefObject<HTMLElement | null>;
  onInteract?: () => void;
  heading: ReactNode;
  children: ReactNode;
  wave: ReactNode;
}) {
  const localSection = useRef<HTMLElement>(null);
  const section = sectionRef ?? localSection;
  const project = projects[active];
  const { setColor, setSection } = usePortfolioTheme();
  useLandingFavicon(section, project.color);

  useEffect(() => {
    setSection(section.current);
    return () => setSection(null);
  }, [section, setSection]);

  useEffect(() => {
    setColor(project.color);
    return () => setColor(undefined);
  }, [project.color, setColor]);

  return (
    <section
      ref={section}
      id="work"
      aria-labelledby="work-title"
      onPointerEnter={onInteract}
      onPointerDownCapture={onInteract}
      onFocusCapture={onInteract}
      onClickCapture={onInteract}
      className="studio-band studio-portfolio overflow-visible pt-[calc(25*var(--u))] pb-[calc(114*var(--u))] studio-mobile:pt-10 studio-mobile:pb-12"
    >
      <div
        aria-hidden="true"
        className="studio-project-backdrop pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
      >
        {projects.map(({ name, color, leftColor }, index) => (
          <div
            key={name}
            className="studio-project-gradient absolute inset-0 opacity-0 first:opacity-100 data-[active=true]:opacity-100 motion-safe:[transition:opacity_var(--studio-fade)]"
            data-active={active === index}
            data-two-tone={Boolean(leftColor)}
            style={
              {
                "--project-color": color,
                "--project-left": leftColor,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div className="studio-shell relative">
        {heading}
        {children}
      </div>
      {wave}
    </section>
  );
}
