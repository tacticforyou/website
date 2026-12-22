"use client";

import { useLayoutEffect, useRef } from "react";

type ScrollbarProps = {
  controls: string;
  label: string;
};

const inset = 12;
const minimumSize = 42;
const normalTravel = 0.76;
const edgeHoldMs = 180;
const gripGap = 6; // --grip-gap on the expanded scrollbar
const controlSelector =
  'button, a[href], input, select, textarea, summary, label[for], [role="button"], [role="link"]';

// Invert t / 5 = .15s + .85s², then evaluate the displacement 2s − s².
function pullProgress(milliseconds: number) {
  const t = Math.min(1, milliseconds / 5000);
  const s = (Math.sqrt(0.0225 + 3.4 * t) - 0.15) / 1.7;
  return s * (2 - s);
}

// Stop just short of the Quick Ball and keep the original 60:150 ratio.
// Measure on layout changes only. Proximity never adds a clickable overlay.
function edgeZones() {
  const width = window.innerWidth;
  const ball = document
    .querySelector(".studio-quick-access-toggle")
    ?.getBoundingClientRect();
  if (ball?.width) {
    const enter = width - ball.right - 4;
    return { enter, stay: enter * 2.5 };
  }
  return {
    enter: Math.min(60, width * 0.1),
    stay: Math.min(150, width * 0.27),
  };
}

// Only the thumb is custom. Wheel, touch, focus and page navigation keep
// scrolling the document or the native dialog, with no second scroll container.
export function OverlayScrollbar({ controls, label }: ScrollbarProps) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const thumb = ref.current;
    const target = thumb?.parentElement;
    const grip = thumb?.querySelector<HTMLElement>(".scrollbar-handle");
    if (
      !thumb ||
      !target ||
      !grip ||
      !CSS.supports("scrollbar-width", "none") ||
      typeof ResizeObserver === "undefined"
    )
      return;

    const page = target === document.body;
    const scroller = page ? document.documentElement : target;
    const controller = new AbortController();
    const { signal } = controller;
    let timer: number | undefined;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let returning: number | undefined;
    let range = 0;
    let zones = edgeZones();
    let gripRadius = 0;
    let edgeControls: Element[] = [];
    let followFrame = 0;
    let followTime = 0;
    let x = 0;
    let y = 0;
    let aimX = 0;
    let aimY = 0;
    let targetX = 0;
    let targetY = 0;
    let drag: {
      id: number;
      offsetX: number;
      offsetY: number;
      y: number;
      goal: number;
      edgeSince: number | null;
    } | null = null;
    let motion = 0;
    let lastTime = 0;
    let remainder = 0;

    function inactive() {
      return page
        ? !!document.querySelector(".project-request[open]")
        : !scroller.hasAttribute("open");
    }

    function update() {
      frame = 0;
      if (!thumb) return;
      const height = scroller.clientHeight;
      range = scroller.scrollHeight - height;
      thumb.hidden = range <= 0 || !height;
      if (thumb.hidden) {
        leave();
        interrupt();
        return;
      }
      // Both the floating grip and the indicator use the same fixed rail.
      // The dialog scrollport supplies the scroll range, not the viewport size.
      const track = document.documentElement.clientHeight - 2 * inset;
      thumb.style.setProperty("--rail-height", track + "px");
      const size = Math.min(
        track,
        Math.max(minimumSize, (track * height) / scroller.scrollHeight),
      );
      // scrollTop can be fractional even when the dimensions are rounded.
      const top = scroller.scrollTop;
      const fraction = top <= 0.5 ? 0 : range - top <= 0.5 ? 1 : top / range;
      if (
        !drag &&
        thumb.hasAttribute("data-near") &&
        overlapsControl(targetX, targetY)
      )
        leave();
      thumb.style.setProperty("--thumb-size", size + "px");
      thumb.style.setProperty(
        "--thumb-top",
        inset + (track - size) * fraction + "px",
      );
      thumb.setAttribute("aria-valuenow", String(Math.round(fraction * 100)));
    }

    function verticalRoom() {
      return Math.min(180, window.innerHeight * 0.22);
    }

    function verticalPull(y: number) {
      const center = window.innerHeight / 2;
      const span = y < center ? center : center - 1;
      const fraction = Math.max(-1, Math.min(1, (y - center) / span));
      return (
        normalTravel *
        verticalRoom() *
        Math.SQRT2 *
        (fraction / Math.hypot(1, fraction))
      );
    }

    function atVerticalEdge(y: number) {
      return Math.min(y, window.innerHeight - 1 - y) <= 20;
    }

    function startMotion() {
      if (motion) return;
      lastTime = performance.now();
      motion = requestAnimationFrame(advance);
    }

    function advance(now: number) {
      motion = 0;
      if (!drag || !thumb || !grip || inactive() || document.hidden) {
        interrupt();
        return;
      }
      const dt = Math.max(0, now - lastTime);
      const elapsed = Math.min(40, dt);
      lastTime = now;
      // Ordinary pulls respond at once. Only a sustained edge hold can
      // stretch the last part of the spring along the five-second curve.
      const room = verticalRoom();
      const hold =
        drag.edgeSince === null
          ? 0
          : Math.max(0, now - drag.edgeSince - edgeHoldMs);
      const extra = hold > 0 ? pullProgress(hold) : 0;
      const goal =
        drag.goal + (Math.sign(drag.goal) * room - drag.goal) * extra;
      const response = drag.y * goal < 0 ? 55 : 85;
      drag.y = reducedMotion.matches
        ? goal
        : goal + (drag.y - goal) * Math.exp(-elapsed / response);
      if (Math.abs(drag.y - goal) < 0.1) drag.y = goal;

      // Keep scroll acceleration independent of the free-moving grip.
      const baseSpeed = Math.min(window.innerHeight * 1.35, 1550);
      const strength = Math.min(
        1,
        Math.max(0, (Math.abs(drag.y) - 3) / (room - 3)),
      );
      const boost = Math.max(0, (strength - normalTravel) / (1 - normalTravel));
      // Preserve precise short pulls. Ease into 2.64x speed from 40% to
      // 80% travel, keeping the sustained edge acceleration continuous.
      const longPull = Math.min(1, Math.max(0, (strength - 0.4) / 0.4));
      const gain = 1 + 1.64 * longPull ** 2 * (3 - 2 * longPull);
      const speed =
        Math.sign(drag.y) *
        baseSpeed *
        gain *
        (0.74 * strength ** 1.15 + 0.26 * boost ** 3);

      const current = scroller.scrollTop;
      const delta = (speed * elapsed) / 1000 + remainder;
      const next = Math.max(0, Math.min(range, current + Math.trunc(delta)));
      remainder = delta - Math.trunc(delta);
      if (next !== current)
        scroller.scrollTo({ top: next, behavior: "instant" });
      const canScroll = speed > 0 ? next < range : speed < 0 && next > 0;
      if (canScroll || drag.y !== goal) motion = requestAnimationFrame(advance);
      else remainder = 0;
    }

    function onScroll() {
      if (!thumb) return;
      if (!frame) frame = requestAnimationFrame(update);
      showSlider();
    }

    function showSlider() {
      if (!thumb) return;
      thumb.dataset.scrolling = "";
      window.clearTimeout(timer);
      timer = window.setTimeout(() => delete thumb.dataset.scrolling, 900);
    }

    function position(cx: number, cy: number) {
      x = cx;
      y = cy;
      thumb?.style.setProperty("--grip-right", window.innerWidth - x + "px");
      thumb?.style.setProperty("--grip-y", y + "px");
    }

    function readPosition() {
      if (!grip) return;
      const rect = grip.getBoundingClientRect();
      position(rect.left + rect.width / 2, rect.top + rect.height / 2);
    }

    // Collect candidates on entry and layout changes, not on every frame.
    // Keep offscreen rows so scrolling can bring them under a stationary grip.
    function findEdgeControls() {
      const left = window.innerWidth - zones.stay - zones.enter;
      edgeControls = Array.from(
        scroller.querySelectorAll(controlSelector),
      ).filter((el) => el.getBoundingClientRect().right >= left);
    }

    // Include the transparent grab area between the circle and the right edge.
    function overlapsControl(cx: number, cy: number) {
      const limit = gripRadius + gripGap;
      const left = Math.min(cx, window.innerWidth - limit) - gripRadius;
      const top = Math.min(cy, window.innerHeight - limit) - gripRadius;
      const bottom = Math.max(cy, limit) + gripRadius;
      for (const control of edgeControls) {
        const rect = control.getBoundingClientRect();
        if (
          !rect.width ||
          !rect.height ||
          rect.right < left ||
          rect.left >= window.innerWidth ||
          rect.bottom < top ||
          rect.top > bottom ||
          control.closest("[inert]")
        )
          continue;
        const style = getComputedStyle(control);
        if (style.visibility === "visible" && style.pointerEvents !== "none")
          return true;
      }
      return false;
    }

    // Smooth the target first so entry and reversals don't start at full speed.
    function follow(now: number) {
      // Remember the expanded size while the handle morphs back into the rail.
      gripRadius = Math.max(gripRadius, (grip?.offsetWidth ?? 0) / 2);
      // The collapsed indicator may start beside a different row. Only the
      // destination should decide whether the grip can open here.
      if (overlapsControl(targetX, targetY)) {
        leave();
        return;
      }
      const dt = Math.min(20, Math.max(0, now - followTime));
      followTime = now;
      const alpha = 1 - Math.exp(-dt / 95);
      aimX += (targetX - aimX) * alpha;
      aimY += (targetY - aimY) * alpha;
      const dx = aimX - x;
      const dy = aimY - y;
      const distance = Math.hypot(dx, dy);
      if (
        reducedMotion.matches ||
        (distance < 0.1 && Math.hypot(targetX - x, targetY - y) < 0.1)
      ) {
        position(targetX, targetY);
        followFrame = 0;
        return;
      }
      // A slow frame should never make the grip skip across the page.
      const step = Math.min(alpha, (1.6 * dt) / Math.max(distance, 1));
      position(x + dx * step, y + dy * step);
      followFrame = requestAnimationFrame(follow);
    }

    function stopFollowing() {
      cancelAnimationFrame(followFrame);
      followFrame = 0;
    }

    function nearEdge(x: number, open: boolean) {
      return window.innerWidth - x <= (open ? zones.stay : zones.enter);
    }

    function hoverTrack(event: PointerEvent) {
      if (!thumb || !grip) return;
      const open = thumb.hasAttribute("data-near");
      if (
        event.pointerType === "touch" ||
        !nearEdge(event.clientX, open) ||
        inactive()
      ) {
        leave();
        return;
      }

      if (!open) findEdgeControls();
      if (overlapsControl(event.clientX, event.clientY)) {
        leave();
        return;
      }
      if (!open) {
        readPosition();
        thumb.dataset.near = "";
      }
      targetX = event.clientX;
      targetY = event.clientY;
      if (!followFrame) {
        aimX = x;
        aimY = y;
        followTime = performance.now();
        followFrame = requestAnimationFrame(follow);
      }
    }

    function steer(event: PointerEvent) {
      if (!drag || drag.id !== event.pointerId || !thumb) return;
      // Preserve the point where the pointer picked up the circle.
      position(event.clientX + drag.offsetX, event.clientY + drag.offsetY);

      const goal = verticalPull(event.clientY);
      if (!atVerticalEdge(event.clientY)) drag.edgeSince = null;
      else if (drag.edgeSince === null || drag.goal * goal <= 0)
        drag.edgeSince = performance.now();
      drag.goal = goal;
      startMotion();
    }

    function onMove(event: PointerEvent) {
      if (!thumb || thumb.hidden || !event.isPrimary) return;
      if (!drag) hoverTrack(event);
      else if (event.buttons & 1) steer(event);
      else if (drag.id === event.pointerId) interrupt();
    }

    function release() {
      if (!thumb || !drag) return;
      const { id } = drag;
      drag = null;
      cancelAnimationFrame(motion);
      motion = 0;
      remainder = 0;
      if (!thumb.hasAttribute("data-near")) resetPreview();
      delete thumb.dataset.dragging;
      if (thumb.hasPointerCapture(id)) thumb.releasePointerCapture(id);
    }

    function interrupt() {
      if (!thumb) return;
      if (drag) leave();
      release();
    }

    function resetPreview() {
      stopFollowing();
      if (drag) return;
      thumb?.style.removeProperty("--grip-right");
      thumb?.style.removeProperty("--grip-y");
    }

    function leave() {
      if (!thumb?.hasAttribute("data-near")) return;
      resetPreview();
      edgeControls = [];
      delete thumb.dataset.near;
      if (!thumb.hidden) showSlider();
      thumb.dataset.returning = "";
      window.clearTimeout(returning);
      returning = window.setTimeout(() => delete thumb.dataset.returning, 750);
    }

    thumb.addEventListener(
      "pointerdown",
      (event) => {
        if (!event.isPrimary || event.button !== 0 || drag) return;
        event.preventDefault();
        interrupt();
        thumb.setPointerCapture(event.pointerId);
        // Keep the grab point even if the hover transition is still moving.
        stopFollowing();
        readPosition();
        thumb.dataset.dragging = "";
        const pull = verticalPull(event.clientY);
        drag = {
          id: event.pointerId,
          offsetX: x - event.clientX,
          offsetY: y - event.clientY,
          y: pull,
          goal: pull,
          edgeSince: atVerticalEdge(event.clientY) ? performance.now() : null,
        };
        startMotion();
      },
      { signal },
    );
    thumb.addEventListener(
      "pointerup",
      (event) => {
        if (drag?.id !== event.pointerId) return;
        release();
        if (event.pointerType !== "touch" && nearEdge(event.clientX, true))
          hoverTrack(event);
        else leave();
        showSlider();
      },
      { signal },
    );
    function cancelDrag(event: PointerEvent) {
      if (drag?.id === event.pointerId) interrupt();
    }
    thumb.addEventListener("lostpointercapture", cancelDrag, { signal });
    thumb.addEventListener("pointercancel", cancelDrag, { signal });
    const inputOptions = { capture: true, passive: true, signal };
    window.addEventListener("wheel", interrupt, inputOptions);
    window.addEventListener("keydown", interrupt, inputOptions);
    window.addEventListener(
      "pointerdown",
      (event) => {
        if (!thumb.contains(event.target as Node)) interrupt();
      },
      inputOptions,
    );
    document.addEventListener("visibilitychange", interrupt, { signal });
    if (page)
      document.addEventListener(
        "beforetoggle",
        (event) => {
          if (event.target instanceof HTMLDialogElement) {
            leave();
            interrupt();
          }
        },
        { capture: true, signal },
      );
    thumb.addEventListener(
      "keydown",
      (event) => {
        const current = scroller.scrollTop;
        const step = scroller.clientHeight * 0.9;
        const positions: Record<string, number> = {
          ArrowDown: current + 40,
          ArrowUp: current - 40,
          PageDown: current + step,
          PageUp: current - step,
          Home: 0,
          End: range,
          " ": current + (event.shiftKey ? -step : step),
        };
        if (!(event.key in positions)) return;
        event.preventDefault();
        scroller.scrollTo({ top: positions[event.key], behavior: "instant" });
      },
      { signal },
    );
    window.addEventListener("pointermove", onMove, { passive: true, signal });
    document.documentElement.addEventListener("pointerleave", leave, {
      signal,
    });
    window.addEventListener(
      "blur",
      () => {
        leave();
        interrupt();
      },
      { signal },
    );
    (page ? document : scroller).addEventListener("scroll", onScroll, {
      passive: true,
      signal,
    });
    window.addEventListener(
      "resize",
      () => {
        leave();
        gripRadius = 0;
        zones = edgeZones();
        update();
      },
      { signal },
    );

    const observer = new ResizeObserver(() => {
      zones = edgeZones();
      if (thumb.hasAttribute("data-near")) findEdgeControls();
      update();
    });
    observer.observe(scroller);
    if (page) observer.observe(target);
    else if (target.firstElementChild)
      observer.observe(target.firstElementChild);
    scroller.setAttribute("data-overlay-scroll", "");
    update();

    return () => {
      controller.abort();
      stopFollowing();
      observer.disconnect();
      interrupt();
      window.clearTimeout(timer);
      window.clearTimeout(returning);
      cancelAnimationFrame(frame);
      scroller.removeAttribute("data-overlay-scroll");
    };
  }, []);

  return (
    <div
      ref={ref}
      hidden
      role="scrollbar"
      aria-controls={controls}
      aria-label={label}
      aria-orientation="vertical"
      aria-valuenow={0}
      tabIndex={0}
      className="overlay-scrollbar"
    >
      <span className="scrollbar-handle" aria-hidden="true">
        <svg width="20" height="24" viewBox="0 0 20 24" fill="none">
          <path
            d="M5 9 10 4 15 9M5 15 10 20 15 15"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <svg
          className="scrollbar-lock"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        >
          <rect x="4.5" y="10" width="15" height="11" rx="3" />
          <path d="M7.5 10V7a4.5 4.5 0 0 1 9 0v3M12 14.5v2" />
        </svg>
      </span>
    </div>
  );
}
