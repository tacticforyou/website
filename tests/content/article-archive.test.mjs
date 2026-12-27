import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { zipSync, unzipSync } from "fflate";
import {
  packArticle,
  unpackArticle,
} from "../../lib/content/article-archive.ts";
import {
  articleDraft,
  articleImagePaths,
  draftMarkdown,
} from "../../lib/content/article-draft.ts";

const photo = {
  src: "/images/blog/photo-1.webp",
  alt: "نوشیدنی",
  width: 1024,
  height: 576,
};
const draft = {
  title: "Clouds",
  slug: "clouds",
  category: "Photo",
  description: "A drink",
  publishedAt: "2026-10-12",
  services: ["content"],
  coverImage: photo,
  blocks: [
    { kind: "h2", text: "Title" },
    { kind: "image", image: photo },
    { kind: "image", image: { ...photo, src: "/images/blog/mark.webp" } },
    { kind: "code", text: "![example](/images/blog/ignored.webp)" },
  ],
};

test("article ZIPs retain locale, paths, text and photos across a round trip", async () => {
  const data = await readFile("public/images/blog/glass.webp");
  for (const locale of ["fa", "en"]) {
    const markdown = draftMarkdown(draft, locale);
    const file = await packArticle(markdown, locale, [
      { image: photo, blob: new Blob([data]) },
    ]);
    const entries = unzipSync(new Uint8Array(await file.arrayBuffer()));
    assert.deepEqual(Object.keys(entries), [
      `content/blog/${locale}/clouds.md`,
      "public" + photo.src,
    ]);
    const { article, images } = await unpackArticle(file, locale);
    assert.deepEqual(
      Buffer.from(await images.get(photo.src).arrayBuffer()),
      data,
    );
    assert.deepEqual(
      [...articleImagePaths(article.markdown, article.coverImage)],
      [photo.src, "/images/blog/mark.webp"],
    );
    assert.equal(
      draftMarkdown(articleDraft(article, [photo]), locale),
      markdown,
    );
    await assert.rejects(unpackArticle(file, locale === "fa" ? "en" : "fa"));
  }
});

test("reject malformed ZIPs before import", async () => {
  const body = new TextEncoder().encode(draftMarkdown(draft, "fa"));
  const path = "content/blog/fa/clouds.md";
  const bad = [
    {},
    { "content/blog/fa/wrong-slug.md": body },
    { [path]: body, "content/blog/fa/second.md": body },
    { [path]: body, "../outside.webp": body },
    { [path]: body, "public/images/blog/photo-1.webp": body },
    { [path]: new Uint8Array(1024 * 1024 + 1) },
    {
      [path]: body,
      ...Object.fromEntries(
        Array.from({ length: 65 }, (_, i) => [
          `public/images/blog/item-${i}.webp`,
          body,
        ]),
      ),
    },
  ];
  for (const entries of bad)
    await assert.rejects(unpackArticle(new Blob([zipSync(entries)]), "fa"));
  await assert.rejects(unpackArticle(new Blob(["broken"]), "fa"));
});
