import { useId, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { useLocale } from "@/app/_components/locale-provider";
import { ContentBody } from "@/app/_components/content-body";
import type { Block } from "@/lib/content/article-draft";
import { blockLabels, BlockPalette, Icon, Tool } from "./controls";

type Insert = (kind: Block["kind"]) => void;

export function InsertBlock({
  index,
  insert,
  children,
}: {
  index: number;
  insert: Insert;
  children?: ReactNode;
}) {
  const fa = useLocale() === "fa";
  const menu = useRef<HTMLDivElement>(null);
  const id = useId();
  const [open, setOpen] = useState(false);
  const label =
    index === 0
      ? fa
        ? "درج در ابتدای مقاله"
        : "Insert at start"
      : fa
        ? "درج بعد از بلاک " + index
        : "Insert after block " + index;
  return (
    <div className="draft-gap relative flex h-10 items-center justify-center">
      <button
        type="button"
        className="draft-plus relative grid size-8 place-items-center rounded-full border border-border bg-white text-studio-focus hover:bg-canvas"
        popoverTarget={id}
        aria-label={label}
        title={label}
      >
        <Icon name="plus" />
      </button>
      <div
        id={id}
        ref={menu}
        className="draft-menu m-auto max-h-[85dvh] w-[min(21rem,92vw)] rounded-2xl bg-white text-studio-ink shadow-xl"
        popover="auto"
        onToggle={(event) => setOpen(event.newState === "open")}
      >
        {open && (
          <BlockPalette
            insert={(kind) => {
              menu.current?.hidePopover();
              insert(kind);
            }}
          />
        )}
      </div>
      {children}
    </div>
  );
}

export function BlockField({
  block,
  index,
  markdown,
  lineOffset,
  imageUrls,
  last,
  change,
  move,
  remove,
  pick,
  insert,
}: {
  block: Block;
  index: number;
  markdown: string;
  lineOffset: number;
  imageUrls: Map<string, string>;
  last: boolean;
  change: (next: Block) => void;
  move: (by: number) => void;
  remove: () => void;
  pick: () => void;
  insert: Insert;
}) {
  const fa = useLocale() === "fa";
  const label = blockLabels[block.kind][fa ? 0 : 1];
  function field() {
    if (block.kind === "divider") return <hr className="my-4 border-border" />;
    if (block.kind === "image")
      return (
        <button
          type="button"
          onClick={pick}
          aria-label={fa ? "ویرایش تصویر" : "Edit image"}
          className="draft-image block w-full rounded-(--studio-radius)"
        >
          <Image
            {...block.image}
            src={imageUrls.get(block.image.src) ?? block.image.src}
            sizes="(max-width:760px) 90vw, 45vw"
            className="h-auto w-full rounded-(--studio-radius)"
          />
        </button>
      );
    const list = block.kind === "bullets" || block.kind === "numbered";
    const Tag =
      block.kind === "h2" || block.kind === "h3"
        ? block.kind
        : block.kind === "quote"
          ? "blockquote"
          : "p";
    return (
      <Tag>
        <textarea
          rows={1}
          value={block.text}
          aria-label={label}
          placeholder={
            list
              ? fa
                ? "هر مورد را در یک خط بنویسید"
                : "One item per line"
              : label + "…"
          }
          className="editor-input"
          dir={block.kind === "code" ? "ltr" : undefined}
          onChange={(event) => change({ ...block, text: event.target.value })}
          onKeyDown={(event) => {
            if (event.key === "Escape") event.currentTarget.blur();
            if (
              event.key === "Enter" &&
              !event.nativeEvent.isComposing &&
              !event.shiftKey &&
              !list &&
              block.kind !== "code" &&
              event.currentTarget.selectionStart === block.text.length
            ) {
              event.preventDefault();
              insert("paragraph");
            }
          }}
        />
      </Tag>
    );
  }
  const formatted = "text" in block && markdown && block.kind !== "code";
  return (
    <div
      id={"block-" + block.id}
      className="draft-block relative scroll-mt-12 scroll-mb-28"
      data-kind={block.kind}
    >
      <div className="relative">
        {formatted && (
          <div className="block-render" aria-hidden inert>
            <ContentBody
              body={{ format: "markdown", value: markdown }}
              lineOffset={lineOffset}
              imageUrls={imageUrls}
            />
          </div>
        )}
        {field()}
      </div>
      <InsertBlock index={index + 1} insert={insert}>
        <div className="block-tools absolute end-0 flex items-center rounded-full bg-white text-studio-focus">
          <Tool
            icon="up"
            label={fa ? "انتقال به بالا" : "Move up"}
            disabled={index === 0}
            onClick={() => move(-1)}
          />
          <Tool
            icon="down"
            label={fa ? "انتقال به پایین" : "Move down"}
            disabled={last}
            onClick={() => move(1)}
          />
          <Tool
            icon="remove"
            label={fa ? "حذف بلاک" : "Remove block"}
            onClick={remove}
          />
        </div>
      </InsertBlock>
    </div>
  );
}
