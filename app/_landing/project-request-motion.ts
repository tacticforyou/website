"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";

const reducedMotion = "(prefers-reduced-motion: reduce)";
const ease = "cubic-bezier(0.2, 0.8, 0.2, 1)";

export type RequestOrigin = { link: HTMLElement; bounds: DOMRect };

// A mobile menu collapses on activation. Keep its original coordinates when
// the link no longer has a box, but follow visible links across resizes.
function portalFrames(shell: HTMLElement, opener: RequestOrigin | null) {
  const to = shell.getBoundingClientRect();
  const from = opener?.link.getClientRects().length
    ? opener.link.getBoundingClientRect()
    : opener?.bounds;
  const x = from ? from.left + from.width / 2 - to.left - to.width / 2 : 0;
  const y = from ? from.top + from.height / 2 - to.top - to.height / 2 : 16;
  const sx = from ? from.width / to.width : 0.94,
    sy = from ? from.height / to.height : 0.94;
  return [
    {
      transform: `translate(${x}px,${y}px) scale(${sx},${sy})`,
      opacity: 0,
      offset: 0,
    },
    {
      transform: `translate(${x * 0.65}px,${y * 0.65}px) scale(${sx * 0.7 + 0.3},${sy * 0.83 + 0.17})`,
      opacity: 0.88,
      offset: 0.24,
    },
    { transform: "translate(0,0) scale(1.012,1.016)", opacity: 1, offset: 0.8 },
    { transform: "none", opacity: 1, offset: 1 },
  ];
}
export function useProjectRequestMotion(
  dialog: RefObject<HTMLDialogElement | null>,
  opener: RefObject<RequestOrigin | null>,
  open: boolean,
  step: number,
  complete: boolean,
) {
  const shell = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  const navigation = useRef<HTMLElement>(null);
  const resize = useRef<(() => void) | null>(null);
  const opening = useRef<Animation | null>(null);
  const closing = useRef<Animation | null>(null);

  useLayoutEffect(() => {
    if (!open || !shell.current || !panel.current) return;
    const container = shell.current;
    const content = panel.current;
    const preference = window.matchMedia(reducedMotion);
    const mobile = window.matchMedia("(max-width: 760px)");
    let targetHeight: number | null = null;
    let animation: Animation | null = null;
    function measure() {
      // The full-screen mobile layout sizes itself to the viewport and safe areas.
      if (mobile.matches) {
        animation?.cancel();
        animation = null;
        targetHeight = null;
        container.style.removeProperty("height");
        container.style.removeProperty("--request-nav-height");
        return;
      }
      const navHeight = navigation.current?.offsetHeight ?? 0;
      const next = content.offsetHeight + navHeight;
      container.style.setProperty("--request-nav-height", `${navHeight}px`);
      if (targetHeight !== null && Math.abs(next - targetHeight) < 0.5) return;
      // Read the in-flight size before cancelling so rapid navigation retargets
      // from the visible height rather than snapping to the previous destination.
      const from = container.offsetHeight;
      animation?.cancel();
      container.style.height = `${next}px`;
      if (
        targetHeight !== null &&
        !preference.matches &&
        Math.abs(next - from) > 0.5
      ) {
        animation = container.animate(
          [{ height: `${from}px` }, { height: `${next}px` }],
          { duration: 560, easing: ease },
        );
      }
      targetHeight = next;
    }
    function finishMotion() {
      if (!preference.matches) return;
      animation?.finish();
      opening.current?.finish();
      closing.current?.finish();
    }
    resize.current = measure;
    measure();
    if (!preference.matches)
      opening.current = container.animate(
        portalFrames(container, opener.current),
        { duration: 780, easing: "cubic-bezier(.27,.12,.17,1)" },
      );
    const observer = new ResizeObserver(measure);
    observer.observe(content);
    mobile.addEventListener("change", measure);
    if (navigation.current) observer.observe(navigation.current);
    preference.addEventListener("change", finishMotion);
    return () => {
      observer.disconnect();
      mobile.removeEventListener("change", measure);
      preference.removeEventListener("change", finishMotion);
      opening.current?.cancel();
      opening.current = null;
      animation?.cancel();
      closing.current?.cancel();
      closing.current = null;
      container.closest("dialog")?.removeAttribute("data-closing");
      resize.current = null;
      container.style.removeProperty("height");
      container.style.removeProperty("--request-nav-height");
    };
  }, [open, opener]);

  useLayoutEffect(() => {
    if (!open) return;
    resize.current?.();
    const content = stage.current;
    if (!content || window.matchMedia(reducedMotion).matches) return;
    const animation = content.animate(
      [
        { opacity: 0, translate: "0 8px" },
        { opacity: 1, translate: "0 0" },
      ],
      { duration: 380, easing: ease },
    );
    return () => animation.cancel();
  }, [open, step, complete]);

  function close() {
    const element = dialog.current;
    if (!element?.open || closing.current) return;
    if (!shell.current || window.matchMedia(reducedMotion).matches) {
      element.close();
      return;
    }
    const start = opening.current;
    const animation =
      start?.playState === "running"
        ? start
        : shell.current.animate(portalFrames(shell.current, opener.current), {
            duration: 590,
            easing: "cubic-bezier(.24,.18,.22,1)",
            direction: "reverse",
            fill: "forwards",
          });
    if (animation === start) animation.reverse();
    element.setAttribute("data-closing", "true");
    closing.current = animation;
    void animation.finished.then(
      () => {
        element.removeAttribute("data-closing");
        element.close();
      },
      () => {},
    );
  }
  return { shell, panel, stage, navigation, close };
}
