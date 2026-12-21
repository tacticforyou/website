import { useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import type { ServiceKey } from "@/lib/services";
import { feedbackTiming } from "../motion-timing";

type Filter = ServiceKey | "all";

function resultItems(container: HTMLElement) {
  // DOM order follows the reading direction in both languages.
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      ":scope > div > *, :scope > :not(div)",
    ),
  );
}

export function useCollectionMotion() {
  const results = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [view, setView] = useState({ filter, page: 1 });
  const [leaving, setLeaving] = useState(false);
  const previousHeight = useRef<number | null>(null);
  const animations = useRef<Animation[]>([]);
  const resize = useRef<Animation | null>(null);

  // A second selection during the exit replaces the destination without
  // restarting the stagger or briefly displaying an intermediate category.
  const reveal = useEffectEvent(() => {
    // Let an existing resize continue through an interrupted entrance.
    // Sample its live height immediately before swapping the results.
    previousHeight.current =
      results.current?.getBoundingClientRect().height ?? null;
    setView({ filter, page: 1 });
    setLeaving(false);
  });

  useLayoutEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finish = () => {
      resize.current?.finish();
      animations.current.forEach((animation) => animation.finish());
    };
    preference.addEventListener("change", finish);
    return () => {
      preference.removeEventListener("change", finish);
      resize.current?.cancel();
      animations.current.forEach((animation) => animation.cancel());
    };
  }, []);

  useLayoutEffect(() => {
    const container = results.current;
    if (!container || (!leaving && previousHeight.current === null)) return;
    const cards = resultItems(container);
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    // Keep an interrupted entrance at its current opacity and position.
    const from = leaving
      ? cards.map((card) => {
          const { opacity, translate } = getComputedStyle(card);
          return { opacity, translate };
        })
      : [];
    animations.current.forEach((animation) => animation.cancel());
    animations.current = [];

    if (leaving) {
      if (reduced || !cards.length) {
        reveal();
        return;
      }
      const exits = cards.map((card, i) =>
        card.animate([from[i], { opacity: 0, translate: "0 -10px" }], {
          duration: 310,
          delay: Math.min(i * 35, 105),
          easing: feedbackTiming.easing,
          fill: "both",
        }),
      );
      exits[exits.length - 1].onfinish = reveal;
      animations.current = exits;
      return;
    }

    const start = previousHeight.current;
    previousHeight.current = null;
    resize.current?.cancel();
    resize.current = null;
    if (reduced) return;
    const height = container.getBoundingClientRect().height;
    animations.current = cards.map((card, i) =>
      card.animate(
        [
          { opacity: 0, translate: "0 16px" },
          { opacity: 1, translate: "none" },
        ],
        { ...feedbackTiming, delay: Math.min(i * 75, 375), fill: "backwards" },
      ),
    );
    if (start !== null && Math.abs(start - height) > 1) {
      resize.current = container.animate(
        [
          { height: start + "px", overflow: "clip" },
          { height: height + "px", overflow: "clip" },
        ],
        feedbackTiming,
      );
    }
  }, [leaving]);

  function select(next: Filter) {
    if (next === filter && view.page === 1) return;
    setFilter(next);
    setLeaving(true);
  }

  return {
    results,
    filter,
    select,
    leaving,
    displayed: view.filter,
    page: view.page,
    setPage(page: number) {
      resize.current?.finish();
      setView({ ...view, page });
    },
  };
}
