import assert from "node:assert/strict";
import { readdir, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import {
  articleDraft,
  draftBody,
  draftMarkdown,
  draftLayout,
} from "../../lib/content/article-draft.ts";
import { parseArticleMarkdown } from "../../lib/content/article-markdown.mjs";
import {
  createMarkdownArticleRepository,
  readMarkdownArticles,
} from "../../lib/content/providers/markdown-articles.ts";

const image = {
  src: "/images/blog/glass.webp",
  alt: "شیشه [قرمز]",
  width: 1024,
  height: 576,
};
const draft = {
  title: 'نور: "سایه" و رنگ',
  description: "خط اول\n---\nstatus: published",
  slug: "light-and-colour",
  category: "Photography #1",
  publishedAt: "2026-12-27",
  blocks: [
    { id: "title", kind: "h2", text: "نور" },
    { id: "text", kind: "paragraph", text: "یک **لیوان**" },
    { id: "photo", kind: "image", image },
  ],
};

test("a downloaded draft round trips through the article provider and stays private", async (context) => {
  const root = await mkdtemp(join(tmpdir(), "blog-export-"));
  context.after(() => rm(root, { recursive: true, force: true }));
  const repository = createMarkdownArticleRepository(root);
  for (const locale of ["fa", "en"]) {
    const coverImage = locale === "fa" ? image : undefined;
    const source = draftMarkdown({ ...draft, coverImage }, locale);
    const path = join(root, locale, draft.slug + ".md");
    await mkdir(join(root, locale));
    await writeFile(path, source);
    assert.deepEqual(await repository.getPublishedArticles(locale), []);
    assert.equal(await repository.getArticleBySlug(draft.slug, locale), null);
    await writeFile(
      path,
      source.replace(/^status: draft$/m, "status: published"),
    );
    const article = await repository.getArticleBySlug(draft.slug, locale);
    assert.equal(article.title, draft.title);
    assert.equal(article.description, draft.description);
    assert.equal(article.category, draft.category);
    assert.equal(article.publishedAt, draft.publishedAt);
    assert.deepEqual(article.coverImage, coverImage);
    assert.equal(
      article.body.value,
      "## نور\n\nیک **لیوان**\n\n![شیشه \\[قرمز\\]](/images/blog/glass.webp)",
    );
  }
});

test("Markdown preserves block order, multiline quotes, lists and code fences", () => {
  const blocks = [
    { kind: "h3", text: "Detail" },
    { kind: "paragraph", text: "   " },
    { kind: "quote", text: "a\nb" },
    { kind: "bullets", text: "one\n\n two" },
    { kind: "numbered", text: "first\nsecond" },
    { kind: "divider" },
    { kind: "code", text: "  ```\ncode" },
  ];
  assert.equal(
    draftBody(blocks),
    "### Detail\n\n> a\n> b\n\n- one\n- two\n\n1. first\n2. second\n\n---\n\n````\n  ```\ncode\n````",
  );
});

test("inline headings keep their contents anchors when blocks move or are empty", () => {
  const [title, text, photo] = draft.blocks;
  const list = { kind: "numbered", text: "one\ntwo" };
  const empty = { kind: "paragraph", text: "" };
  const { parts, value } = draftLayout([list, empty, title, photo, text]);
  assert.equal(parts[2].lineOffset, 3);
  assert.equal(value.split("\n")[parts[2].lineOffset], "## نور");
  assert.equal(draftLayout([empty, title, list]).parts[1].lineOffset, 0);
});

test("the editor reopens both blog collections with their body and publication fields intact", async () => {
  const images = (await readdir("public/images/blog")).map((name) => ({
    ...image,
    src: "/images/blog/" + name,
  }));
  for (const locale of ["fa", "en"]) {
    const articles = await readMarkdownArticles("content/blog", locale);
    assert.ok(articles.length);
    for (const original of articles) {
      const editable = articleDraft(original, images);
      assert.ok(editable.sites.includes(locale));
      const exported = draftMarkdown(editable, locale);
      assert.deepEqual(parseArticleMarkdown(exported, original.slug), original);
    }
  }
});

test("reopening a file restores editable blocks, inline syntax and optional fields", () => {
  const blocks = [
    ...draft.blocks,
    { kind: "h3", text: "A smaller heading" },
    { kind: "bullets", text: "**First**\n[Second](/blog)" },
    { kind: "numbered", text: "First\nSecond" },
    { kind: "quote", text: "one\ntwo" },
    { kind: "divider" },
    { kind: "code", text: "example\n\n```\nend" },
    { kind: "paragraph", text: "```js\nconst a = 1;\n```" },
  ];
  const source = draftMarkdown(
    {
      ...draft,
      blocks,
      updatedAt: "2026-12-28",
      sites: ["fa", "en"],
      services: ["web", "ai"],
    },
    "fa",
  );
  const editable = articleDraft(parseArticleMarkdown(source, "copy.md"), [
    image,
  ]);
  assert.deepEqual(
    editable.blocks.map((b) => b.kind),
    blocks.map((b) => b.kind),
  );
  assert.equal(editable.blocks[2].image.alt, image.alt);
  editable.blocks[0].text = "تیتر جدید";
  assert.equal(
    draftMarkdown(editable, "en"),
    source.replace("## نور", "## تیتر جدید"),
  );
});

test("editor lists local drafts without making them public", async (context) => {
  const root = await mkdtemp(join(tmpdir(), "blog-library-"));
  context.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(join(root, "fa"));
  await writeFile(
    join(root, "fa", draft.slug + ".md"),
    draftMarkdown(draft, "fa"),
  );
  const records = await readMarkdownArticles(root, "fa");
  assert.equal(records.length, 1);
  assert.equal(records[0].status, "draft");
  assert.deepEqual(
    await createMarkdownArticleRepository(root).getPublishedArticles("fa"),
    [],
  );
  assert.deepEqual(await readMarkdownArticles(root, "en"), []);
});
