import { fromMarkdown } from "mdast-util-from-markdown";
import type { parseArticleMarkdown } from "./article-markdown.mjs";
import type { Locale } from "../i18n/locales";
import type { ProjectImage } from "./types";

export type TextKind =
  "paragraph" | "h2" | "h3" | "quote" | "bullets" | "numbered" | "code";
export type Block = { id: string } & (
  | { kind: TextKind; text: string }
  | { kind: "image"; image: ProjectImage }
  | { kind: "divider" }
);

export type MarkdownArticle = ReturnType<typeof parseArticleMarkdown>;

export type ArticleDraft = Omit<
  MarkdownArticle,
  "markdown" | "sites" | "status"
> & {
  sites?: Locale[];
  status?: "draft" | "published";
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

export function articleDraft(
  { markdown, ...fields }: MarkdownArticle,
  images: ProjectImage[],
): ArticleDraft {
  const source = markdown.replace(/\r\n?/g, "\n");
  const blocks = fromMarkdown(source).children.map((node, i): Block => {
    const id = "import-" + i;
    const raw = source.slice(
      node.position!.start.offset,
      node.position!.end.offset,
    );
    let block: Block | undefined;
    switch (node.type) {
      case "heading":
        if (node.depth === 2 || node.depth === 3)
          block = {
            id,
            kind: node.depth === 2 ? "h2" : "h3",
            text: raw.replace(/^#{2,3} /, ""),
          };
        break;
      case "blockquote":
        block = { id, kind: "quote", text: raw.replace(/^> /gm, "") };
        break;
      case "list":
        block = {
          id,
          kind: node.ordered ? "numbered" : "bullets",
          text: raw.replace(/^(?:- |\d+\. )/gm, ""),
        };
        break;
      case "code":
        block = { id, kind: "code", text: node.value };
        break;
      case "thematicBreak":
        block = { id, kind: "divider" };
        break;
      case "paragraph": {
        const [child] = node.children;
        if (node.children.length === 1 && child.type === "image") {
          const image = images.find((item) => item.src === child.url);
          if (image)
            block = {
              id,
              kind: "image",
              image: { ...image, alt: child.alt ?? "" },
            };
        }
      }
    }
    // Keep source syntax editable when a specialized field would drop formatting.
    return block && blockMarkdown(block) === raw
      ? block
      : { id, kind: "paragraph", text: raw };
  });
  return { ...fields, blocks };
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
    "slug: " + (/^[a-z][a-z0-9]*-[a-z0-9-]+$/.test(slug) ? slug : quote(slug)),
    "description: " + quote(description),
    ...(draft.services
      ? ["services: [" + draft.services.join(", ") + "]"]
      : []),
    "category: " + quote(category),
    "sites: [" + (draft.sites ?? [locale]).join(", ") + "]",
    "status: " + (draft.status ?? "draft"),
    "publishedAt: " + quote(publishedAt),
  ];
  if (draft.updatedAt) fields.push("updatedAt: " + quote(draft.updatedAt));
  if (coverImage)
    fields.push(
      "coverImage:",
      "  src: " + coverImage.src,
      "  alt: " + quote(coverImage.alt),
      "  width: " + coverImage.width,
      "  height: " + coverImage.height,
    );
  return ["---", ...fields, "---", "", draftBody(blocks), ""].join("\n");
}

// Use actual Markdown images, ignoring examples inside code fences.
export function articleImagePaths(markdown: string, cover?: ProjectImage) {
  const paths = new Set<string>();
  if (cover) paths.add(cover.src);
  type Node = { type: string; url?: string; children?: Node[] };
  function visit(node: Node) {
    if (
      node.type === "image" &&
      node.url &&
      /^\/images\/blog\/[a-z0-9-]+\.webp$/.test(node.url)
    )
      paths.add(node.url);
    node.children?.forEach(visit);
  }
  visit(fromMarkdown(markdown));
  return paths;
}
