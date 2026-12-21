"use client";
import { Fragment, useLayoutEffect, useRef, type ReactNode } from "react";

import { useLocale } from "@/app/_components/locale-provider";
import { useCollectionMotion } from "./collection-motion";
import { serviceKeys, type ServiceKey } from "@/lib/services";

export function CollectionGrid({
  items,
  serviceTitles,
  articles = false,
}: {
  items: { key: string; categories: ServiceKey[]; card: ReactNode }[];
  articles?: boolean;
  serviceTitles: Record<ServiceKey, string>;
}) {
  const fa = useLocale() === "fa";
  const labels = fa
    ? {
        ...serviceTitles,
        content: "تولید محتوا",
        ai: articles ? "هوش مصنوعی" : serviceTitles.ai,
      }
    : serviceTitles;
  const { results, filter, select, leaving, displayed, page, setPage } =
    useCollectionMotion();
  const filters = useRef<HTMLFieldSetElement>(null);

  useLayoutEffect(() => {
    const group = filters.current;
    if (!group) return;
    const wave = group
      .closest("main")
      ?.querySelector<HTMLElement>(".collection-hero > .studio-wave");
    const active = group.querySelector('[aria-pressed="true"]');
    if (!wave || !active) return;

    // The filter row and hero share a center, even when the buttons wrap.
    const align = (animate: boolean) => {
      const row = group.getBoundingClientRect();
      const button = active.getBoundingClientRect();
      const offset =
        button.left + button.width / 2 - (row.left + row.width / 2);
      const value = offset + "px";
      const previous = wave.style.getPropertyValue("--filter-offset");
      if (value === previous) return;
      wave.dataset.align = animate && previous ? "animated" : "instant";
      wave.style.setProperty("--filter-offset", value);
    };
    align(true);
    const observer = new ResizeObserver(() => align(false));
    observer.observe(group);
    for (const button of group.children) observer.observe(button);
    return () => observer.disconnect();
  }, [filter]);

  const perPage = articles ? 9 : 4;
  const filtered = items.filter(
    (item) => displayed === "all" || item.categories.includes(displayed),
  );
  const pages = Math.ceil(filtered.length / perPage);
  const start = articles ? (page - 1) * perPage : 0;
  function go(next: number) {
    setPage(next);
    filters.current?.scrollIntoView({ block: "start" });
  }
  return (
    <>
      <fieldset
        ref={filters}
        className="collection-filter"
        aria-label={fa ? "نوع خدمت" : "Service"}
      >
        {(["all", ...serviceKeys] as const).map((key) => (
          <button
            type="button"
            className="studio-pill"
            aria-pressed={key === filter}
            key={key}
            onClick={() => select(key)}
          >
            {key === "all" ? (fa ? "همه" : "All") : labels[key]}
          </button>
        ))}
      </fieldset>
      <div
        ref={results}
        className="studio-shell collection-results"
        aria-live="polite"
        aria-busy={leaving}
        inert={leaving}
      >
        <div className={articles ? "story-grid" : "grid gap-6 sm:grid-cols-2"}>
          {filtered.slice(start, page * perPage).map((item) => (
            <Fragment key={item.key}>{item.card}</Fragment>
          ))}
        </div>
        {filtered.length === 0 && (
          <p className="text-center">
            {articles
              ? fa
                ? "هنوز مطلبی برای این خدمت منتشر نشده است."
                : "No articles in this category yet."
              : fa
                ? "هنوز نمونه‌ای برای این خدمت منتشر نشده است."
                : "No projects have been published for this service yet."}
          </p>
        )}
        {articles && pages > 1 && (
          <nav
            aria-label={fa ? "صفحه‌های بلاگ" : "Blog pages"}
            className="mt-14 flex flex-wrap items-center justify-center gap-2"
          >
            <button
              className="studio-pill"
              type="button"
              disabled={page === 1}
              onClick={() => go(page - 1)}
            >
              {fa ? "قبلی" : "Previous"}
            </button>
            {Array.from({ length: pages }, (_, i) => (
              <button
                key={i}
                type="button"
                aria-current={page === i + 1 ? "page" : undefined}
                className="min-h-11 min-w-11 cursor-pointer rounded-full aria-[current=page]:bg-studio-sage aria-[current=page]:text-white"
                onClick={() => go(i + 1)}
              >
                {(i + 1).toLocaleString(fa ? "fa" : "en")}
              </button>
            ))}
            <button
              className="studio-pill"
              type="button"
              disabled={page === pages}
              onClick={() => go(page + 1)}
            >
              {fa ? "بعدی" : "Next"}
            </button>
          </nav>
        )}
        {!articles && page < pages && (
          <button
            className="studio-pill mx-auto mt-[calc(139*var(--u))]"
            type="button"
            onClick={() => setPage(page + 1)}
          >
            {fa ? "بیشتر" : "Show more"}
          </button>
        )}
      </div>
    </>
  );
}
