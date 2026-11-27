import { type RefObject, useEffect, useRef, useState } from "react";

// The archived mark's #a0c39b: only hue changes, not saturation or lightness.
const defaultHue = 112.5;
const saturation = 25;
const lightness = (175 / 255) * 100;
const footerAccent = "#CDCFC0";
const duration = 300;
const steps = 8;

function accentHue(hex: string) {
  const [red, green, blue] = [1, 3, 5].map((offset) =>
    parseInt(hex.slice(offset, offset + 2), 16),
  );
  const max = Math.max(red, green, blue);
  const delta = max - Math.min(red, green, blue);
  if (delta === 0) return defaultHue;
  const hue =
    max === red
      ? (green - blue) / delta
      : max === green
        ? (blue - red) / delta + 2
        : (red - green) / delta + 4;
  return (hue * 60 + 360) % 360;
}

async function loadFavicon(signal: AbortSignal) {
  const link = document.head.querySelector<HTMLLinkElement>(
    'link[rel="icon"][type="image/svg+xml"]',
  );
  if (!link) return;

  const href = link.getAttribute("href")!;
  const response = await fetch(link.href, { signal });
  if (!response.ok) return;

  const svg = new DOMParser().parseFromString(
    await response.text(),
    "image/svg+xml",
  ).documentElement;
  const mark = svg.querySelector("#favicon-mark");
  if (!mark) return;

  return { link, href, svg, mark, hue: defaultHue };
}

export function useLandingFavicon(
  section: RefObject<HTMLElement | null>,
  accent: string,
) {
  const [region, setRegion] = useState<"portfolio" | "footer" | undefined>();
  const favicon = useRef<Awaited<ReturnType<typeof loadFavicon>>>(undefined);
  const activeAccent =
    region === "footer"
      ? footerAccent
      : region === "portfolio"
        ? accent
        : undefined;

  useEffect(() => {
    const existing = document.head.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]',
    );
    const theme = existing ?? document.createElement("meta");
    const originalContent = theme.getAttribute("content");
    theme.name = "theme-color";
    theme.content = activeAccent ?? "#FFFFFF";
    if (!existing) document.head.append(theme);

    return () => {
      if (!existing) theme.remove();
      else if (originalContent === null) theme.removeAttribute("content");
      else theme.setAttribute("content", originalContent);
    };
  }, [activeAccent]);

  useEffect(() => {
    const portfolio = section.current;
    const footer = document.getElementById("contact");
    if (!portfolio) return;

    const intersecting = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) intersecting.add(target);
        else intersecting.delete(target);
      }
      if (footer && intersecting.has(footer)) setRegion("footer");
      else setRegion(intersecting.has(portfolio) ? "portfolio" : undefined);
    });
    observer.observe(portfolio);
    if (footer) observer.observe(footer);
    return () => observer.disconnect();
  }, [section]);

  useEffect(
    () => () => {
      const icon = favicon.current;
      if (icon) icon.link.setAttribute("href", icon.href);
      favicon.current = undefined;
    },
    [],
  );

  useEffect(() => {
    if (!activeAccent && !favicon.current) return;

    const controller = new AbortController();
    let frame = 0;

    async function fade() {
      const icon = favicon.current ?? (await loadFavicon(controller.signal));
      if (!icon || controller.signal.aborted) return;
      favicon.current = icon;

      const from = icon.hue;
      const to = activeAccent ? accentHue(activeAccent) : defaultHue;
      const delta = ((to - from + 540) % 360) - 180;
      if (Math.abs(delta) < 0.001) {
        if (!activeAccent) icon.link.setAttribute("href", icon.href);
        return;
      }

      const start = performance.now();
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      let previous = 0;

      function tick(now: number) {
        if (!icon) return;
        const step = reduced
          ? steps
          : Math.min(steps, Math.floor(((now - start) / duration) * steps));
        if (step !== previous) {
          previous = step;
          icon.hue = (from + (delta * step) / steps + 360) % 360;

          if (!activeAccent && step === steps) {
            icon.link.setAttribute("href", icon.href);
          } else {
            icon.mark.setAttribute(
              "fill",
              `hsl(${icon.hue} ${saturation}% ${lightness}%)`,
            );
            icon.link.href = `data:image/svg+xml,${encodeURIComponent(icon.svg.outerHTML)}`;
          }
        }
        if (step < steps) frame = requestAnimationFrame(tick);
      }

      frame = requestAnimationFrame(tick);
    }

    // The default icon stays available if the source cannot be read.
    void fade().catch(() => {});
    return () => {
      controller.abort();
      cancelAnimationFrame(frame);
    };
  }, [activeAccent]);
}
