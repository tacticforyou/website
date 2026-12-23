import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createMarkdownProjectRepository } from "../../lib/content/providers/markdown.ts";
import { readContentSource } from "../../lib/content/config.ts";

async function fixture(context, services = () => ["brand"]) {
  const root = await mkdtemp(join(tmpdir(), "tactic-content-"));
  context.after(() => rm(root, { recursive: true, force: true }));
  return {
    repository: createMarkdownProjectRepository(root, ["fa", "en"], services),
    async write(locale, filename, options = {}) {
      const directory = locale === "fa" ? root : join(root, locale);
      await mkdir(directory, { recursive: true });
      const { slug = filename, status = "published", extra = "" } = options;
      await writeFile(
        join(directory, filename + ".md"),
        `---
title: ${locale} project
slug: ${slug}
description: Project description
status: ${status}
coverImage:
  src: /images/projects/sample-project.png
  alt: Project image
  width: 1200
  height: 630
${extra}---

## Project body

Content in **${locale}**.
`,
      );
    },
  };
}

test("keeps locale content separate and returns the provider-neutral model", async (context) => {
  const { repository, write } = await fixture(context);
  await write("fa", "example");
  await write("en", "example");
  assert.equal(
    (await repository.getProjectBySlug("example", "fa")).title,
    "fa project",
  );
  const english = await repository.getProjectBySlug("example", "en");
  assert.equal(english.title, "en project");
  assert.deepEqual(english.body, {
    format: "markdown",
    value: "## Project body\n\nContent in **en**.",
  });
  assert.equal("status" in english, false);
  assert.deepEqual(await repository.getPublishedProjectLocales("example"), [
    "fa",
    "en",
  ]);
});

test("drafts and missing translations stay out of public reads and alternates", async (context) => {
  const { repository, write } = await fixture(context);
  await write("fa", "example");
  await write("en", "example", { status: "draft" });
  assert.deepEqual(
    (await repository.getPublishedProjects("fa")).map(({ slug }) => slug),
    ["example"],
  );
  assert.deepEqual(await repository.getPublishedProjects("en"), []);
  assert.equal(await repository.getProjectBySlug("example", "en"), null);
  assert.deepEqual(await repository.getPublishedProjectLocales("example"), [
    "fa",
  ]);
  assert.equal(await repository.getProjectBySlug("missing", "fa"), null);
});

test("handles absent locale directories and rejects path traversal", async (context) => {
  const { repository } = await fixture(context);
  assert.deepEqual(await repository.getPublishedProjects("en"), []);
  for (const slug of ["../outside", "/absolute", "UPPERCASE", "a/b", ""]) {
    assert.equal(await repository.getProjectBySlug(slug, "fa"), null);
    assert.deepEqual(await repository.getPublishedProjectLocales(slug), []);
  }
});

test("rejects inconsistent files and unexpected fields rather than hiding errors", async (context) => {
  const { repository, write } = await fixture(context);
  await write("fa", "example", { slug: "different" });
  await assert.rejects(
    repository.getProjectBySlug("example", "fa"),
    /slug must match/,
  );
  await write("fa", "example", { extra: "unexpected: true\n" });
  await assert.rejects(
    repository.getPublishedProjects("fa"),
    /Invalid front matter/,
  );
});

test("does not silently fall back when an unimplemented CMS is selected", () => {
  assert.equal(readContentSource(undefined), "markdown");
  assert.equal(readContentSource("markdown"), "markdown");
  for (const source of ["sanity", "payload", "other"]) {
    assert.throws(() => readContentSource(source), /not connected/);
  }
});

test("site selection limits public URLs, listings and translated alternates", async (context) => {
  const { repository, write } = await fixture(context, (_, locale) =>
    locale === "en" ? ["web", "content"] : null,
  );
  for (const locale of ["fa", "en"]) await write(locale, "example");
  assert.equal(await repository.getProjectBySlug("example", "fa"), null);
  assert.deepEqual(await repository.getPublishedProjects("fa"), []);
  assert.deepEqual(await repository.getPublishedProjectLocales("example"), [
    "en",
  ]);
  assert.deepEqual(
    (await repository.getProjectBySlug("example", "en")).services,
    ["web", "content"],
  );
});
