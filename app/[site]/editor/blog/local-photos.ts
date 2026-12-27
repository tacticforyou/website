import type { LocalPhoto } from "@/lib/content/article-archive";
import {
  articleImagePaths,
  type MarkdownArticle,
} from "@/lib/content/article-draft";
import type { ProjectImage } from "@/lib/content/types";

export async function newPhoto(file: File): Promise<LocalPhoto> {
  if (
    !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    file.size > 24 * 1024 * 1024
  )
    throw new Error("Unsupported photo");
  const source = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  try {
    const ratio = Math.min(1, 2560 / Math.max(source.width, source.height));
    canvas.width = Math.max(1, Math.round(source.width * ratio));
    canvas.height = Math.max(1, Math.round(source.height * ratio));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("No canvas");
    context.drawImage(source, 0, 0, canvas.width, canvas.height);
  } finally {
    source.close();
  }
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", 0.9),
  );
  if (blob?.type !== "image/webp") throw new Error("WebP unavailable");
  const src = "/images/blog/" + crypto.randomUUID() + ".webp";
  return {
    image: { src, width: canvas.width, height: canvas.height, alt: "" },
    blob,
  };
}

export async function decodePhotos(
  article: MarkdownArticle,
  files: Map<string, Blob>,
  published: ProjectImage[],
) {
  const expected = articleImagePaths(article.markdown, article.coverImage);
  const photos: LocalPhoto[] = [];
  for (const [src, blob] of files) {
    if (!expected.has(src)) throw new Error("Unused photo");
    const bitmap = await createImageBitmap(blob);
    const { width, height } = bitmap;
    bitmap.close();
    if (Math.max(width, height) > 2560) throw new Error("Image too large");
    const cover =
      article.coverImage?.src === src ? article.coverImage : undefined;
    if (cover && (cover.width !== width || cover.height !== height))
      throw new Error("Invalid cover dimensions");
    photos.push({ image: { src, width, height, alt: cover?.alt ?? "" }, blob });
  }
  for (const src of expected) {
    if (!files.has(src) && !published.some((image) => image.src === src))
      throw new Error("Missing article image");
  }
  return photos;
}
