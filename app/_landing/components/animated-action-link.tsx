"use client";
import Link from "next/link";

import type { ReactNode } from "react";
import { useLocale } from "@/app/_components/locale-provider";
import { animatePress } from "../press-animation";
import { useHoverActivation } from "./use-hover-activation";

export function AnimatedActionLink({
  href,
  className,
  children,
}: {
  href: string;
  className: string;
  children: ReactNode;
}) {
  const glintOffset = useLocale() === "en" ? "-50%" : "50%";
  const hover = useHoverActivation(
    ".studio-button-glint",
    "transform",
    `translate(${glintOffset}, 43%) scale(1.025, 0.9)`,
  );

  const Target = href.startsWith("/") ? Link : "a";
  return (
    <Target
      href={href}
      className={className}
      {...hover}
      onClick={(event) => {
        hover.onClick();
        animatePress(event.currentTarget);
      }}
    >
      {children}
    </Target>
  );
}
