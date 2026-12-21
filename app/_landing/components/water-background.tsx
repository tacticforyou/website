"use client";

import Image from "next/image";
import { paintEditorialScene, type LineLayout } from "./water-scene";
import { useEffect, useId, useRef, type ReactNode } from "react";
import {
  createWaterWebGLRenderer,
  scheduleWaterPreparation,
  type WaterScenePainter,
} from "./water-webgl";

type WaterPoint = { x: number; y: number };
type WaterTap = {
  pointerId: number;
  x: number;
  y: number;
  startedAt: number;
  scrollX: number;
  scrollY: number;
};

const simulationStep = 1000 / 60;
const tapMovement = 10;
const tapDuration = 500;
const activationImpulse = 1;
const activationRadius = 72;
const rippleIntensity = 0.8;
const spreadResponse = 0.06;
const refractionScale = 28 * rippleIntensity;
const waterLight = { x: -0.5, y: -0.5, z: Math.SQRT1_2 };
const highlightOpacity = 0.22 * rippleIntensity;
const shadowOpacity = 0.17 * rippleIntensity;
const neutralLight = 128 / 255;

function smoothstep(value: number) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

export function EditorialWaterBackground({
  layout,
}: {
  layout: "collection" | "detail";
}) {
  return (
    <WaterBackground
      className={layout === "detail" ? "detail-water" : "collection-water"}
      layout={layout}
      paintScene={paintEditorialScene}
    />
  );
}

export function WaterBackground({
  children,
  className,
  paintScene,
  prepareOnTouchDevices = false,
  mirrorLines = false,
  layout = "panorama",
}: {
  children?: ReactNode;
  className: string;
  paintScene: WaterScenePainter;
  layout?: LineLayout;
  prepareOnTouchDevices?: boolean;
  mirrorLines?: boolean;
}) {
  const backgroundRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<SVGFEImageElement>(null);
  const displacementRef = useRef<SVGFEDisplacementMapElement>(null);
  const filterId = useId();

  useEffect(() => {
    const background = backgroundRef.current;
    const map = mapRef.current;
    const displacement = displacementRef.current;
    // Mount directly inside the section that should receive pointer movements.
    const section = background?.parentElement;
    if (!background || !map || !displacement || !section) return;

    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = matchMedia("(any-hover: hover) and (any-pointer: fine)");
    let gpu: ReturnType<typeof createWaterWebGLRenderer> = null;
    let backend: "webgl" | "svg" | null = null;
    let fallback: {
      canvas: HTMLCanvasElement;
      context: CanvasRenderingContext2D;
      pixels: ImageData;
      edgeFade: Float32Array<ArrayBuffer>;
    } | null = null;

    let width = 0;
    let height = 0;
    let cellSize = 1;
    let current = new Float32Array(0);
    let previous = new Float32Array(0);
    let sourceActivity = new Float32Array(0);
    let damping = new Float32Array(0);
    let frame = 0;
    let lastFrame = 0;
    let accumulatedTime = 0;
    let strength = 0;
    let spread = 1;
    let targetSpread = 1;
    let restingTime = 0;
    let target: WaterPoint | null = null;
    let lastPoint: WaterPoint | null = null;
    let motionOrigin: WaterPoint | null = null;
    let pendingTap: WaterTap | null = null;
    let visible = false;
    let cancelWarmup: (() => void) | undefined;
    let activated = false;

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      lastFrame = 0;
      accumulatedTime = 0;
      strength = 0;
      spread = 1;
      targetSpread = 1;
      restingTime = 0;
      activated = false;
      motionOrigin = null;
      current.fill(0);
      previous.fill(0);
      sourceActivity.fill(0);
      if (backend === "svg") clearSvg();
      if (backend === "webgl") gpu?.hide();
      backend = null;
    }

    function clear() {
      stop();
      target = null;
      lastPoint = null;
      pendingTap = null;
    }

    function clearSvg() {
      background!.style.removeProperty("filter");
      map!.removeAttribute("href");
      displacement!.setAttribute("scale", "0");
    }

    function updateEligibility() {
      clear();
      cancelWarmup?.();
      cancelWarmup = undefined;
      if (!visible || document.hidden || motion.matches) {
        if (
          gpu &&
          (gpu.preparing || (prepareOnTouchDevices && motion.matches))
        ) {
          gpu.dispose();
          gpu = null;
        }
        return;
      }
      if (pointer.matches) ensureGpu();
      else if (prepareOnTouchDevices && !gpu && navigator.maxTouchPoints) {
        // Wait for the responsive sources already selected by the browser.
        // A failed decode leaves the normal on-demand path intact.
        const images = [...background!.querySelectorAll("img")];
        const decoded = Promise.all(images.map((image) => image.decode()));
        let cancelled = false;
        cancelWarmup = () => {
          cancelled = true;
        };
        void decoded.then(
          () => {
            if (!cancelled && !gpu) {
              cancelWarmup = scheduleWaterPreparation(() => ensureGpu(true));
            }
          },
          () => undefined,
        );
      }
    }

    function ensureGpu(inBackground = false) {
      if (!gpu && !motion.matches) {
        gpu = createWaterWebGLRenderer(background!, paintScene, {
          refractionScale,
          highlightOpacity,
          shadowOpacity,
          waterLight,
        });
        if (width && height) gpu?.resize(width, height, inBackground);
      }
    }

    function ensureFallback() {
      if (fallback) return fallback;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context) return null;
      const pixels = context.createImageData(width, height);
      const edgeFade = new Float32Array(width * height);
      for (let i = 0; i < pixels.data.length; i += 4) {
        pixels.data[i] = 128;
        pixels.data[i + 1] = 128;
        pixels.data[i + 2] = 128;
        pixels.data[i + 3] = 255;
      }
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const edge = Math.min(x, y, width - 1 - x, height - 1 - y);
          edgeFade[y * width + x] = smoothstep(edge / 8);
        }
      }
      fallback = { canvas, context, pixels, edgeFade };
      return fallback;
    }

    function resize() {
      clear();
      const bounds = background!.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      // Square simulation cells keep the waves circular at every section aspect ratio.
      width = Math.min(192, Math.max(64, Math.round(bounds.width / 6)));
      height = Math.max(2, Math.round((width * bounds.height) / bounds.width));
      cellSize = bounds.width / (width - 1);
      current = new Float32Array(width * height);
      previous = new Float32Array(width * height);
      sourceActivity = new Float32Array(width * height);
      damping = new Float32Array(width * height);
      fallback = null;
      gpu?.resize(width, height);
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const edge = Math.min(x, y, width - 1 - x, height - 1 - y);
          const fade = smoothstep(edge / 8);
          const i = y * width + x;
          // Absorb the wake at the perimeter instead of reflecting sharp rings.
          damping[i] = 0.86 + 0.123 * fade;
        }
      }
    }

    function step() {
      spread += (targetSpread - spread) * (1 - Math.exp(-simulationStep / 140));
      // Keep propagation at or below the existing wave equation's stability limit.
      const propagation = 0.5 * spread * spread;
      // Damped wave equation: each point transfers its height to its neighbours.
      for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
          const i = y * width + x;
          previous[i] =
            (2 * current[i] -
              previous[i] +
              propagation *
                (current[i - 1] +
                  current[i + 1] +
                  current[i - width] +
                  current[i + width] -
                  4 * current[i])) *
            damping[i];
        }
      }
      // Dissipate travelling waves while briefly preserving fresh cursor disturbances.
      // Fade both time levels together so this does not inject a new impulse.
      // A tap needs time to reach the distant faces, especially on narrow screens.
      const decay = 1 - Math.exp(-simulationStep / (activated ? 1900 : 900));
      const cooling = Math.exp(-simulationStep / 180);
      for (let i = 0; i < current.length; i++) {
        const retention = 1 - decay * (1 - sourceActivity[i]);
        previous[i] *= retention;
        current[i] *= retention;
        sourceActivity[i] *= cooling;
      }
      [current, previous] = [previous, current];
    }

    function paint(now: number) {
      frame = 0;
      if (prepareOnTouchDevices && !lastFrame && activated) ensureGpu();
      if (gpu?.preparing) gpu.finishPreparation();
      const delta = lastFrame ? Math.min(now - lastFrame, 50) : simulationStep;
      lastFrame = now;
      accumulatedTime += delta;
      let steps = 0;
      // Keep propagation and pointer input consistent across display refresh rates.
      while (accumulatedTime >= simulationStep) {
        followPointer();
        step();
        accumulatedTime -= simulationStep;
        steps++;
      }
      // Higher-refresh displays do not need duplicate displacement images.
      if (!steps) {
        frame = requestAnimationFrame(paint);
        return;
      }
      const elapsed = steps * simulationStep;
      const useGPU = gpu?.ready ?? false;
      const svg = useGPU ? null : ensureFallback();
      if (!useGPU && !svg) {
        stop();
        return;
      }
      const lightingStrength = strength;

      let energy = 0;
      for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
          const i = y * width + x;
          const dx = current[i - 1] - current[i + 1];
          const dy = current[i - width] - current[i + width];
          energy = Math.max(energy, Math.abs(dx), Math.abs(dy));
          if (useGPU) continue;
          const fade = svg!.edgeFade[i];
          // A soft limit avoids hard creases when several waves overlap.
          svg!.pixels.data[i * 4] = 128 + 110 * Math.tanh(dx * 1.6) * fade;
          svg!.pixels.data[i * 4 + 1] = 128 + 110 * Math.tanh(dy * 1.6) * fade;
          // Use the spare blue channel for light from the upper left at 45 degrees.
          const nx = dx * 0.9;
          const ny = dy * 0.9;
          const normalLength = Math.sqrt(1 + nx * nx + ny * ny);
          const diffuse =
            (nx * waterLight.x + ny * waterLight.y + waterLight.z) /
              normalLength -
            waterLight.z;
          const heightLight = 0.2 * Math.tanh(current[i] * 0.7);
          const light = Math.tanh(diffuse * 2 + heightLight);
          svg!.pixels.data[i * 4 + 2] = 128 + 110 * light * fade * strength;
        }
      }

      const following =
        target &&
        lastPoint &&
        Math.hypot(target.x - lastPoint.x, target.y - lastPoint.y) > 0.01;
      restingTime = following ? 0 : restingTime + elapsed;
      const fadeDuration = activated ? 3200 : 1800;
      if (
        !following &&
        (energy < 0.001 || (restingTime >= fadeDuration && strength < 0.001))
      ) {
        stop();
        return;
      }

      const tail = 1 - smoothstep(restingTime / fadeDuration);
      const envelope = Math.min(1, energy / 0.035) * tail;
      strength += (envelope - strength) * (1 - Math.exp(-elapsed / 110));
      if (useGPU) {
        if (backend === "svg") clearSvg();
        gpu!.render(current, strength, lightingStrength);
        backend = "webgl";
      } else {
        if (backend === "webgl") gpu?.hide();
        svg!.context.putImageData(svg!.pixels, 0, 0);
        map!.setAttribute("href", svg!.canvas.toDataURL());
        displacement!.setAttribute("scale", String(refractionScale * strength));
        if (backend !== "svg") background!.style.filter = `url(#${filterId})`;
        backend = "svg";
      }
      frame = requestAnimationFrame(paint);
    }

    function disturb(x: number, y: number, strength: number, radius = 5) {
      const falloff = (8 * radius * radius) / 25;
      for (let oy = -radius; oy <= radius; oy++) {
        for (let ox = -radius; ox <= radius; ox++) {
          const px = Math.round(x) + ox;
          const py = Math.round(y) + oy;
          if (px < 1 || px >= width - 1 || py < 1 || py >= height - 1) continue;
          const dx = px - x;
          const dy = py - y;
          const weight = Math.exp(-(dx * dx + dy * dy) / falloff);
          const i = py * width + px;
          current[i] += weight * strength;
          sourceActivity[i] = Math.max(sourceActivity[i], weight);
        }
      }
    }

    function followPointer() {
      if (!target || !lastPoint) return;
      const origin = motionOrigin ?? lastPoint;
      const originEase = 1 - Math.exp(-simulationStep / 180);
      motionOrigin = {
        x: origin.x + (lastPoint.x - origin.x) * originEase,
        y: origin.y + (lastPoint.y - origin.y) * originEase,
      };
      const dx = target.x - lastPoint.x;
      const dy = target.y - lastPoint.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 0.01) {
        lastPoint = target;
        return;
      }
      // A short follow-through rounds off sudden direction changes.
      const travel = Math.min(
        10,
        distance * (1 - Math.exp(-simulationStep / 42)),
      );
      const next = {
        x: lastPoint.x + (dx / distance) * travel,
        y: lastPoint.y + (dy / distance) * travel,
      };
      // Measure CSS pixels per millisecond and excursion from a slowly following origin.
      // Short, rapid wiggles stay gentle; fast, broad sweeps reach the existing ceiling.
      const speed = (travel * cellSize) / simulationStep;
      const range =
        Math.hypot(next.x - motionOrigin.x, next.y - motionOrigin.y) * cellSize;
      const speedResponse = smoothstep(speed / 1.25);
      const motionGain =
        0.04 + 0.96 * speedResponse * speedResponse * smoothstep(range / 64);
      targetSpread = 1 - spreadResponse * (1 - motionGain);
      const count = Math.max(1, Math.ceil(travel));
      for (let i = 1; i <= count; i++) {
        const t = i / count;
        disturb(
          lastPoint.x + (next.x - lastPoint.x) * t,
          lastPoint.y + (next.y - lastPoint.y) * t,
          (Math.min(travel, 4) * 0.07 * motionGain) / count,
        );
      }
      lastPoint = next;
    }

    function pointerPoint(event: PointerEvent): WaterPoint | undefined {
      if (
        (event.pointerType !== "mouse" && event.pointerType !== "touch") ||
        motion.matches ||
        (event.pointerType === "mouse" && !pointer.matches) ||
        !visible ||
        document.hidden ||
        !width
      )
        return;

      const bounds = background!.getBoundingClientRect();
      return {
        x: ((event.clientX - bounds.left) / bounds.width) * (width - 1),
        y: ((event.clientY - bounds.top) / bounds.height) * (height - 1),
      };
    }

    function move(event: PointerEvent) {
      if (event.pointerType === "touch") {
        if (
          pendingTap?.pointerId === event.pointerId &&
          Math.hypot(
            event.clientX - pendingTap.x,
            event.clientY - pendingTap.y,
          ) > tapMovement
        )
          pendingTap = null;
        return;
      }
      const point = pointerPoint(event);
      if (!point) return;
      target = point;
      if (!lastPoint) lastPoint = target;
      if (!frame) frame = requestAnimationFrame(paint);
    }

    function press(event: PointerEvent) {
      if (event.button !== 0) return;
      if (event.pointerType === "touch") {
        pendingTap = null;
        if (!event.isPrimary || !pointerPoint(event)) return;
        pendingTap = {
          pointerId: event.pointerId,
          x: event.clientX,
          y: event.clientY,
          startedAt: event.timeStamp,
          scrollX: window.scrollX,
          scrollY: window.scrollY,
        };
        return;
      }
      const point = pointerPoint(event);
      if (!point) return;
      rippleAt(point);
    }

    function rippleAt(point: WaterPoint) {
      activated = true;
      // Keep the initial reach in CSS pixels rather than shrinking with the grid.
      disturb(
        point.x,
        point.y,
        activationImpulse,
        Math.max(5, Math.round(activationRadius / cellSize)),
      );
      targetSpread = 1;
      restingTime = 0;
      if (!frame) frame = requestAnimationFrame(paint);
    }

    function release(event: PointerEvent) {
      if (
        event.pointerType !== "touch" ||
        pendingTap?.pointerId !== event.pointerId
      )
        return;
      const tap = pendingTap;
      pendingTap = null;
      if (
        !event.isPrimary ||
        event.timeStamp - tap.startedAt > tapDuration ||
        Math.hypot(event.clientX - tap.x, event.clientY - tap.y) >
          tapMovement ||
        Math.abs(window.scrollX - tap.scrollX) > 0.5 ||
        Math.abs(window.scrollY - tap.scrollY) > 0.5
      )
        return;
      const point = pointerPoint(event);
      if (!point) return;
      if (!prepareOnTouchDevices) ensureGpu();
      rippleAt(point);
    }

    function cancelOtherTouch(event: PointerEvent) {
      if (
        event.pointerType === "touch" &&
        pendingTap &&
        event.pointerId !== pendingTap.pointerId
      ) {
        pendingTap = null;
      }
    }

    function leave(event: PointerEvent) {
      if (event.pointerType === "touch") {
        if (pendingTap?.pointerId === event.pointerId) pendingTap = null;
        return;
      }
      target = null;
      lastPoint = null;
      motionOrigin = null;
    }

    // The faces are translucent. Cut their silhouettes from the pattern so the
    // stripes cannot show through them. Reuse the image already chosen by Next.
    const portraits = [
      ...background.querySelectorAll<HTMLImageElement>(
        ".studio-hero-face img, .studio-footer-face img",
      ),
    ];
    function fitCutouts() {
      const bounds = background!.getBoundingClientRect();
      for (const img of portraits) {
        if (!img.currentSrc || !img.naturalWidth) continue;
        const mirror = !!img.closest(".studio-hero-face-right");
        const layer = background!.querySelector<HTMLElement>(
          mirror ? ".water-cut-right" : ".water-cut-left",
        );
        if (!layer) continue;
        const rect = img.getBoundingClientRect();
        const left = mirror
          ? bounds.right - rect.right
          : rect.left - bounds.left;
        layer.style.mask = `linear-gradient(black,black) subtract, url("${img.currentSrc}") ${left}px ${rect.top - bounds.top}px / ${rect.width}px ${rect.height}px no-repeat`;
      }
    }
    const resizeObserver = new ResizeObserver(() => {
      resize();
      fitCutouts();
    });
    for (const portrait of portraits) {
      portrait.addEventListener("load", fitCutouts);
      resizeObserver.observe(portrait);
    }
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updateEligibility();
    });
    resizeObserver.observe(background);
    intersection.observe(section);
    section.addEventListener("pointermove", move, { passive: true });
    section.addEventListener("pointerdown", press, { passive: true });
    section.addEventListener("pointerup", release, { passive: true });
    section.addEventListener("pointerleave", leave);
    section.addEventListener("pointercancel", leave);
    motion.addEventListener("change", updateEligibility);
    pointer.addEventListener("change", updateEligibility);
    document.addEventListener("visibilitychange", updateEligibility);
    document.addEventListener("pointerdown", cancelOtherTouch, {
      passive: true,
    });

    return () => {
      cancelWarmup?.();
      clear();
      gpu?.dispose();
      resizeObserver.disconnect();
      for (const portrait of portraits)
        portrait.removeEventListener("load", fitCutouts);
      intersection.disconnect();
      section.removeEventListener("pointermove", move);
      section.removeEventListener("pointerdown", press);
      section.removeEventListener("pointerup", release);
      section.removeEventListener("pointerleave", leave);
      section.removeEventListener("pointercancel", leave);
      motion.removeEventListener("change", updateEligibility);
      pointer.removeEventListener("change", updateEligibility);
      document.removeEventListener("visibilitychange", updateEligibility);
      document.removeEventListener("pointerdown", cancelOtherTouch);
    };
  }, [filterId, paintScene, layout, mirrorLines, prepareOnTouchDevices]);

  return (
    <>
      <svg
        aria-hidden="true"
        focusable="false"
        className="pointer-events-none absolute size-0"
      >
        <defs>
          <filter
            id={filterId}
            x="0"
            y="0"
            width="100%"
            height="100%"
            colorInterpolationFilters="sRGB"
          >
            <feImage
              ref={mapRef}
              x="0"
              y="0"
              width="100%"
              height="100%"
              preserveAspectRatio="none"
              result="water"
            />
            <feDisplacementMap
              ref={displacementRef}
              in="SourceGraphic"
              in2="water"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
              result="refracted"
            />
            <feColorMatrix
              in="water"
              type="matrix"
              values={`0 0 0 0 0
                       0 0 0 0 0
                       0 0 0 0 0
                       0 0 ${-shadowOpacity} 0 ${shadowOpacity * neutralLight}`}
              result="wave-shadow"
            />
            <feComposite
              in="wave-shadow"
              in2="refracted"
              operator="atop"
              result="shaded"
            />
            <feColorMatrix
              in="water"
              type="matrix"
              values={`0 0 0 0 1
                       0 0 0 0 1
                       0 0 0 0 1
                       0 0 ${highlightOpacity} 0 ${-highlightOpacity * neutralLight}`}
              result="wave-highlight"
            />
            <feComposite in="wave-highlight" in2="shaded" operator="atop" />
          </filter>
        </defs>
      </svg>
      <div
        ref={backgroundRef}
        className={className}
        data-water-layout={layout}
        aria-hidden="true"
      >
        {children}
        <span className="water-cut-left">
          <span className="water-cut-right">
            <span className="water-lines">
              {(layout === "detail" ? [-1, 1] : [-1, 0, 1]).map((offset) => {
                const mirrored =
                  layout === "panorama" && Boolean(offset) !== mirrorLines;
                const line = (
                  <Image
                    key={offset}
                    src="/images/landing/lines.svg"
                    alt=""
                    width={1900}
                    height={1264}
                    loading="eager"
                    style={
                      layout === "detail"
                        ? undefined
                        : {
                            translate: offset * 100 - 50 + "% 0",
                            scale: mirrored ? "-1 1" : undefined,
                          }
                    }
                  />
                );
                return layout === "detail" ? (
                  <span key={offset} className="detail-line">
                    {line}
                  </span>
                ) : (
                  line
                );
              })}
            </span>
          </span>
        </span>
      </div>
    </>
  );
}
