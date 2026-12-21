"use client";

import { useEffect, type RefObject } from "react";

export function usePointerFollow(
  anchorRef: RefObject<HTMLElement | null>,
  buttonRef: RefObject<HTMLElement | null>,
  disabled = false,
  step = false,
  pressAnimation?: RefObject<Animation | null>,
) {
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
      if (!width || proximity <= 0) {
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
      pressAnimation?.current?.cancel();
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
  }, [anchorRef, buttonRef, disabled, step, pressAnimation]);
}
