import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createMarkdownArticleRepository } from "../../lib/content/providers/markdown-articles.ts";
import {
  articleFeed,
  articleMetadata,
  articleSitemapEntries,
  articleStructuredData,
} from "../../lib/content/article-publication.ts";

async function fixture(context) {
  const root = await mkdtemp(join(tmpdir(), "tactic-articles-"));
  context.after(() => rm(root, { recursive: true, force: true }));
  return {
    repository: createMarkdownArticleRepository(root),
    async write(locale, filename, options = {}) {
      const directory = join(root, locale);
      await mkdir(directory, { recursive: true });
      const {
        title = `${locale} independent article`,
        slug = filename,
        status = "published",
        sites = [locale],
        date = "2026-11-27",
        extra = "",
        body = `## ${locale} topic\n\nOriginal ${locale} body.`,
      } = options;
      await writeFile(
        join(directory, filename + ".md"),
        `---
title: ${JSON.stringify(title)}
slug: ${slug}
description: An independent article description.
category: Design
sites: ${JSON.stringify(sites)}
status: ${status}
publishedAt: "${date}"
${extra}---

${body}
`,
      );
    },
  };
}

test("same slugs remain independent records in distinct locale collections", async (context) => {
  const { repository, write } = await fixture(context);
  await write("fa", "same-slug", { date: "2026-11-20" });
  await write("en", "same-slug", { date: "2026-11-27" });
  const fa = await repository.getArticleBySlug("same-slug", "fa");
  const en = await repository.getArticleBySlug("same-slug", "en");
  assert.equal(fa.locale, "fa");
  assert.equal(en.locale, "en");
  assert.notEqual(fa.title, en.title);
  assert.notEqual(fa.body.value, en.body.value);
  assert.notEqual(fa.publishedAt, en.publishedAt);
  assert.equal("status" in fa, false);
});

test("drafts are excluded from reads, lists, feeds and sitemaps; missing content never falls back", async (context) => {
  const { repository, write } = await fixture(context);
  await write("fa", "public");
  await write("fa", "private-draft", { status: "draft" });
  await write("en", "public", { status: "draft" });
  assert.equal(await repository.getArticleBySlug("private-draft", "fa"), null);
  assert.equal(await repository.getArticleBySlug("public", "en"), null);
  assert.equal(await repository.getArticleBySlug("missing", "fa"), null);
  assert.deepEqual(await repository.getPublishedArticles("en"), []);
  const articles = await repository.getPublishedArticles("fa");
  assert.deepEqual(
    articles.map((article) => article.slug),
    ["public"],
  );
  const origin = new URL("https://tacticstudio.ir");
  assert.doesNotMatch(
    articleFeed(articles, origin, "Journal", "Description", "fa"),
    /private-draft/,
  );
  assert.deepEqual(
    articleSitemapEntries(articles, origin).map((entry) => entry.url),
    ["https://tacticstudio.ir/blog/public"],
  );
});

test("absent collections are empty and unsafe slugs cannot escape their directory", async (context) => {
  const { repository } = await fixture(context);
  assert.deepEqual(await repository.getPublishedArticles("en"), []);
  for (const slug of ["../outside", "/absolute", "UPPERCASE", "a/b", ""]) {
    assert.equal(await repository.getArticleBySlug(slug, "fa"), null);
  }
});

test("articles sort by publication date with a stable slug tie-breaker", async (context) => {
  const { repository, write } = await fixture(context);
  await write("en", "older", { date: "2026-10-01" });
  await write("en", "z-last");
  await write("en", "a-first");
  assert.deepEqual(
    (await repository.getPublishedArticles("en")).map((a) => a.slug),
    ["a-first", "z-last", "older"],
  );
});

test("invalid editorial records fail visibly instead of being silently published", async (context) => {
  const { repository, write } = await fixture(context);
  await write("fa", "article", { slug: "different" });
  await assert.rejects(
    repository.getArticleBySlug("article", "fa"),
    /slug must match/,
  );
  await write("fa", "article", { date: "2026-02-30" });
  await assert.rejects(
    repository.getPublishedArticles("fa"),
    /Invalid article front matter/,
  );
  await write("fa", "article", { extra: 'updatedAt: "2026-11-01"\n' });
  await assert.rejects(
    repository.getPublishedArticles("fa"),
    /updatedAt must not precede/,
  );
  await write("fa", "article", { extra: "translationOf: another-article\n" });
  await assert.rejects(
    repository.getPublishedArticles("fa"),
    /Invalid article front matter/,
  );
  await write("fa", "article", { body: "" });
  await assert.rejects(repository.getPublishedArticles("fa"), /nonempty body/);
});

test("canonical, structured data, sitemap and feed never invent translation links", async (context) => {
  const { repository, write } = await fixture(context);
  await write("en", "same-slug", { title: 'A title with & <markup> "quotes"' });
  const article = await repository.getArticleBySlug("same-slug", "en");
  const origin = new URL("https://tacticforyou.com");
  const metadata = articleMetadata(
    article,
    origin,
    "https://tacticforyou.com/blog/feed.xml",
  );
  assert.equal(
    metadata.alternates.canonical,
    "https://tacticforyou.com/blog/same-slug",
  );
  assert.equal("languages" in metadata.alternates, false);
  assert.equal("alternateLocale" in metadata.openGraph, false);
  assert.equal(
    articleMetadata(article, undefined, undefined).alternates.canonical,
    undefined,
  );
  const structured = articleStructuredData(article, origin, "Tactic");
  assert.equal(structured.inLanguage, "en");
  assert.equal(structured.mainEntityOfPage, metadata.alternates.canonical);
  assert.equal("translationOfWork" in structured, false);
  const sitemap = articleSitemapEntries([article], origin);
  assert.equal("alternates" in sitemap[0], false);
  const feed = articleFeed([article], origin, "Journal", "Description", "en");
  assert.match(feed, /A title with &amp; &lt;markup&gt; &quot;quotes&quot;/);
  assert.match(
    feed,
    /<guid isPermaLink="true">https:\/\/tacticforyou.com\/blog\/same-slug<\/guid>/,
  );
  assert.doesNotMatch(feed, /tacticstudio\.ir|hreflang|translationOf/);
});

test("article site selection applies to direct links, lists and discovery", async (context) => {
  const { repository, write } = await fixture(context);
  await write("fa", "excluded", { sites: ["en"] });
  await write("fa", "included", { sites: ["fa", "en"] });
  assert.equal(await repository.getArticleBySlug("excluded", "fa"), null);
  const articles = await repository.getPublishedArticles("fa");
  assert.deepEqual(
    articles.map((a) => a.slug),
    ["included"],
  );
  assert.equal("sites" in articles[0], false);
  assert.deepEqual(await repository.getPublishedArticles("en"), []);
  const origin = new URL("https://tacticstudio.ir");
  assert.doesNotMatch(
    articleFeed(articles, origin, "Journal", "Summary", "fa"),
    /excluded/,
  );
  assert.deepEqual(
    articleSitemapEntries(articles, origin).map((a) => a.url),
    ["https://tacticstudio.ir/blog/included"],
  );
  for (const sites of [[], ["fr"], ["fa", "fa"]]) {
    await write("fa", "invalid", { sites });
    await assert.rejects(
      repository.getPublishedArticles("fa"),
      /Invalid article front matter/,
    );
  }
});
