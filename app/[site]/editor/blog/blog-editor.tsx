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
import {
  articleDraft,
  draftLayout,
  draftMarkdown,
  type ArticleDraft,
  type Block,
  type MarkdownArticle,
} from "@/lib/content/article-draft";
import type { ProjectImage } from "@/lib/content/types";
import { ArticleView } from "../../blog/_components/article-view";
import { ArticleDate } from "../../blog/_components/article-meta";
import { Icon, Tool } from "./controls";
import { BlockField, InsertBlock } from "./block-field";
import { ImagePicker } from "./image-picker";
import { ArticlePicker } from "./article-picker";

function today() {
  return new Intl.DateTimeFormat("sv-SE").format(new Date());
}

function focusBlock(id: string) {
  requestAnimationFrame(() => {
    const row = document.getElementById("block-" + id);
    row
      ?.querySelector<HTMLElement>("textarea, .draft-image")
      ?.focus({ preventScroll: true });
    row?.scrollIntoView({ block: "nearest" });
  });
}

type EditorProps = {
  articles: MarkdownArticle[];
  example: ArticleDraft;
  images: ProjectImage[];
  articlePage: ReactNode;
};

// Only the article changes in the server-rendered blog layout.
type ViewProps = ComponentProps<typeof ArticleView>;
const DraftContext = createContext<Pick<
  ViewProps,
  "article" | "fields"
> | null>(null);

export function EditorArticle(
  props: Pick<ViewProps, "navigation" | "sidebar" | "related">,
) {
  const view = useContext(DraftContext);
  if (!view) return null;
  return <ArticleView {...props} {...view} maskDraft />;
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

function DraftEditor({ example, images, articles, articlePage }: EditorProps) {
  const locale = useLocale();
  const fa = locale === "fa";
  const storageKey = "tactic.blog.v1." + locale;
  const [draft, setDraft] = useState<ArticleDraft & { edited?: boolean }>(
    () => {
      try {
        const saved = sessionStorage.getItem(storageKey);
        if (saved) return JSON.parse(saved);
      } catch {
        // Private browsing may disable storage. Editing still works in memory.
      }
      return { ...example, publishedAt: today(), edited: false };
    },
  );
  const [showArticles, setShowArticles] = useState(false);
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
  const { value: body, parts } = draftLayout(blocks);

  function update(changes: Partial<ArticleDraft>) {
    save({ ...draft, ...changes }, true);
  }
  function save(article: ArticleDraft, edited: boolean) {
    setError("");
    const next = { ...article, edited };
    setDraft(next);
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(next));
      setStorageFailed(false);
    } catch {
      setStorageFailed(true);
    }
  }
  function insert(kind: Block["kind"], index: number) {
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

  function replace(next: ArticleDraft) {
    if (
      draft.edited !== false &&
      !window.confirm(
        fa
          ? "تغییرات فعلی این تب جایگزین می‌شوند. اگر هنوز خروجی نگرفته‌اید، اول انصراف بدهید. ادامه می‌دهید؟"
          : "Replace this tab’s changes? Cancel and export first to keep a copy.",
      )
    )
      return;
    save(next, false);
    setShowArticles(false);
    window.scrollTo({ top: 0 });
    if (!next.title) document.getElementById("draft-title")?.focus();
  }
  function startNew() {
    replace({
      title: "",
      description: "",
      category: "",
      slug: "",
      publishedAt: today(),
      coverImage: undefined,
      blocks: [{ kind: "paragraph", text: "", id: "first" }],
    });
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
    if (draft.updatedAt && draft.publishedAt > draft.updatedAt) {
      setError(
        fa
          ? "تاریخ انتشار باید پیش از آخرین به‌روزرسانی یا هم‌زمان با آن باشد."
          : "Publication cannot be later than the last update.",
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
    save(draft, false);
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  const title = fa ? "عنوان مقاله" : "Article title";
  const openLabel = fa ? "باز کردن مقاله" : "Open article";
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
  }

  const dateLabel = fa ? "تاریخ انتشار" : "Publication date";
  const toggleLabel = preview
    ? fa
      ? "ویرایش"
      : "Edit"
    : fa
      ? "پیش‌نمایش"
      : "Preview";

  const fields: ViewProps["fields"] = preview
    ? undefined
    : {
        category: (
          <input
            className="editor-input"
            aria-label={category}
            placeholder={category}
            value={draft.category}
            onChange={(event) => update({ category: event.target.value })}
          />
        ),
        date: (
          <label className="draft-date relative">
            {draft.publishedAt ? (
              <ArticleDate locale={locale} date={draft.publishedAt} />
            ) : (
              dateLabel
            )}
            <input
              type="date"
              aria-label={dateLabel}
              dir="ltr"
              min="0001-01-01"
              max="9999-12-31"
              value={draft.publishedAt}
              onChange={(event) => update({ publishedAt: event.target.value })}
            />
          </label>
        ),
        title: (
          <textarea
            id="draft-title"
            rows={1}
            className="editor-input"
            aria-label={title}
            placeholder={title}
            value={draft.title}
            onChange={(event) => update({ title: event.target.value })}
          />
        ),
        description: (
          <textarea
            rows={1}
            className="editor-input"
            aria-label={description}
            placeholder={description}
            value={draft.description}
            onChange={(event) => update({ description: event.target.value })}
          />
        ),
        cover: (
          <div className="relative">
            <button
              type="button"
              className="relative block aspect-4/3 w-full overflow-hidden rounded-(--studio-radius) bg-canvas text-studio-focus"
              aria-label={coverLabel}
              onClick={() =>
                setPicker({ target: "cover", initial: coverImage })
              }
            >
              {coverImage && (
                <Image
                  {...coverImage}
                  loading="eager"
                  sizes="(max-width:760px) 90vw, 42vw"
                />
              )}
              <span
                className={
                  "absolute flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold shadow-md " +
                  (coverImage
                    ? "cover-action start-4 bottom-4"
                    : "inset-0 m-auto size-fit")
                }
              >
                <Icon name="image" />
                {coverLabel}
              </span>
            </button>
            {coverImage && (
              <span className="cover-action absolute end-4 bottom-4 rounded-full bg-white shadow-md">
                <Tool
                  icon="remove"
                  label={fa ? "حذف تصویر شاخص" : "Remove cover"}
                  onClick={() => update({ coverImage: undefined })}
                />
              </span>
            )}
          </div>
        ),
        body: (
          <div className="draft-blocks">
            <InsertBlock index={0} insert={(kind) => insert(kind, 0)} />
            {parts.map(({ block, value, lineOffset }, i) => (
              <BlockField
                key={block.id}
                block={block}
                index={i}
                last={i === blocks.length - 1}
                markdown={value}
                lineOffset={lineOffset}
                insert={(kind) => insert(kind, i + 1)}
                change={(next) => update({ blocks: blocks.with(i, next) })}
                move={(by) => {
                  update({
                    blocks: blocks.with(i, blocks[i + by]).with(i + by, block),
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
        ),
      };

  return (
    <DraftContext
      value={{
        article: {
          ...draft,
          locale,
          body: { format: "markdown", value: body },
        },
        fields,
      }}
    >
      {articlePage}
      <div
        className={
          "blog-editor fixed bottom-5 z-30 flex items-center gap-1 rounded-full border border-border bg-white/95 p-1.5 font-studio-body text-studio-ink shadow-lg backdrop-blur-md print:hidden " +
          (preview
            ? "left-1/2 -translate-x-1/2 min-[1280px]:bottom-20 min-[1280px]:left-5 min-[1280px]:translate-x-0"
            : "right-3 max-w-[calc(100vw-5rem)] sm:right-auto sm:left-1/2 sm:-translate-x-1/2")
        }
        data-clarity-mask="true"
      >
        {!preview && (
          <>
            <Tool
              icon="new"
              label={fa ? "مقالهٔ جدید" : "New article"}
              onClick={startNew}
            />
            <button
              type="button"
              className="flex shrink-0 items-center gap-2 rounded-full p-2 text-sm font-semibold hover:bg-canvas"
              title={openLabel}
              onClick={() => setShowArticles(true)}
            >
              <Icon name="open" />
              <span className="max-lg:sr-only">{openLabel}</span>
            </button>
            <label
              dir="ltr"
              className="flex min-w-0 items-center gap-1 border-x border-border px-3 font-sans text-sm text-muted max-sm:px-2"
            >
              <input
                className="w-48 min-w-0 py-1 text-studio-ink max-sm:w-[32vw]"
                placeholder="article-slug"
                aria-label={fa ? "نام فایل" : "Filename"}
                value={draft.slug}
                onChange={(event) => update({ slug: event.target.value })}
              />
              .md
            </label>
          </>
        )}
        <button
          type="button"
          className="flex shrink-0 items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold whitespace-nowrap text-studio-focus hover:bg-canvas max-sm:px-2"
          onClick={togglePreview}
          title={toggleLabel}
        >
          <Icon name={preview ? "edit" : "preview"} />
          <span className="max-sm:sr-only">{toggleLabel}</span>
        </button>
        <button
          type="button"
          className="editor-primary shrink-0 whitespace-nowrap"
          title={exportLabel}
          onClick={download}
        >
          <Icon name="download" />
          <span className={preview ? "sr-only" : "max-sm:sr-only"}>
            {exportLabel}
          </span>
        </button>
      </div>
      {(error || storageFailed) && (
        <p
          role="alert"
          className="fixed bottom-22 left-1/2 z-30 w-max max-w-[90vw] -translate-x-1/2 rounded-xl bg-white p-3 font-studio-body text-sm text-red-800 shadow-md"
        >
          {error ||
            (fa
              ? "ذخیرهٔ تب در دسترس نیست. قبل از خروج فایل را دانلود کنید."
              : "Tab storage unavailable. Download before leaving.")}
        </p>
      )}
      {showArticles && (
        <ArticlePicker
          articles={articles}
          close={() => setShowArticles(false)}
          choose={(record) => replace(articleDraft(record, images))}
        />
      )}
      {picker && (
        <ImagePicker
          images={images}
          initial={picker.initial}
          close={() => setPicker(undefined)}
          choose={choose}
        />
      )}
    </DraftContext>
  );
}
