"use client";

import { useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, type RefObject, type SyntheticEvent } from "react";
import type { Walkthrough } from "./portfolio-project";

export function WebsiteWalkthrough({
  video,
  active,
  ambient,
  onReady,
}: {
  video: Walkthrough;
  active: boolean;
  ambient: RefObject<HTMLCanvasElement | null>;
  onReady: (ready: boolean) => void;
}) {
  const screenRef = useRef<HTMLSpanElement>(null);
  const tourRef = useRef<HTMLVideoElement>(null);
  const heroRef = useRef<HTMLVideoElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const inView = useInView(screenRef);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const screen = screenRef.current;
    const tour = tourRef.current;
    const hero = heroRef.current;
    const thumb = thumbRef.current;
    if (!screen || !tour || !hero || !thumb || !active || !inView) return;
    let hideTimer: number | undefined;
    let scrubbing = false;

    const play = () => {
      if (reducedMotion || scrubbing) return;
      const current = tour.ended ? hero : tour;
      // The beginning of the Hero clip is the one-time return from Booking.
      if (current === hero && hero.ended) hero.currentTime = video.loopStart;
      void current.play().catch(() => {
        // Autoplay may be disabled. The preview can still be scrubbed.
      });
    };

    const resume = () => {
      scrubbing = false;
      play();
    };

    const scrub = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey || !event.deltaY) return;
      event.preventDefault();
      if (!Number.isFinite(tour.duration) || !tour.duration) return;
      const unit =
        event.deltaMode === WheelEvent.DOM_DELTA_LINE
          ? 16
          : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
            ? screen.clientHeight
            : 1;
      scrubbing = true;
      // Reaching the last frame with the wheel can also set tour.ended.
      // Only start over when scrolling down from the visible idle Hero.
      const idle =
        screen.hasAttribute("data-hero") && hero.currentTime >= video.loopStart;
      const from = idle && event.deltaY > 0 ? 0 : tour.currentTime;
      if (screen.hasAttribute("data-hero") || !hero.paused) {
        hero.pause();
        hero.currentTime = 0;
        delete screen.dataset.hero;
      }
      tour.pause();
      const time = from + (event.deltaY * unit) / 180;
      // Hold the last frame while scrubbing. Only pointer exit resumes playback.
      tour.currentTime = Math.max(0, Math.min(tour.duration - 0.01, time));
      thumb.style.top = `${(tour.currentTime / tour.duration) * 100}%`;
      thumb.dataset.scrolling = "";
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => delete thumb.dataset.scrolling, 800);
    };

    const showHero = () => {
      if (tour.ended) screen.dataset.hero = "";
    };
    play();
    tour.addEventListener("ended", play);
    hero.addEventListener("playing", showHero);
    hero.addEventListener("ended", play);
    screen.addEventListener("wheel", scrub, { passive: false });
    screen.addEventListener("pointerleave", resume);
    return () => {
      window.clearTimeout(hideTimer);
      delete thumb.dataset.scrolling;
      tour.pause();
      hero.pause();
      tour.removeEventListener("ended", play);
      hero.removeEventListener("playing", showHero);
      hero.removeEventListener("ended", play);
      screen.removeEventListener("wheel", scrub);
      screen.removeEventListener("pointerleave", resume);
    };
  }, [active, inView, reducedMotion, video.loopStart]);

  function paintLight(event: SyntheticEvent<HTMLVideoElement>) {
    const frame = event.currentTarget;
    const screen = screenRef.current;
    const canvas = ambient.current;
    if (
      !active ||
      !canvas ||
      frame.readyState < 2 ||
      !screen?.matches(":hover") ||
      screen.hasAttribute("data-hero") !== (frame === heroRef.current)
    )
      return;
    canvas
      .getContext("2d")
      ?.drawImage(frame, 0, 0, canvas.width, canvas.height);
  }

  return (
    <span
      ref={screenRef}
      aria-hidden="true"
      className="studio-walkthrough absolute inset-0"
    >
      <video
        ref={tourRef}
        src={video.src}
        muted
        playsInline
        className="block size-full object-cover"
        onLoadedData={() => onReady(true)}
        onError={() => onReady(false)}
        onPointerEnter={paintLight}
        onTimeUpdate={paintLight}
        onSeeked={paintLight}
      />
      <video
        ref={heroRef}
        src={video.hero}
        muted
        playsInline
        preload="auto"
        className="absolute inset-0 size-full object-cover"
        onPointerEnter={paintLight}
        onTimeUpdate={paintLight}
        onSeeked={paintLight}
      />
      <span className="studio-walkthrough-scroll">
        <span ref={thumbRef} />
      </span>
    </span>
  );
}
