import type { Locale } from "../i18n/locales";
import type { ProjectImage } from "./types";

export type TextKind =
  "paragraph" | "h2" | "h3" | "quote" | "bullets" | "numbered" | "code";
export type Block = { id: string } & (
  | { kind: TextKind; text: string }
  | { kind: "image"; image: ProjectImage }
  | { kind: "divider" }
);

export type ArticleDraft = {
  title: string;
  description: string;
  category: string;
  slug: string;
  publishedAt: string;
  coverImage?: ProjectImage;
  blocks: Block[];
};

export function blockMarkdown(block: Block): string {
  if (block.kind === "divider") return "---";
  if (block.kind === "image") {
    const { alt, src } = block.image;
    const label = alt.replace(/([\\[\]*_~`<>])/g, "\\$1").replace(/\s+/g, " ");
    return `![${label}](${src})`;
  }
  const text = block.text.trim();
  if (!text) return "";
  switch (block.kind) {
    case "paragraph":
      return text;
    case "h2":
    case "h3":
      return (
        (block.kind === "h2" ? "## " : "### ") + text.replace(/\r?\n/g, " ")
      );
    case "quote":
      return text
        .split(/\r?\n/)
        .map((line) => "> " + line)
        .join("\n");
    case "bullets":
    case "numbered":
      return text
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map(
          (line, i) => (block.kind === "bullets" ? "- " : `${i + 1}. `) + line,
        )
        .join("\n");
    case "code": {
      const fence = "`".repeat(
        Math.max(3, ...(text.match(/`+/g) ?? []).map((run) => run.length + 1)),
      );
      return `${fence}\n${block.text}\n${fence}`;
    }
  }
}

// Block renderers and the full-page contents list share Markdown line numbers.
export function draftLayout(blocks: Block[]) {
  let offset = 0;
  const parts = blocks.map((block) => {
    const value = blockMarkdown(block);
    const lineOffset = offset;
    if (value) offset += value.split("\n").length + 1;
    return { block, value, lineOffset };
  });
  const value = parts
    .map((part) => part.value)
    .filter(Boolean)
    .join("\n\n");
  return { parts, value };
}

export function draftBody(blocks: Block[]) {
  return draftLayout(blocks).value;
}

export function draftMarkdown(draft: ArticleDraft, locale: Locale) {
  const {
    slug,
    title,
    description,
    category,
    publishedAt,
    coverImage,
    blocks,
  } = draft;
  const quote = (value: string) => JSON.stringify(value.trim());
  const fields = [
    "title: " + quote(title),
    "slug: " + quote(slug),
    "description: " + quote(description),
    "category: " + quote(category),
    "sites: [" + locale + "]",
    "status: draft",
    "publishedAt: " + quote(publishedAt),
  ];
  if (coverImage)
    fields.push(
      "coverImage:",
      "  src: " + quote(coverImage.src),
      "  alt: " + quote(coverImage.alt),
      "  width: " + coverImage.width,
      "  height: " + coverImage.height,
    );
  return ["---", ...fields, "---", "", draftBody(blocks), ""].join("\n");
}
