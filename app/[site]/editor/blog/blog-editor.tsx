"use client";

import Image from "next/image";
import {
  createContext,
  useContext,
  useState,
  useRef,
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
import { useDraftLibrary } from "./use-draft-library";
import type { LocalPhoto } from "@/lib/content/article-archive";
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
  "article" | "fields" | "imageUrls"
> | null>(null);

export function EditorArticle(
  props: Pick<ViewProps, "navigation" | "sidebar" | "related">,
) {
  const view = useContext(DraftContext);
  if (!view) return null;
  return <ArticleView {...props} {...view} maskDraft />;
}

// Resolve browser storage and the local date after hydration.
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
  const library = useDraftLibrary(locale, { ...example, publishedAt: today() });
  const { draft, photos, imageUrls, status } = library;
  const downloadMenu = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);
  const [showArticles, setShowArticles] = useState(false);
  const [preview, setPreview] = useState(false);
  const [picker, setPicker] = useState<{
    target: "cover" | "block";
    id?: string;
    index?: number;
    initial?: ProjectImage;
  }>();
  const [error, setError] = useState("");
  const { blocks, coverImage } = draft;
  const { value: body, parts } = draftLayout(blocks);
  if (status === "loading")
    return (
      <p className="p-8">
        {fa ? "در حال باز کردن مقاله…" : "Opening article…"}
      </p>
    );

  function update(changes: Partial<ArticleDraft>, photo?: LocalPhoto) {
    setError("");
    library.update(changes, photo);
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
  function choose(image: ProjectImage, photo?: LocalPhoto) {
    if (picker?.target === "cover") update({ coverImage: image }, photo);
    else if (picker?.id)
      update(
        {
          blocks: blocks.map((b) =>
            b.id === picker.id ? { ...b, kind: "image", image } : b,
          ),
        },
        photo,
      );
    else {
      const id = crypto.randomUUID();
      update(
        {
          blocks: blocks.toSpliced(picker?.index ?? blocks.length, 0, {
            kind: "image",
            image,
            id,
          }),
        },
        photo,
      );
      focusBlock(id);
    }
    setPicker(undefined);
  }

  function opened() {
    setError("");
    setShowArticles(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function canSwitch() {
    return (
      status !== "failed" ||
      window.confirm(
        fa
          ? "تغییرات ذخیره نشده‌اند. برای نگه داشتن آن‌ها اول خروجی بگیرید. ادامه می‌دهید؟"
          : "Changes are not saved. Export a copy first. Continue?",
      )
    );
  }
  function startNew() {
    if (!canSwitch()) return;
    library.start({
      title: "",
      description: "",
      category: "",
      slug: "",
      publishedAt: today(),
      blocks: [{ kind: "paragraph", text: "", id: "first" }],
    });
    opened();
    document.getElementById("draft-title")?.focus();
  }
  async function download(zip: boolean) {
    downloadMenu.current?.hidePopover();
    setError("");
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
    setExporting(true);
    try {
      const markdown = draftMarkdown(draft, locale);
      const file = zip
        ? await (
            await import("@/lib/content/article-archive")
          ).packArticle(markdown, locale, photos)
        : new Blob([markdown], { type: "text/markdown;charset=utf-8" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(file);
      link.download = draft.slug + (zip ? ".zip" : ".md");
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    } catch {
      setError(
        fa
          ? "ساخت ZIP انجام نشد. اندازهٔ تصاویر و مشخصات مقاله را بررسی کنید."
          : "ZIP export failed. Check image sizes and article details.",
      );
    } finally {
      setExporting(false);
    }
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
  const exportLabel = fa ? "خروجی" : "Export";
  const saveLabel =
    status === "saved"
      ? fa
        ? "در این مرورگر ذخیره شد"
        : "Saved in this browser"
      : status === "saving"
        ? fa
          ? "در حال ذخیره…"
          : "Saving…"
        : "";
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
                  src={imageUrls.get(coverImage.src) ?? coverImage.src}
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
                imageUrls={imageUrls}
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
        imageUrls,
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
              disabled={status === "saving"}
              onClick={startNew}
            />
            <button
              type="button"
              className="flex shrink-0 items-center gap-2 rounded-full p-2 text-sm font-semibold hover:bg-canvas"
              title={openLabel}
              disabled={status === "saving"}
              onClick={() => {
                if (canSwitch()) setShowArticles(true);
              }}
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
              <output
                title={saveLabel}
                className="hidden w-4 text-center text-studio-focus sm:block"
              >
                <span className="sr-only">{saveLabel}</span>
                <span aria-hidden>
                  {status === "saved" ? "✓" : status === "saving" ? "…" : ""}
                </span>
              </output>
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
          disabled={exporting}
          popoverTarget="export-options"
        >
          <Icon name="download" />
          <span className={preview ? "sr-only" : "max-sm:sr-only"}>
            {exportLabel}
          </span>
        </button>
      </div>
      <div
        id="export-options"
        popover="auto"
        ref={downloadMenu}
        className="blog-editor fixed inset-0 m-auto max-h-[85dvh] w-[min(90%,23rem)] rounded-3xl border border-border bg-white p-5 text-studio-ink shadow-xl backdrop:bg-studio-ink/30"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">
            {fa ? "خروجی مقاله" : "Export article"}
          </h2>
          <Tool
            icon="close"
            label={fa ? "بستن" : "Close"}
            onClick={() => downloadMenu.current?.hidePopover()}
          />
        </div>
        <button
          type="button"
          className="editor-primary w-full justify-center"
          onClick={() => download(true)}
        >
          <Icon name="download" />
          {fa ? "خروجی ZIP" : "Export ZIP"}
        </button>
        <p className="my-3 text-sm text-muted">
          {fa
            ? "شامل Markdown و عکس‌های جدید است. می‌توانید این فایل را در مرورگر دیگری باز کنید."
            : "Includes Markdown and new images. Reopen this file in another browser."}
        </p>
        <button
          type="button"
          className="flex w-full items-center justify-center gap-2 rounded-full border border-border p-2 text-sm font-bold hover:bg-canvas"
          onClick={() => download(false)}
        >
          <Icon name="download" />
          {fa ? "خروجی Markdown" : "Export Markdown"}
        </button>
        {photos.length > 0 && (
          <p className="mt-2 text-sm text-muted">
            {fa
              ? "فایل Markdown فقط مسیر عکس‌ها را نگه می‌دارد."
              : "Markdown includes only the image paths."}
          </p>
        )}
      </div>
      {(error || status === "failed") && (
        <p
          role="alert"
          className="fixed bottom-22 left-1/2 z-30 w-max max-w-[90vw] -translate-x-1/2 rounded-xl bg-white p-3 font-studio-body text-sm text-red-800 shadow-md"
        >
          {error ||
            (fa
              ? "ذخیرهٔ محلی انجام نشد. قبل از خروج فایل را دانلود کنید."
              : "Local storage unavailable. Download before leaving.")}
        </p>
      )}
      {showArticles && (
        <ArticlePicker
          articles={articles}
          close={() => setShowArticles(false)}
          images={images}
          choose={(record) => {
            library.start(articleDraft(record, images), record.slug);
            opened();
          }}
          select={async (id) => {
            await library.select(id);
            opened();
          }}
          importDraft={async (draft, media) => {
            await library.importDraft(draft, media);
            opened();
          }}
          remove={library.remove}
        />
      )}
      {picker && (
        <ImagePicker
          images={[
            ...photos.map((item) => item.image),
            ...images.filter((img) => !imageUrls.has(img.src)),
          ]}
          imageUrls={imageUrls}
          initial={picker.initial}
          close={() => setPicker(undefined)}
          choose={choose}
        />
      )}
    </DraftContext>
  );
}
