"use client";

import { useInView, useReducedMotion } from "motion/react";
import {
  useEffect,
  useRef,
  useState,
  type RefObject,
  type SyntheticEvent,
} from "react";
import type { Walkthrough } from "./portfolio-project";

export function WebsiteWalkthrough({
  video,
  active,
  ambient,
}: {
  video: Walkthrough;
  active: boolean;
  ambient: RefObject<HTMLCanvasElement | null>;
}) {
  const screenRef = useRef<HTMLSpanElement>(null);
  const tourRef = useRef<HTMLVideoElement>(null);
  const heroRef = useRef<HTMLVideoElement>(null);
  const [phase, setPhase] = useState<"tour" | "hero">("tour");
  const inView = useInView(screenRef);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const screen = screenRef.current;
    const current = phase === "tour" ? tourRef.current : heroRef.current;
    if (!screen || !current || !active || !inView || reducedMotion) return;

    const controller = new AbortController();
    const { signal } = controller;
    let frameId: number | undefined;

    const cancelFrame = () => {
      if (frameId !== undefined) current.cancelVideoFrameCallback(frameId);
      frameId = undefined;
    };

    const showPoster = () => {
      cancelFrame();
      delete screen.dataset.frame;
    };

    // Loaded data alone doesn't guarantee a frame has reached the display.
    const showFrame = () => {
      cancelFrame();
      const reveal = () => {
        frameId = undefined;
        if (!current.error && current.readyState >= 2) {
          screen.dataset.frame = phase;
        }
      };
      if (typeof current.requestVideoFrameCallback === "function") {
        frameId = current.requestVideoFrameCallback(reveal);
      } else {
        reveal();
      }
    };

    const play = () => {
      // The beginning of the Hero clip is the one-time return from Booking.
      if (phase === "hero" && current.ended)
        current.currentTime = video.loopStart;
      void current.play().catch((error) => {
        if (!signal.aborted && error.name !== "AbortError") showPoster();
      });
    };

    const reload = () => {
      showPoster();
      play();
    };

    const ended = () => {
      if (phase === "tour") setPhase("hero");
      else play();
    };

    current.addEventListener("playing", showFrame, { signal });
    current.addEventListener("emptied", reload, { signal });
    current.addEventListener("error", showPoster, { signal });
    current.addEventListener("ended", ended, { signal });
    // A hidden slide can lose its decoded frame while playback is paused.
    if (screen.dataset.frame === phase && current.readyState < 2) showPoster();
    if (current.ended) ended();
    else play();
    return () => {
      controller.abort();
      cancelFrame();
      current.pause();
    };
  }, [active, inView, reducedMotion, phase, video.loopStart]);

  function paintLight(event: SyntheticEvent<HTMLVideoElement>) {
    const frame = event.currentTarget;
    const screen = screenRef.current;
    const canvas = ambient.current;
    if (
      !active ||
      !canvas ||
      frame.readyState < 2 ||
      !screen?.matches(":hover") ||
      screen.dataset.frame !== (frame === heroRef.current ? "hero" : "tour")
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
