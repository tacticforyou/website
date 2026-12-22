"use client";

import { useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, type RefObject } from "react";

export function WebsiteWalkthrough({
  src,
  active,
  ambient,
  onReady,
}: {
  src: string;
  active: boolean;
  ambient: RefObject<HTMLCanvasElement | null>;
  onReady: (ready: boolean) => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const inView = useInView(ref);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const video = ref.current;
    if (!video || !active || !inView) return;

    const play = () => {
      if (!reducedMotion)
        void video.play().catch(() => {
          // Autoplay may be disabled. The preview can still be scrubbed.
        });
    };

    const scrub = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey || !event.deltaY) return;
      event.preventDefault();
      if (!Number.isFinite(video.duration)) return;
      const unit =
        event.deltaMode === WheelEvent.DOM_DELTA_LINE
          ? 16
          : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
            ? video.clientHeight
            : 1;
      video.pause();
      video.currentTime = Math.max(
        0,
        Math.min(
          video.duration,
          video.currentTime + (event.deltaY * unit) / 180,
        ),
      );
    };

    play();
    video.addEventListener("wheel", scrub, { passive: false });
    video.addEventListener("pointerleave", play);
    return () => {
      video.pause();
      video.removeEventListener("wheel", scrub);
      video.removeEventListener("pointerleave", play);
    };
  }, [active, inView, reducedMotion]);

  function paintLight() {
    const video = ref.current;
    const canvas = ambient.current;
    if (
      !active ||
      !video ||
      !canvas ||
      video.readyState < 2 ||
      !video.matches(":hover")
    )
      return;
    canvas
      .getContext("2d")
      ?.drawImage(video, 0, 0, canvas.width, canvas.height);
  }

  return (
    <video
      ref={ref}
      src={src}
      muted
      playsInline
      loop
      aria-hidden="true"
      className="block size-full object-cover"
      onLoadedData={() => onReady(true)}
      onError={() => onReady(false)}
      onPointerEnter={paintLight}
      onTimeUpdate={paintLight}
      onSeeked={paintLight}
    />
  );
}
