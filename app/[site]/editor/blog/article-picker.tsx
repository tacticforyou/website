import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/app/_components/locale-provider";
import type { LocalPhoto } from "@/lib/content/article-archive";
import type { ProjectImage } from "@/lib/content/types";
import {
  articleDraft,
  type ArticleDraft,
  type MarkdownArticle,
} from "@/lib/content/article-draft";
import { listLocal, type LocalRecord } from "./local-library";
import { decodePhotos } from "./local-photos";
import { Tool, Icon } from "./controls";

export function ArticlePicker({
  articles,
  images,
  choose,
  select,
  remove,
  importDraft,
  close,
}: {
  articles: MarkdownArticle[];
  images: ProjectImage[];
  choose: (article: MarkdownArticle) => void;
  select: (id: string) => Promise<void>;
  remove: (id: string) => Promise<void>;
  importDraft: (draft: ArticleDraft, photos: LocalPhoto[]) => Promise<void>;
  close: () => void;
}) {
  const locale = useLocale();
  const fa = locale === "fa";
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [locals, setLocals] = useState<LocalRecord[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const storageError = fa
    ? "ذخیره‌سازی محلی انجام نشد. دسترسی و فضای مرورگر را بررسی کنید."
    : "Check your browser’s storage access and available space.";
  useEffect(() => {
    dialog.current?.showModal();
    listLocal(locale).then(setLocals, () => setError(storageError));
  }, [locale, storageError]);
  function matches({ title, category, slug }: ArticleDraft | MarkdownArticle) {
    return [title, category, slug + ".md"].some((value) =>
      value.toLowerCase().includes(query.trim().toLowerCase()),
    );
  }
  const published = articles.filter(matches);
  const local = locals.filter((item) => matches(item.draft));
  async function run(task: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await task();
    } catch {
      setError(storageError);
    } finally {
      setBusy(false);
    }
  }
  async function read(file: File) {
    const zip = /\.zip$/i.test(file.name);
    let photos: LocalPhoto[] = [];
    let draft: ArticleDraft;
    try {
      let article: MarkdownArticle;
      if (zip) {
        const { unpackArticle } = await import("@/lib/content/article-archive");
        const result = await unpackArticle(file, locale);
        article = result.article;
        photos = await decodePhotos(article, result.images, images);
      } else {
        if (file.size > 1024 * 1024) throw new Error("File too large");
        const { parseArticleMarkdown } =
          await import("@/lib/content/article-markdown.mjs");
        article = parseArticleMarkdown(await file.text(), file.name);
      }
      if (!article.sites.includes(locale)) {
        setError(
          fa
            ? "فایل را در ویرایشگر انگلیسی باز کنید."
            : "Open this file in the Persian editor.",
        );
        return;
      }
      draft = articleDraft(article, [
        ...photos.map((item) => item.image),
        ...images,
      ]);
    } catch {
      setError(
        zip
          ? fa
            ? "فایل ZIP معتبر نیست. زبان مقاله، اندازه و تصاویر داخل فایل را بررسی کنید."
            : "Invalid ZIP. Check the language, size and image files."
          : fa
            ? "فایل Markdown با قالب بلاگ سازگار نیست."
            : "Choose a Markdown file with valid blog front matter.",
      );
      return;
    }
    if (dialog.current?.open) await importDraft(draft, photos);
  }

  const search = fa
    ? "جست‌وجوی عنوان، دسته یا فایل"
    : "Search by title, category or filename";
  const none = fa ? "مقاله‌ای پیدا نشد." : "No articles found.";
  const row =
    "flex min-w-0 flex-1 items-center gap-3 rounded-xl p-2 text-start hover:bg-canvas focus-visible:-outline-offset-2";
  return (
    <dialog
      ref={dialog}
      onClose={close}
      onCancel={(event) => {
        if (busy) event.preventDefault();
      }}
      data-clarity-mask="true"
      aria-labelledby="articles-title"
      className="blog-editor fixed inset-0 m-auto max-h-[90dvh] w-[min(92%,38rem)] rounded-3xl bg-white p-4 text-studio-ink backdrop:bg-studio-ink/40 sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold" id="articles-title">
          {fa ? "باز کردن مقاله" : "Open article"}
        </h2>
        <Tool
          icon="close"
          label={fa ? "بستن" : "Close"}
          onClick={close}
          disabled={busy}
        />
      </div>
      <input
        type="search"
        aria-label={search}
        placeholder={search}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="mb-3 block w-full rounded-xl border border-border p-3 text-sm"
      />
      <fieldset disabled={busy} className="min-w-0">
        <div className="max-h-[47dvh] overflow-y-auto overscroll-contain">
          <h3 className="mb-1 px-2 font-bold text-studio-focus">
            {fa ? "مقالات محلی" : "Local articles"}
          </h3>
          {!local.length && (
            <p className="px-2 py-3 text-sm text-muted">
              {query
                ? none
                : fa
                  ? "با شروع نوشتن، مقاله در همین مرورگر ذخیره می‌شود."
                  : "Start writing to save an article in this browser."}
            </p>
          )}
          {local.map(({ id, draft, savedAt }) => (
            <div className="flex items-center gap-1" key={id}>
              <button
                type="button"
                className={row}
                onClick={() => run(() => select(id))}
              >
                <span className="rounded-xl bg-canvas p-3">
                  <Icon name="edit" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold sm:text-base">
                    {draft.title || (fa ? "بدون عنوان" : "Untitled")}
                  </span>
                  <span className="mt-1 flex flex-wrap gap-2 text-xs text-muted">
                    {draft.slug && (
                      <bdi dir="ltr" className="font-sans break-all">
                        {draft.slug}.md
                      </bdi>
                    )}
                    <time>
                      {new Date(savedAt).toLocaleString(fa ? "fa-IR" : "en", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </time>
                  </span>
                </span>
              </button>
              <Tool
                icon="remove"
                label={fa ? "حذف نسخهٔ محلی" : "Delete local copy"}
                onClick={() => {
                  if (
                    window.confirm(
                      fa
                        ? "نسخهٔ محلی این مقاله و عکس‌هایش حذف شود؟"
                        : "Delete this local copy and its photos?",
                    )
                  )
                    void run(async () => {
                      await remove(id);
                      setLocals((items) =>
                        items.filter((item) => item.id !== id),
                      );
                    });
                }}
              />
            </div>
          ))}
          <h3 className="mt-3 mb-1 border-t border-border px-2 pt-4 font-bold text-studio-focus">
            {fa ? "مقالات منتشرشده" : "Published articles"}
          </h3>
          {published.map((article) => (
            <button
              type="button"
              key={article.slug}
              onClick={() => choose(article)}
              className={row + " w-full"}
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
                <bdi
                  dir="ltr"
                  className="mt-1 block font-sans text-xs break-all text-muted"
                >
                  {article.slug}.md
                </bdi>
              </span>
            </button>
          ))}
          {!published.length && (
            <p className="p-3 text-sm text-muted">{none}</p>
          )}
        </div>
        <div className="mt-3 border-t border-border pt-4">
          <input
            hidden
            ref={input}
            type="file"
            accept=".md,.markdown,.zip,text/markdown,application/zip"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void run(() => read(file));
            }}
          />
          <button
            type="button"
            className="editor-primary"
            onClick={() => input.current?.click()}
          >
            <Icon name="open" />
            {busy
              ? fa
                ? "در حال پردازش…"
                : "Working…"
              : fa
                ? "انتخاب فایل از دستگاه"
                : "Choose file from device"}
          </button>
          <p className="mt-3 text-sm text-muted">
            {fa
              ? "فایل Markdown یا ZIP به‌صورت نسخهٔ محلی جدید باز می‌شود."
              : "Open a Markdown or ZIP file as a new local copy."}
          </p>
          {error && (
            <p role="alert" className="mt-2 text-sm text-red-800">
              {error}
            </p>
          )}
        </div>
      </fieldset>
    </dialog>
  );
}
