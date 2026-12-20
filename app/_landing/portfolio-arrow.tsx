"use client";

import { useEffect, useRef, type MouseEvent } from "react";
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

  useEffect(() => {
    const anchor = anchorRef.current;
    const button = buttonRef.current;
    if (!anchor || !button || disabled) return;

    const pointerMotion = window.matchMedia(
      "(any-hover: hover) and (prefers-reduced-motion: no-preference)",
    );
    const events = new AbortController();
    const { signal } = events;
    let animationFrame = 0;
    let lastFrameTime = 0;
    let x = 0;
    let y = 0;
    let targetX = 0;
    let targetY = 0;

    function requestFrame() {
      if (animationFrame) return;
      lastFrameTime = performance.now();
      animationFrame = requestAnimationFrame(move);
    }

    function move(now: number) {
      if (!button) return;

      const settled = Math.hypot(targetX - x, targetY - y) < 0.09;
      const easing = 1 - Math.exp(-Math.max(0, now - lastFrameTime) / 135);
      x = settled ? targetX : x + (targetX - x) * easing;
      y = settled ? targetY : y + (targetY - y) * easing;
      lastFrameTime = now;
      button.style.translate = x || y ? `${x}px ${y}px` : "";
      animationFrame = settled ? 0 : requestAnimationFrame(move);
    }

    function reset() {
      if (!button) return;
      targetX = 0;
      targetY = 0;
      delete button.dataset.near;
      if (x || y) requestFrame();
    }

    function followPointer(event: PointerEvent) {
      if (
        (step && window.matchMedia("(max-width:760px)").matches) ||
        !anchor ||
        !button ||
        !pointerMotion.matches ||
        event.pointerType !== "mouse"
      )
        return;

      // Measure the resting slot so the translated button cannot pull itself farther.
      const { left, top, width, height } = anchor.getBoundingClientRect();
      const dx = event.clientX - (left + width / 2);
      const dy = event.clientY - (top + height / 2);
      const proximity = 1 - Math.hypot(dx, dy) / (width / 2 + 44);
      if (proximity <= 0) {
        reset();
        return;
      }

      button.dataset.near = "true";
      targetX = dx * proximity * 0.32;
      targetY = dy * proximity * 0.32;
      requestFrame();
    }

    function stopMotion() {
      if (!button) return;
      cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      x = y = targetX = targetY = 0;
      button.style.translate = "";
      delete button.dataset.near;
      pressAnimation.current?.cancel();
    }

    window.addEventListener("pointermove", followPointer, {
      passive: true,
      signal,
    });
    window.addEventListener("scroll", reset, { passive: true, signal });
    window.addEventListener("blur", reset, { signal });
    document.documentElement.addEventListener("pointerleave", reset, {
      signal,
    });
    pointerMotion.addEventListener("change", stopMotion, { signal });

    return () => {
      events.abort();
      stopMotion();
    };
  }, [disabled, step]);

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
          : "studio-project-arrow-slot aspect-square w-[calc(138*var(--u))] -translate-y-[calc(19*var(--u))] studio-mobile:w-full studio-mobile:translate-none " +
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
