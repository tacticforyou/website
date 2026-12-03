"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";

const reducedMotion = "(prefers-reduced-motion: reduce)";
const ease = "cubic-bezier(0.2, 0.8, 0.2, 1)";

export function useProjectRequestMotion(
  dialog: RefObject<HTMLDialogElement | null>,
  open: boolean,
  step: number,
  complete: boolean,
) {
  const shell = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const wave = useRef<HTMLSpanElement>(null);
  const navigation = useRef<HTMLElement>(null);
  const resize = useRef<(() => void) | null>(null);
  const closing = useRef<Animation | null>(null);

  useLayoutEffect(() => {
    if (!open || !shell.current || !panel.current) return;
    const container = shell.current;
    const content = panel.current;
    const preference = window.matchMedia(reducedMotion);
    let targetHeight: number | null = null;
    let animation: Animation | null = null;
    const entry = preference.matches
      ? null
      : container.animate(
          [
            { opacity: 0, translate: "0 12px" },
            { opacity: 1, translate: "0 0" },
          ],
          { duration: 360, easing: ease },
        );
    function measure() {
      const navHeight = navigation.current?.offsetHeight ?? 0;
      const next = content.offsetHeight + navHeight;
      container.style.setProperty("--request-nav-height", `${navHeight}px`);
      if (targetHeight !== null && Math.abs(next - targetHeight) < 0.5) return;
      // Read the in-flight size before cancelling so rapid navigation retargets
      // from the visible height rather than snapping to the previous destination.
      const from = container.getBoundingClientRect().height;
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
      entry?.finish();
      closing.current?.finish();
    }
    resize.current = measure;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(content);
    if (navigation.current) observer.observe(navigation.current);
    preference.addEventListener("change", finishMotion);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", finishMotion);
      entry?.cancel();
      animation?.cancel();
      closing.current?.cancel();
      closing.current = null;
      resize.current = null;
      container.style.removeProperty("height");
      container.style.removeProperty("--request-nav-height");
    };
  }, [open]);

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

  useLayoutEffect(() => {
    const surface = panel.current;
    const shape = wave.current;
    if (!open || !surface || !shape || complete) return;
    let active: HTMLElement | null = null;
    let positioned = false;
    function position() {
      if (!active) return;
      const service =
        active.classList.contains("request-service") && window.innerWidth > 760;
      if (!service) {
        shape!.dataset.visible = "false";
        return;
      }
      const parent = surface!.getBoundingClientRect();
      const card = active.getBoundingClientRect();
      shape!.dataset.kind = "service";
      const style = getComputedStyle(shape!);
      const width = parseFloat(style.width);
      const height = parseFloat(style.height);
      shape!.style.left = `${card.left - parent.left + card.width / 2 - width / 2}px`;
      shape!.style.top = `${parent.height - height}px`;
    }
    function hide() {
      active?.removeAttribute("data-request-hovered");
      active = null;
      shape!.dataset.visible = "false";
    }
    function activate(target: EventTarget | null) {
      if (!(target instanceof Element)) return;
      const card = target.closest<HTMLElement>(
        ".request-service, .request-choice",
      );
      if (!card || !surface!.contains(card)) {
        // Only the service screen has a shared travelling wave. Option curves
        // stay clipped to their own card and lower as soon as that card is left.
        if (
          !active?.classList.contains("request-service") ||
          !target.closest(".request-services")
        )
          hide();
        return;
      }
      if (active === card) return;
      active?.removeAttribute("data-request-hovered");
      active = card;
      active.dataset.requestHovered = "true";
      const shared =
        card.classList.contains("request-service") && window.innerWidth > 760;
      if (!shared) {
        shape!.dataset.visible = "false";
        return;
      }
      if (!positioned) {
        // Position a hidden wave immediately; only its rise should be visible.
        shape!.dataset.visible = "false";
        shape!.style.transition = "none";
        position();
        void shape!.offsetWidth;
        shape!.style.removeProperty("transition");
      } else position();
      positioned = true;
      shape!.dataset.visible = "true";
    }
    function pointer(event: PointerEvent) {
      if (
        event.pointerType === "mouse" &&
        window.matchMedia("(hover: hover)").matches
      )
        activate(event.target);
    }
    function focus(event: FocusEvent) {
      activate(event.target);
    }
    function blur(event: FocusEvent) {
      if (!surface!.contains(event.relatedTarget as Node | null)) hide();
    }
    surface.addEventListener("pointerover", pointer);
    surface.addEventListener("pointerleave", hide);
    surface.addEventListener("focusin", focus);
    surface.addEventListener("focusout", blur);
    const observer = new ResizeObserver(position);
    observer.observe(surface);
    return () => {
      hide();
      observer.disconnect();
      surface.removeEventListener("pointerover", pointer);
      surface.removeEventListener("pointerleave", hide);
      surface.removeEventListener("focusin", focus);
      surface.removeEventListener("focusout", blur);
    };
  }, [open, step, complete]);

  function close() {
    const element = dialog.current;
    if (!element?.open || closing.current) return;
    if (!shell.current || window.matchMedia(reducedMotion).matches) {
      element.close();
      return;
    }
    const animation = shell.current.animate(
      [
        { opacity: 1, translate: "0 0" },
        { opacity: 0, translate: "0 8px" },
      ],
      { duration: 200, easing: ease, fill: "forwards" },
    );
    closing.current = animation;
    void animation.finished.then(
      () => element.close(),
      () => {},
    );
  }
  return { shell, panel, stage, wave, navigation, close };
}
