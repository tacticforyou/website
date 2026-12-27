"use client";

import Image from "next/image";
import {
  createContext,
  useContext,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type ReactNode,
} from "react";
import { useLocale } from "@/app/_components/locale-provider";
import { DetailFrame } from "@/app/_landing/components/detail-frame";
import { studioMotion } from "@/app/_landing/motion-timing";
import { TacticMark } from "@/app/_landing/components/tactic-mark";
import {
  draftBody,
  draftMarkdown,
  type ArticleDraft,
  type Block,
} from "@/lib/content/article-draft";
import type { ProjectImage } from "@/lib/content/types";
import { ArticleView } from "../../blog/_components/article-view";
import { ArticleMeta } from "../../blog/_components/article-meta";
import { BlockPalette, Icon, Tool } from "./controls";
import { BlockField } from "./block-field";
import { ImagePicker } from "./image-picker";

function today() {
  return new Intl.DateTimeFormat("sv-SE").format(new Date());
}

function focusBlock(id: string) {
  requestAnimationFrame(() => {
    const row = document.getElementById("block-" + id);
    row?.querySelector("textarea")?.focus({ preventScroll: true });
    row?.scrollIntoView({ block: "nearest" });
  });
}

type EditorProps = {
  example: ArticleDraft;
  images: ProjectImage[];
  previewPage: ReactNode;
};

// Only the article changes in the server-rendered blog layout.
const DraftContext = createContext<ArticleDraft | null>(null);

export function PreviewArticle(
  props: Pick<
    ComponentProps<typeof ArticleView>,
    "navigation" | "sidebar" | "related"
  >,
) {
  const draft = useContext(DraftContext);
  const locale = useLocale();
  if (!draft) return null;
  return (
    <ArticleView
      {...props}
      article={{
        ...draft,
        locale,
        body: { format: "markdown", value: draftBody(draft.blocks) },
      }}
      maskDraft
    />
  );
}

// Read the tab's own draft and local date only after hydration.
const subscribe = () => () => {};
export function BlogEditor(props: EditorProps) {
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return ready ? <DraftEditor {...props} /> : null;
}

function DraftEditor({ example, images, previewPage }: EditorProps) {
  const locale = useLocale();
  const fa = locale === "fa";
  const storageKey = "tactic.blog.v1." + locale;
  const [draft, setDraft] = useState<ArticleDraft>(() => {
    try {
      const saved = sessionStorage.getItem(storageKey);
      if (saved) return JSON.parse(saved);
    } catch {
      // Private browsing may disable storage. Editing still works in memory.
    }
    return { ...example, publishedAt: today() };
  });
  const [preview, setPreview] = useState(false);
  const [picker, setPicker] = useState<{
    target: "cover" | "block";
    id?: string;
    index?: number;
    initial?: ProjectImage;
  }>();
  const [error, setError] = useState("");
  const [storageFailed, setStorageFailed] = useState(false);

  const { blocks, coverImage } = draft;
  const body = draftBody(blocks);

  function update(changes: Partial<ArticleDraft>) {
    setError("");
    const next = { ...draft, ...changes };
    setDraft(next);
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(next));
      setStorageFailed(false);
    } catch {
      setStorageFailed(true);
    }
  }
  function insert(kind: Block["kind"], index = blocks.length) {
    if (kind === "image") {
      setPicker({ target: "block", index });
      return;
    }
    const id = crypto.randomUUID();
    const next: Block =
      kind === "divider" ? { kind, id } : { kind, id, text: "" };
    update({ blocks: blocks.toSpliced(index, 0, next) });
    focusBlock(id);
  }
  function choose(image: ProjectImage) {
    if (picker?.target === "cover") update({ coverImage: image });
    else if (picker?.id)
      update({
        blocks: blocks.map((b) =>
          b.id === picker.id ? { ...b, kind: "image", image } : b,
        ),
      });
    else {
      const id = crypto.randomUUID();
      update({
        blocks: blocks.toSpliced(picker?.index ?? blocks.length, 0, {
          kind: "image",
          image,
          id,
        }),
      });
      focusBlock(id);
    }
    setPicker(undefined);
  }

  function startNew() {
    if (
      !window.confirm(
        fa
          ? "پیش‌نویس این تب با مقالهٔ خالی جایگزین شود؟ اگر به متن نیاز دارید، اول خروجی بگیرید."
          : "Replace this tab’s draft with a blank article? Export first to keep a copy.",
      )
    )
      return;
    update({
      title: "",
      description: "",
      category: "",
      slug: "",
      publishedAt: today(),
      coverImage: undefined,
      blocks: [{ kind: "paragraph", text: "", id: "first" }],
    });
    window.scrollTo({ top: 0 });
    document.getElementById("draft-title")?.focus();
  }

  function download() {
    if (
      !draft.title.trim() ||
      !draft.description.trim() ||
      !draft.category.trim() ||
      !/^\d{4}-\d{2}-\d{2}$/.test(draft.publishedAt) ||
      !body
    ) {
      setError(
        fa
          ? "عنوان، توضیح، دسته‌بندی، تاریخ و متن مقاله را کامل کنید."
          : "Complete the title, summary, category, date and body.",
      );
      return;
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(draft.slug)) {
      setError(
        fa
          ? "نام فایل را با حروف کوچک انگلیسی، عدد و خط تیره بنویسید. مثلاً design-tips"
          : "Use lowercase letters, digits and hyphens for the filename, e.g. design-tips.",
      );
      return;
    }
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([draftMarkdown(draft, locale)], {
        type: "text/markdown;charset=utf-8",
      }),
    );
    link.download = draft.slug + ".md";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  const title = fa ? "عنوان مقاله" : "Article title";
  const description = fa ? "خلاصهٔ مقاله" : "Article summary";
  const category = fa ? "دسته‌بندی" : "Category";
  const coverLabel = coverImage
    ? fa
      ? "تغییر تصویر شاخص"
      : "Change cover"
    : fa
      ? "افزودن تصویر شاخص"
      : "Add cover";
  const exportLabel = fa ? "خروجی Markdown" : "Export Markdown";
  function togglePreview() {
    setPreview(!preview);
    setError("");
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  if (preview)
    return (
      <DraftContext value={draft}>
        {previewPage}
        <div className="blog-editor fixed bottom-5 left-1/2 z-30 flex max-w-[90vw] -translate-x-1/2 items-center gap-1 rounded-full border border-border bg-white/95 p-1 font-studio-body text-studio-ink shadow-lg backdrop-blur-md min-[1280px]:bottom-20 min-[1280px]:left-5 min-[1280px]:translate-x-0 print:hidden">
          <button
            type="button"
            onClick={togglePreview}
            className="flex items-center gap-2 rounded-full bg-studio-ink px-4 py-2 text-sm font-semibold text-white hover:bg-studio-focus max-sm:px-2"
          >
            <Icon name="edit" />
            <span className="max-sm:sr-only">{fa ? "ویرایش" : "Edit"}</span>
          </button>
          <Tool icon="download" label={exportLabel} onClick={download} />
          {error && (
            <p
              role="alert"
              className="absolute bottom-full left-1/2 mb-2 w-max max-w-[85vw] -translate-x-1/2 rounded-xl bg-white p-3 text-sm text-red-800 shadow-md min-[1280px]:left-0 min-[1280px]:translate-x-0"
            >
              {error}
            </p>
          )}
        </div>
      </DraftContext>
    );

  const toggleLabel = fa ? "پیش‌نمایش" : "Preview";
  return (
    <main
      className="studio-landing blog-editor min-h-screen overflow-clip bg-studio-white font-studio-body text-studio-ink"
      style={studioMotion}
      data-clarity-mask="true"
    >
      <div className="sticky top-0 z-30 border-b border-border/70 bg-white/95 backdrop-blur-md">
        <div className="studio-shell flex min-h-18 items-center gap-3 max-sm:gap-1">
          <TacticMark className="aspect-120/162 w-6 max-[370px]:me-auto min-[371px]:max-sm:hidden" />
          <strong className="me-auto text-lg max-[370px]:sr-only max-sm:text-sm">
            {fa ? "ویرایشگر بلاگ" : "Blog editor"}
          </strong>
          <Tool
            icon="new"
            label={fa ? "مقالهٔ جدید" : "New article"}
            onClick={startNew}
          />
          <button
            type="button"
            className="flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-studio-focus hover:bg-canvas"
            aria-label={toggleLabel}
            title={toggleLabel}
            onClick={togglePreview}
          >
            <Icon name="preview" />
            <span className="max-sm:sr-only">{toggleLabel}</span>
          </button>
          <button type="button" className="editor-primary" onClick={download}>
            <Icon name="download" />
            {exportLabel}
          </button>
        </div>
        {error && (
          <p role="alert" className="studio-shell pb-3 text-sm text-red-800">
            {error}
          </p>
        )}
        {storageFailed && (
          <output className="studio-shell block pb-2 text-sm">
            {fa
              ? "ذخیرهٔ تب در دسترس نیست. قبل از خروج فایل را دانلود کنید."
              : "Tab storage unavailable. Download before leaving."}
          </output>
        )}
      </div>
      <article className="draft-edit">
        <DetailFrame
          path="/blog"
          label={
            <input
              className="editor-input field-sizing-content max-w-full rounded-full bg-canvas px-4 py-1.5 text-studio-focus"
              aria-label={category}
              placeholder={category}
              value={draft.category}
              onChange={(event) => update({ category: event.target.value })}
            />
          }
          meta={
            <ArticleMeta
              locale={locale}
              body={body}
              date={
                <input
                  className="max-w-36"
                  dir="ltr"
                  type="date"
                  aria-label={fa ? "تاریخ انتشار" : "Publication date"}
                  value={draft.publishedAt}
                  min="0001-01-01"
                  max="9999-12-31"
                  onChange={(event) =>
                    update({ publishedAt: event.target.value })
                  }
                />
              }
            />
          }
          title={
            <textarea
              id="draft-title"
              rows={1}
              className="editor-input"
              aria-label={title}
              placeholder={title}
              value={draft.title}
              onChange={(event) => update({ title: event.target.value })}
            />
          }
          cover={
            <div className="relative">
              {coverImage ? (
                <Image
                  {...coverImage}
                  loading="eager"
                  sizes="(max-width:760px) 90vw, 42vw"
                />
              ) : (
                <div className="aspect-4/3 rounded-(--studio-radius) border border-dashed border-studio-sage bg-canvas" />
              )}
              <div
                className={
                  "absolute flex items-center gap-2 " +
                  (coverImage ? "start-4 bottom-4" : "inset-0 justify-center")
                }
              >
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold shadow-md"
                  onClick={() =>
                    setPicker({ target: "cover", initial: coverImage })
                  }
                >
                  <Icon name="image" />
                  {coverLabel}
                </button>
                {coverImage && (
                  <span className="rounded-full bg-white shadow-md">
                    <Tool
                      icon="remove"
                      label={fa ? "حذف تصویر شاخص" : "Remove cover"}
                      onClick={() => update({ coverImage: undefined })}
                    />
                  </span>
                )}
              </div>
            </div>
          }
        >
          <p className="studio-text mt-5">
            <textarea
              className="editor-input"
              rows={1}
              aria-label={description}
              placeholder={description}
              value={draft.description}
              onChange={(event) => update({ description: event.target.value })}
            />
          </p>
          <label className="mt-5 flex items-center gap-2 text-sm text-muted">
            {fa ? "نام فایل" : "Filename"}
            <span
              dir="ltr"
              className="flex min-w-0 items-center rounded-md border-b border-border font-sans text-sm"
            >
              <input
                className="min-w-0 flex-1 py-1 text-studio-ink"
                value={draft.slug}
                aria-label={fa ? "نام فایل" : "Filename"}
                placeholder="article-slug"
                onChange={(event) => update({ slug: event.target.value })}
              />
              .md
            </span>
          </label>
        </DetailFrame>
        <div className="studio-shell article-columns">
          <div>
            <div className="blog-prose">
              {blocks.map((block, i) => (
                <BlockField
                  key={block.id}
                  block={block}
                  first={i === 0}
                  last={i === blocks.length - 1}
                  insert={(kind) => insert(kind, i + 1)}
                  change={(next) => update({ blocks: blocks.with(i, next) })}
                  move={(by) => {
                    update({
                      blocks: blocks
                        .with(i, blocks[i + by])
                        .with(i + by, block),
                    });
                    focusBlock(block.id);
                  }}
                  remove={() => update({ blocks: blocks.toSpliced(i, 1) })}
                  pick={() => {
                    if (block.kind === "image")
                      setPicker({
                        target: "block",
                        id: block.id,
                        initial: block.image,
                      });
                  }}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => insert("paragraph")}
              className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-studio-sage py-3 text-sm font-semibold text-studio-focus hover:bg-canvas"
            >
              <Icon name="plus" />
              {fa ? "افزودن متن" : "Add text"}
            </button>
          </div>
          <aside>
            <div className="sticky top-24">
              <BlockPalette insert={insert} />
              <p className="mt-4 px-2 text-sm leading-6 text-muted">
                {fa
                  ? "پیش‌نویس در همین تب می‌ماند. قبل از بستن تب، خروجی بگیرید."
                  : "Drafts stay in this tab. Export before closing it."}
              </p>
            </div>
          </aside>
        </div>
      </article>
      {picker && (
        <ImagePicker
          images={images}
          initial={picker.initial}
          close={() => setPicker(undefined)}
          choose={choose}
        />
      )}
    </main>
  );
}
