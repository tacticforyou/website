"use client";

import Image, { getImageProps } from "next/image";
import {
  domAnimation,
  LazyMotion,
  useInView,
  useReducedMotion,
} from "motion/react";
import * as m from "motion/react-m";
import {
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type RefObject,
  type ReactNode,
} from "react";
import { imageQuality } from "@/lib/image-quality";
import { useCopy } from "./use-copy";
import { WebsiteWalkthrough } from "./website-walkthrough";
import {
  artworkDelays,
  artworkMovement,
  artworkVisibility,
} from "./project-artwork-motion";
import {
  projectFrame,
  type ArtworkBounds,
  type ArtworkLayer,
  type PortfolioProject,
} from "./portfolio-project";

const preparedImages = new Map<string, Promise<void>>();

function layerImage(
  layer: Pick<ArtworkLayer, "src" | "width" | "height" | "bounds">,
  frameWidth: number,
) {
  const fraction = layer.bounds[2] / frameWidth;
  return {
    src: layer.src,
    width: Math.ceil(layer.width),
    height: Math.ceil(layer.height),
    alt: "",
    quality: imageQuality,
    sizes: `(max-width: 599px) ${Math.ceil(fraction * 100)}vw, (max-width: 760px) ${Math.ceil(fraction * 74)}vw, (max-width: 1920px) ${Math.ceil(fraction * 39)}vw, ${Math.ceil(fraction * 750)}px`,
  };
}

function decodeImage(props: { src: string; srcSet?: string; sizes?: string }) {
  const key =
    props.src +
    (props.srcSet ? `:${window.innerWidth}:${window.devicePixelRatio}` : "");
  const existing = preparedImages.get(key);
  if (existing) return existing;
  const image = new window.Image();
  image.decoding = "async";
  if (props.sizes) image.sizes = props.sizes;
  if (props.srcSet) image.srcset = props.srcSet;
  image.src = props.src;
  const ready = image.decode().catch((error) => {
    preparedImages.delete(key);
    throw error;
  });
  preparedImages.set(key, ready);
  return ready;
}

// Wait for the selected artwork to decode before starting its entrance.
// Repeated navigation shares the same in-flight requests.
export async function prepareProjectArtwork(project: PortfolioProject) {
  if (project.preview) {
    await decodeImage({ src: project.preview.poster });
    return;
  }
  const scene = project.scene;
  if (!scene) {
    await decodeImage(
      getImageProps({
        src: project.image.src,
        width: project.image.width,
        height: project.image.height,
        alt: "",
        quality: imageQuality,
        sizes: "(max-width: 599px) 100vw, (max-width: 760px) 74vw, 39vw",
      }).props,
    );
    return;
  }
  await Promise.all(
    scene.layers.map((layer) =>
      decodeImage(getImageProps(layerImage(layer, scene.width)).props),
    ),
  );
}

function position(
  bounds: ArtworkBounds,
  width: number,
  height: number,
): CSSProperties {
  return {
    left: `${(100 * bounds[0]) / width}%`,
    top: `${(100 * bounds[1]) / height}%`,
    width: `${(100 * bounds[2]) / width}%`,
    height: `${(100 * bounds[3]) / height}%`,
  };
}

function ArtworkPiece({
  layer,
  width,
  height,
  reduced,
  delay,
  parent,
  children,
}: {
  layer: ArtworkLayer;
  width: number;
  height: number;
  reduced: boolean;
  delay: number;
  parent?: ArtworkLayer;
  children?: ReactNode;
}) {
  const clip = layer.clip;
  const viewport = clip?.bounds;
  const relative: ArtworkBounds = viewport
    ? [
        layer.bounds[0] - viewport[0],
        layer.bounds[1] - viewport[1],
        layer.bounds[2],
        layer.bounds[3],
      ]
    : parent
      ? [
          layer.bounds[0] - parent.bounds[0],
          layer.bounds[1] - parent.bounds[1],
          layer.bounds[2],
          layer.bounds[3],
        ]
      : layer.bounds;
  const localWidth = viewport?.[2] ?? parent?.bounds[2] ?? width;
  const localHeight = viewport?.[3] ?? parent?.bounds[3] ?? height;
  const piece = (
    <m.div
      data-artwork-layer={layer.id}
      className="absolute"
      variants={artworkMovement(layer, reduced, delay)}
      style={{
        ...position(relative, localWidth, localHeight),
        clipPath: layer.sourceClip
          ? `polygon(${layer.sourceClip.map(([x, y]) => `${x}% ${y}%`).join(", ")})`
          : undefined,
      }}
    >
      <Image
        {...layerImage(layer, width)}
        loading="lazy"
        draggable={false}
        className="block size-full"
      />
      {children}
    </m.div>
  );
  return viewport ? (
    <div
      className="absolute"
      style={{
        ...position(
          parent
            ? [
                viewport[0] - parent.bounds[0],
                viewport[1] - parent.bounds[1],
                viewport[2],
                viewport[3],
              ]
            : viewport,
          parent?.bounds[2] ?? width,
          parent?.bounds[3] ?? height,
        ),
        ...(clip
          ? {
              overflow: "clip",
              borderRadius: `${clip.radius.map((r) => `${(100 * r) / clip.bounds[2]}%`).join(" ")} / ${clip.radius.map((r) => `${(100 * r) / clip.bounds[3]}%`).join(" ")}`,
            }
          : {}),
      }}
    >
      {piece}
    </div>
  ) : (
    piece
  );
}

const desktopWidth = 1440;
// Display opening in the 1160 × 653 laptop artwork.
const displayBounds = position([180, 48, 800, 494], 1160, 653);
const touchQuery = "(max-width: 760px) and (pointer: coarse)";

function subscribeToTouch(change: () => void) {
  const media = window.matchMedia(touchQuery);
  media.addEventListener("change", change);
  return () => media.removeEventListener("change", change);
}

function fitDesktopPreview(screen: HTMLDivElement | null) {
  if (!screen) return;

  // All slides share one opening, including previews mounted while hidden.
  const observer = new ResizeObserver(([entry]) => {
    const width = entry.contentRect.width;
    if (width > 0)
      screen.style.setProperty("--preview-scale", String(width / desktopWidth));
  });
  observer.observe(screen);
  return () => observer.disconnect();
}

function WebsitePage({
  preview,
  ambient,
  title,
  active,
  slide,
  nearby,
  awaitingTap,
}: {
  preview: NonNullable<PortfolioProject["preview"]>;
  ambient: RefObject<HTMLCanvasElement | null>;
  title: string;
  active: boolean;
  slide?: "next" | "previous";
  nearby: boolean;
  awaitingTap: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  const interactive = !preview.video;
  const showPoster = !interactive || !loaded;
  const { ui } = useCopy();
  return (
    <div
      className="studio-website-page pointer-events-auto absolute inset-0 overflow-hidden overscroll-y-contain bg-black"
      inert={!active || awaitingTap}
      aria-hidden={!active}
      data-slide={slide}
    >
      {showPoster && (
        <Image
          src={preview.poster}
          alt=""
          width={desktopWidth}
          height={900}
          unoptimized
          draggable={false}
          data-loading={interactive && !loaded}
          className="block h-auto w-full touch-pinch-zoom"
        />
      )}
      {preview.video ? (
        <a
          href={preview.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${title} — ${ui.openProjectWebsite}`}
          className="studio-website-link absolute inset-0"
        >
          {nearby && (
            <WebsiteWalkthrough
              video={preview.video}
              active={active}
              ambient={ambient}
            />
          )}
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 18 18 6M6 6h12v12" />
          </svg>
        </a>
      ) : (
        nearby && (
          <div
            className="absolute top-0 left-0 origin-top-left [transform:scale(var(--preview-scale,0))]"
            style={{
              width: desktopWidth,
              height: 900,
              visibility: showPoster ? "hidden" : undefined,
              backgroundColor: preview.background,
            }}
          >
            <iframe
              title={title}
              src={preview.url}
              onLoad={() => setLoaded(true)}
              referrerPolicy="no-referrer"
              sandbox="allow-scripts allow-same-origin allow-forms"
              className="block size-full border-0"
            />
          </div>
        )
      )}
    </div>
  );
}

export function LaptopScreen({
  onDisplayEnter,
  projects,
  visited,
  active,
  previous,
  direction,
}: {
  onDisplayEnter: () => void;
  projects: readonly PortfolioProject[];
  visited: readonly number[];
  active: number;
  previous: number;
  direction: "next" | "previous";
}) {
  const screen = useRef<HTMLDivElement>(null);
  const ambient = useRef<HTMLCanvasElement>(null);
  const { ui } = useCopy();
  const preview = projects[active].preview;
  const nearby = useInView(screen, { once: true, margin: "500px 0px" });
  // Keep swipes on the page until the first tap unlocks the live iframes.
  const touch = useSyncExternalStore(
    subscribeToTouch,
    () => window.matchMedia(touchQuery).matches,
    () => false,
  );
  const [activated, setActivated] = useState(false);
  return (
    <>
      {preview && nearby && (
        <div
          aria-hidden="true"
          className="studio-website-ambient absolute -z-10"
          style={displayBounds}
        >
          {[previous, active].map((index, layer) => {
            const source = projects[index].preview;
            if (!source || (layer === 0 && previous === active)) return null;
            return (
              <canvas
                key={source.poster}
                ref={index === active ? ambient : undefined}
                width={32}
                height={20}
                className="absolute inset-0 size-full bg-cover"
                style={{ backgroundImage: `url("${source.poster}")` }}
              />
            );
          })}
        </div>
      )}
      <div
        ref={screen}
        className="absolute isolate"
        style={displayBounds}
        onPointerEnter={(event) => {
          if (event.pointerType !== "touch") onDisplayEnter();
        }}
      >
        {/* Cover the original wallpaper behind the antialiased screen edge. */}
        <div className="absolute -inset-px bg-black" />
        <div
          ref={fitDesktopPreview}
          className="absolute inset-0 overflow-hidden rounded-[2%/3.2%]"
        >
          {projects.map(({ name, preview }, index) =>
            preview && visited.includes(index) ? (
              <WebsitePage
                key={name}
                title={name}
                preview={preview}
                ambient={ambient}
                nearby={nearby}
                awaitingTap={touch && !activated && !preview.video}
                active={index === active}
                slide={
                  previous !== active &&
                  (index === previous || index === active)
                    ? direction
                    : undefined
                }
              />
            ) : null,
          )}
          {touch && preview && !preview.video && (
            <button
              type="button"
              aria-label={`${projects[active].name} — ${ui.activateProjectWebsite}`}
              disabled={activated}
              onClick={() => setActivated(true)}
              className="studio-preview-tap pointer-events-auto absolute inset-0 z-10 grid touch-manipulation place-items-center bg-black/30 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white disabled:pointer-events-none disabled:opacity-0 motion-safe:transition-opacity motion-safe:duration-300"
            >
              <span className="relative size-[calc(3.5rem/var(--studio-wide-scale,1))]">
                <Image
                  src="/images/landing/tap-glove.webp"
                  alt=""
                  width={192}
                  height={192}
                  unoptimized
                  draggable={false}
                  className="size-full drop-shadow-md"
                />
              </span>
            </button>
          )}
          <div className="absolute top-0 left-1/2 z-10 h-[3.2%] w-[10.6%] -translate-x-1/2 rounded-b-[10%_40%] bg-black" />
        </div>
      </div>
    </>
  );
}

export function ProjectArtwork({
  children,
  project,
  active,
  initial,
  widestAspect,
}: {
  children?: ReactNode;
  project: PortfolioProject;
  active: boolean;
  initial: boolean;
  widestAspect: number;
}) {
  const reduced = !!useReducedMotion();
  const [width, height] = projectFrame(project);
  const scene = project.scene;
  const [left, top] = project.image.cardBounds;
  const delays = scene ? artworkDelays(scene.layers) : [];
  return (
    <LazyMotion features={domAnimation} strict>
      <m.figure
        data-project-artwork={project.name}
        data-active={active}
        inert={!active}
        aria-hidden={!active}
        className="pointer-events-none absolute top-1/2 left-1/2 h-full -translate-1/2"
        style={{ width: `${(100 * width) / height / widestAspect}%` }}
        initial={initial ? false : "hidden"}
        animate={active ? "shown" : "hidden"}
        variants={artworkVisibility(reduced)}
      >
        <figcaption className="sr-only">{project.alt}</figcaption>
        {scene ? (
          scene.layers
            .filter((layer) => !layer.parent)
            .map((layer) => (
              <ArtworkPiece
                key={layer.id}
                layer={layer}
                width={width}
                height={height}
                reduced={reduced}
                delay={delays[scene.layers.indexOf(layer)]}
              >
                {scene.layers
                  .filter((child) => child.parent === layer.id)
                  .map((child) => (
                    <ArtworkPiece
                      key={child.id}
                      layer={child}
                      parent={layer}
                      width={width}
                      height={height}
                      reduced={reduced}
                      delay={delays[scene.layers.indexOf(child)]}
                    />
                  ))}
              </ArtworkPiece>
            ))
        ) : (
          <m.div
            className="absolute inset-0"
            variants={artworkMovement(
              {
                id: "temporary-poster",
                src: project.image.src,
                width: project.image.width,
                height: project.image.height,
                bounds: [0, 0, width, height],
                motion: "panel",
                delay: 0.04,
              },
              reduced,
              0.04,
            )}
          >
            <div
              className="absolute"
              data-wide={project.image.wide}
              style={position(
                [-left, -top, project.image.width, project.image.height],
                width,
                height,
              )}
            >
              <Image
                src={project.image.src}
                width={project.image.width}
                height={project.image.height}
                alt=""
                loading="lazy"
                quality={imageQuality}
                sizes={
                  project.image.wide
                    ? "(max-width: 960px) 95vw, 60vw"
                    : "(max-width: 599px) 100vw, (max-width: 760px) 74vw, 39vw"
                }
                draggable={false}
                className="block size-full"
              />
              {children}
            </div>
          </m.div>
        )}
      </m.figure>
    </LazyMotion>
  );
}
