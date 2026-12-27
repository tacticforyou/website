import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/app/_components/locale-provider";
import type { MarkdownArticle } from "@/lib/content/article-draft";
import { Tool, Icon } from "./controls";

export function ArticlePicker({
  articles,
  choose,
  close,
}: {
  articles: MarkdownArticle[];
  choose: (article: MarkdownArticle) => void;
  close: () => void;
}) {
  const locale = useLocale();
  const fa = locale === "fa";
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  const matches = articles.filter(({ title, category, slug }) =>
    [title, category, slug + ".md"].some((value) =>
      value.toLowerCase().includes(query.trim().toLowerCase()),
    ),
  );
  async function read(file: File) {
    setError("");
    try {
      const { parseArticleMarkdown } =
        await import("@/lib/content/article-markdown.mjs");
      const article = parseArticleMarkdown(await file.text(), file.name);
      if (!dialog.current?.open) return;
      if (!article.sites.includes(locale)) {
        setError(
          fa
            ? "این مقاله برای سایت انگلیسی است. فایل را در ویرایشگر انگلیسی باز کنید."
            : "Open this file in the Persian editor.",
        );
        return;
      }
      choose(article);
    } catch {
      setError(
        fa
          ? "فایل خوانده نشد. یک فایل Markdown با مشخصات ابتدای مقاله مطابق قالب بلاگ انتخاب کنید."
          : "Could not read this file. Choose a Markdown file with valid blog front matter.",
      );
    }
  }
  const search = fa
    ? "جست‌وجوی عنوان، دسته یا فایل"
    : "Search by title, category or filename";
  return (
    <dialog
      ref={dialog}
      onClose={close}
      aria-labelledby="articles-title"
      className="blog-editor fixed inset-0 m-auto max-h-[88dvh] w-[min(92%,38rem)] rounded-3xl bg-white p-4 text-studio-ink backdrop:bg-studio-ink/40 sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold" id="articles-title">
          {fa ? "باز کردن مقاله" : "Open article"}
        </h2>
        <Tool icon="close" label={fa ? "بستن" : "Close"} onClick={close} />
      </div>
      <input
        type="search"
        aria-label={search}
        placeholder={search}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="mb-3 block w-full rounded-xl border border-border p-3 text-sm"
      />
      <div className="max-h-[45dvh] overflow-y-auto overscroll-contain">
        {matches.map((article) => (
          <button
            type="button"
            key={article.slug}
            onClick={() => choose(article)}
            className="flex w-full items-center gap-3 rounded-xl p-2 text-start hover:bg-canvas focus-visible:bg-canvas focus-visible:-outline-offset-2"
          >
            {article.coverImage && (
              <Image
                {...article.coverImage}
                alt=""
                unoptimized
                className="size-14 shrink-0 rounded-lg object-cover sm:size-16"
              />
            )}
            <span className="min-w-0">
              <span className="block text-sm font-semibold sm:text-base">
                {article.title}
              </span>
              <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
                <bdi dir="ltr" className="font-sans break-all">
                  {article.slug}.md
                </bdi>
                {article.status === "draft" && (
                  <span>{fa ? "پیش‌نویس" : "Draft"}</span>
                )}
              </span>
            </span>
          </button>
        ))}
        {!matches.length && (
          <p className="p-6 text-center text-sm">
            {fa ? "مقاله‌ای پیدا نشد." : "No articles found."}
          </p>
        )}
      </div>
      <div className="mt-3 border-t border-border pt-4">
        <input
          hidden
          ref={input}
          type="file"
          accept=".md,.markdown,text/markdown"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void read(file);
          }}
        />
        <button
          type="button"
          className="editor-primary"
          onClick={() => input.current?.click()}
        >
          <Icon name="open" />
          {fa ? "انتخاب فایل از دستگاه" : "Choose file from device"}
        </button>
        <p className="mt-3 text-sm text-muted">
          {fa
            ? "خروجی Markdown یک نسخهٔ جداست و فایل اصلی تغییر نمی‌کند."
            : "Markdown export downloads a copy and leaves the original unchanged."}
        </p>
        {error && (
          <p role="alert" className="mt-2 text-sm text-red-800">
            {error}
          </p>
        )}
      </div>
    </dialog>
  );
}
