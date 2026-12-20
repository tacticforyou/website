"use client";
import { Fragment, useState, useRef, type ReactNode } from "react";
import { useCopy } from "../use-copy";
import { useLocale } from "@/app/_components/locale-provider";
import { serviceKeys, type ServiceKey } from "@/lib/services";

export function CollectionGrid({
  items,
  articles = false,
}: {
  items: { key: string; categories: ServiceKey[]; card: ReactNode }[];
  articles?: boolean;
}) {
  const { services } = useCopy();
  const fa = useLocale() === "fa";
  const [filter, setFilter] = useState<ServiceKey | "all">("all");
  const filters = useRef<HTMLFieldSetElement>(null);
  const [page, setPage] = useState(1);
  const perPage = articles ? 9 : 4;
  const filtered = items.filter(
    (item) => filter === "all" || item.categories.includes(filter),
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
            onClick={() => {
              setFilter(key);
              setPage(1);
            }}
          >
            {key === "all" ? (fa ? "همه" : "All") : services[key].title}
          </button>
        ))}
      </fieldset>
      <div className="studio-shell collection-results" aria-live="polite">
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
            className="studio-pill mx-auto mt-12"
            type="button"
            onClick={() => setPage((p) => p + 1)}
          >
            {fa ? "بیشتر" : "Show more"}
          </button>
        )}
      </div>
    </>
  );
}
