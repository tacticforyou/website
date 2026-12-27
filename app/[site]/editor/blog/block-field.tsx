import Image from "next/image";
import { useLocale } from "@/app/_components/locale-provider";
import { ContentBody } from "@/app/_components/content-body";
import { blockMarkdown, type Block } from "@/lib/content/article-draft";
import { blockLabels, Icon, Tool } from "./controls";

export function BlockField({
  block,
  first,
  last,
  change,
  move,
  remove,
  pick,
  insert,
}: {
  block: Block;
  first: boolean;
  last: boolean;
  change: (next: Block) => void;
  move: (by: number) => void;
  remove: () => void;
  pick: () => void;
  insert: (kind: Block["kind"]) => void;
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
          className="block w-full"
        >
          <Image
            {...block.image}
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
  const formatted =
    "text" in block &&
    block.text.trim() &&
    (block.kind === "bullets" ||
      block.kind === "numbered" ||
      (/[*_`[]/.test(block.text) && block.kind !== "code"));
  return (
    <div
      id={"block-" + block.id}
      className="draft-block relative scroll-mt-32"
      data-kind={block.kind}
    >
      <div className="mb-1 flex items-center gap-1 text-sm text-studio-focus">
        <span className="me-auto">{label}</span>
        <label className="relative grid size-9 place-items-center rounded-full focus-within:ring-2 hover:bg-canvas">
          <Icon name="plus" />
          <select
            aria-label={fa ? "درج بعد از این بلاک" : "Insert after this block"}
            title={fa ? "درج بعد از این بلاک" : "Insert after this block"}
            value=""
            onChange={(event) => insert(event.target.value as Block["kind"])}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          >
            <option disabled value="">
              {fa ? "درج بلاک" : "Insert block"}
            </option>
            {Object.entries(blockLabels).map(([kind, names]) => (
              <option key={kind} value={kind}>
                {names[fa ? 0 : 1]}
              </option>
            ))}
          </select>
        </label>
        <Tool
          icon="up"
          label={fa ? "انتقال به بالا" : "Move up"}
          disabled={first}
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
      <div className="relative">
        {formatted && (
          <div className="block-render" aria-hidden inert>
            <ContentBody
              body={{ format: "markdown", value: blockMarkdown(block) }}
            />
          </div>
        )}
        {field()}
      </div>
    </div>
  );
}
