import type { ComponentProps } from "react";
import type { Block } from "@/lib/content/article-draft";
import { useLocale } from "@/app/_components/locale-provider";

const icons = {
  paragraph: "M4 5h16M4 12h16M4 19h10",
  image:
    "M3 4h18v16H3z M3 17l5-5 4 4 4-5 5 6 M10 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0",
  quote: "M5 6h6v7l-4 5H4l3-5H5z M15 6h6v7l-4 5h-3l3-5h-2z",
  bullets: "M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1",
  numbered: "M10 6h11M10 18h11M3 4l2-1v6M3 9h4M3 15q1-3 3-1t-3 6h4",
  code: "M7 6l-5 6 5 6m10-12 5 6-5 6m-3-15-4 18",
  divider: "M2 12h20M6 6h12M6 18h12",
  plus: "M12 5v14M5 12h14",
  up: "M6 10l6-6 6 6M12 4v16",
  down: "M6 14l6 6 6-6M12 20V4",
  remove: "M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
  preview: "M2 12Q12 -3 22 12Q12 27 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  edit: "M4 15 16 3l5 5L9 20l-6 1z M13 6l5 5",
  close: "m6 6 12 12M6 18 18 6",
  open: "M3 19V5h7l2 3h8v3M3 19l3-8h16l-3 8z",
  new: "M14 2H5v20h14V7l-5-5v5h5M9 14h6m-3-3v6",
};

export function Icon({ name }: { name: keyof typeof icons | "h2" | "h3" }) {
  if (name === "h2" || name === "h3")
    return (
      <span
        dir="ltr"
        aria-hidden
        className="w-5 text-center font-sans text-sm font-bold"
      >
        {name.toUpperCase()}
      </span>
    );
  return (
    <svg
      aria-hidden
      className="size-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 24 24"
    >
      <path d={icons[name]} />
    </svg>
  );
}

export function Tool({
  icon,
  label,
  ...props
}: ComponentProps<"button"> & { icon: keyof typeof icons; label: string }) {
  return (
    <button
      type="button"
      className="grid size-9 place-items-center rounded-full hover:bg-canvas disabled:opacity-25"
      aria-label={label}
      title={label}
      {...props}
    >
      <Icon name={icon} />
    </button>
  );
}

export const blockLabels = {
  paragraph: ["متن", "Text"],
  image: ["تصویر", "Image"],
  h2: ["تیتر اصلی", "Heading"],
  h3: ["زیرتیتر", "Subheading"],
  bullets: ["فهرست", "List"],
  numbered: ["شماره‌دار", "Numbered"],
  quote: ["نقل‌قول", "Quote"],
  code: ["کد", "Code"],
  divider: ["جداکننده", "Divider"],
} satisfies Record<Block["kind"], string[]>;

export function BlockPalette({
  insert,
}: {
  insert: (kind: Block["kind"]) => void;
}) {
  const fa = useLocale() === "fa";
  return (
    <div className="rounded-(--studio-radius) border border-border bg-white p-5 shadow-[0_12px_42px_#3039220a]">
      <h2 className="mb-4 text-lg font-bold">
        {fa ? "افزودن بلاک" : "Add a block"}
      </h2>
      <div className="grid grid-cols-2 gap-1">
        {(Object.keys(blockLabels) as Block["kind"][]).map((kind) => (
          <button
            key={kind}
            type="button"
            onClick={() => insert(kind)}
            className="flex items-center gap-2 rounded-xl py-2 text-start text-sm hover:bg-canvas"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-canvas text-studio-focus">
              <Icon name={kind} />
            </span>
            {blockLabels[kind][fa ? 0 : 1]}
          </button>
        ))}
      </div>
    </div>
  );
}
