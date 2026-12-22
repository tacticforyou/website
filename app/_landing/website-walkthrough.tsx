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
  const inView = useInView(screenRef);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const screen = screenRef.current;
    const tour = tourRef.current;
    const hero = heroRef.current;
    if (!screen || !tour || !hero || !active || !inView || reducedMotion)
      return;

    const play = () => {
      const current = tour.ended ? hero : tour;
      // The beginning of the Hero clip is the one-time return from Booking.
      if (current === hero && hero.ended) hero.currentTime = video.loopStart;
      void current.play().catch(() => {
        // Autoplay may be disabled. The link remains usable.
      });
    };

    const showHero = () => {
      if (tour.ended) screen.dataset.hero = "";
    };
    play();
    tour.addEventListener("ended", play);
    hero.addEventListener("playing", showHero);
    hero.addEventListener("ended", play);
    return () => {
      tour.pause();
      hero.pause();
      tour.removeEventListener("ended", play);
      hero.removeEventListener("playing", showHero);
      hero.removeEventListener("ended", play);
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
    </span>
  );
}
