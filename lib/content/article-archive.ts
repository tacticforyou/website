import { unzipSync, zipSync } from "fflate";
import { parseArticleMarkdown } from "./article-markdown.mjs";
import type { Locale } from "../i18n/locales";
import type { ProjectImage } from "./types";

export type LocalPhoto = { image: ProjectImage; blob: Blob };

const mb = 1024 * 1024;
const maxBytes = 64 * mb;
const maxImage = 12 * mb;
const maxFiles = 65;
const imagePath = /^public\/images\/blog\/[a-z0-9-]+\.webp$/;
const articlePath = /^content\/blog\/(fa|en)\/[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;

// Apply the same limits in both directions. Count before allocating decoded data.
function entryCheck() {
  const names = new Set<string>();
  let total = 0;
  let articles = 0;
  return (name: string, size: number) => {
    const md = articlePath.test(name);
    if (
      (!md && !imagePath.test(name)) ||
      (md && ++articles > 1) ||
      names.has(name) ||
      names.size >= maxFiles ||
      !size ||
      size > (md ? mb : maxImage) ||
      (total += size) > maxBytes
    )
      throw new Error("Invalid article archive entry");
    names.add(name);
  };
}

export async function packArticle(
  markdown: string,
  locale: Locale,
  photos: LocalPhoto[],
) {
  const article = parseArticleMarkdown(markdown, "article.md");
  const path = `content/blog/${locale}/${article.slug}.md`;
  const files: Record<string, Uint8Array> = {
    [path]: new TextEncoder().encode(markdown),
  };
  const check = entryCheck();
  check(path, files[path].length);
  for (const { image, blob } of photos) {
    const name = "public" + image.src;
    check(name, blob.size);
    files[name] = new Uint8Array(await blob.arrayBuffer());
  }
  // WebP is already compressed.
  const bytes = zipSync(files, { level: 0 });
  return new Blob([bytes], { type: "application/zip" });
}

export async function unpackArticle(file: Blob, locale: Locale) {
  if (file.size > maxBytes + mb) throw new Error("Archive too large");
  const check = entryCheck();
  const files = unzipSync(new Uint8Array(await file.arrayBuffer()), {
    filter({ name, size, originalSize, compression }) {
      if (size > maxBytes || (!compression && size !== originalSize))
        throw new Error("Invalid size");
      check(name, originalSize);
      return true;
    },
  });
  const path = Object.keys(files).find((name) => articlePath.test(name));
  if (!path) throw new Error("Missing article");
  const markdown = new TextDecoder("utf-8", { fatal: true }).decode(
    files[path],
  );
  const article = parseArticleMarkdown(markdown, path);
  if (
    path !== `content/blog/${locale}/${article.slug}.md` ||
    !article.sites.includes(locale) ||
    !article.markdown
  )
    throw new Error("Mismatched article");
  const images = new Map<string, Blob>();
  for (const [name, data] of Object.entries(files)) {
    if (name === path) continue;
    if (
      String.fromCharCode(...data.slice(0, 4)) !== "RIFF" ||
      String.fromCharCode(...data.slice(8, 12)) !== "WEBP"
    )
      throw new Error("Expected WebP");
    images.set(
      name.slice("public".length),
      new Blob([data], { type: "image/webp" }),
    );
  }
  return { article, images };
}
