"use client";

import { usePointerFollow } from "./components/use-pointer-follow";
import { useRef, type MouseEvent } from "react";
import { Art } from "./components/art";
import { useHoverActivation } from "./components/use-hover-activation";
import { animatePress } from "./press-animation";

import { useCopy } from "./use-copy";

export function PortfolioArrow({
  direction,
  position,
  onSelect,
  onPrepare,
  label,
  step,
  disabled,
}: {
  direction: "right" | "left";
  position?: number;
  step?: "back" | "next";
  disabled?: boolean;
  onSelect: () => void;
  label?: string;
  onPrepare?: () => void;
}) {
  const { ui } = useCopy();
  const labels = { right: ui.nextProject, left: ui.previousProject };
  const hover = useHoverActivation(
    ".studio-art",
    "translate",
    `calc(${direction === "left" ? -8 : 8} * var(--u)) 0`,
    position,
  );
  const anchorRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const pressAnimation = useRef<Animation | null>(null);

  usePointerFollow(
    anchorRef,
    buttonRef,
    disabled,
    Boolean(step),
    pressAnimation,
  );

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    hover.onClick();
    pressAnimation.current = animatePress(event.currentTarget);
    onSelect();
  }

  return (
    <div
      ref={anchorRef}
      className={
        step
          ? "request-arrow-slot request-slot-" + step
          : "studio-project-arrow-slot aspect-square w-[calc(138*var(--u))] studio-mobile:w-full " +
            (direction === "right"
              ? "justify-self-start max-[600px]:col-start-1 max-[600px]:row-start-2"
              : "justify-self-end max-[600px]:col-start-3 max-[600px]:row-start-2")
      }
    >
      <button
        ref={buttonRef}
        type="button"
        aria-label={label ?? labels[direction]}
        disabled={disabled}
        className={
          "studio-project-arrow relative cursor-pointer rounded-full " +
          (step ? "request-nav request-" + step : "block size-full")
        }
        data-direction={direction}
        data-click-sound={step ? undefined : "project"}
        {...hover}
        onClick={handleClick}
        onPointerEnter={(event) => {
          onPrepare?.();
          hover.onPointerEnter(event);
        }}
        onPointerDown={() => {
          onPrepare?.();
          hover.onPointerDown();
        }}
        onFocus={onPrepare}
      >
        {step && <span className="request-nav-label">{label}</span>}
        <Art
          name="icon-arrow-right.svg"
          imageClassName={
            direction === "left"
              ? "rotate-180 object-contain"
              : "object-contain"
          }
          sizes="138px"
        />
      </button>
    </div>
  );
}
