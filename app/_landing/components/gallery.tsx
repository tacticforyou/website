"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { PortfolioArrow } from "../portfolio-arrow";
import { useLocale } from "@/app/_components/locale-provider";

export function Gallery({
  children,
  label,
  wide = false,
}: {
  children: ReactNode;
  label: string;
  wide?: boolean;
}) {
  const track = useRef<HTMLElement>(null);
  const [overflow, setOverflow] = useState(false);
  const [index, setIndex] = useState(0);
  const rtl = useLocale() === "fa";
  useEffect(() => {
    const el = track.current!;
    // A wide case study opens with a neighboring slide visible on each side.
    if (wide && el.children.length >= 3 && !el.scrollLeft) {
      const first = el.children[0] as HTMLElement;
      const second = el.children[1] as HTMLElement;
      el.scrollLeft = second.offsetLeft - first.offsetLeft;
    }
    const measure = () => setOverflow(el.scrollWidth > el.clientWidth + 1);
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [children, wide]);
  function move(direction: "left" | "right") {
    const el = track.current!;
    const step = (direction === "right") === rtl ? -1 : 1;
    const max = el.scrollWidth - el.clientWidth;
    const offset = Math.abs(el.scrollLeft);
    const distance = el.children[1]
      ? Math.abs(
          (el.children[1] as HTMLElement).offsetLeft -
            (el.children[0] as HTMLElement).offsetLeft,
        )
      : el.clientWidth;
    const target =
      step === -1 && offset < 1
        ? max
        : step === 1 && offset >= max - 1
          ? 0
          : offset + distance * step;
    el.scrollTo({
      left: target * (rtl ? -1 : 1),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
    setIndex((i) => i + step);
  }
  return (
    <div className="studio-gallery relative" data-wide={wide}>
      <section ref={track} aria-label={label} className="studio-track">
        {children}
      </section>
      {overflow &&
        (["left", "right"] as const).map((direction) => (
          <div key={direction} className={"studio-rail-control " + direction}>
            <PortfolioArrow
              label={
                direction === "right"
                  ? rtl
                    ? "اسلاید قبلی"
                    : "Next slide"
                  : rtl
                    ? "اسلاید بعدی"
                    : "Previous slide"
              }
              direction={direction}
              position={index}
              onSelect={() => move(direction)}
            />
          </div>
        ))}
    </div>
  );
}
