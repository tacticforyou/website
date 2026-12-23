import assert from "node:assert/strict";
import { test } from "node:test";
import {
  portfolio,
  projectServices,
  projectsForSite,
} from "../../content/portfolio.ts";
import { createMarkdownProjectRepository } from "../../lib/content/providers/markdown.ts";
import { createMarkdownArticleRepository } from "../../lib/content/providers/markdown-articles.ts";
import { serviceKeys } from "../../lib/services.ts";

const projects = Object.keys(portfolio).map((slug) => ({ slug }));
const slugs = (locale, service) =>
  projectsForSite(projects, locale, service).map((p) => p.slug);

test("only Inshopa is Persian-only, with independent service filters", () => {
  assert.equal(slugs("fa").length, 11);
  assert.deepEqual(
    slugs("en"),
    slugs("fa").filter((slug) => slug !== "inshopa"),
  );
  assert.deepEqual(slugs("fa", "content"), ["social-puppy", "inshopa"]);
  assert.deepEqual(slugs("en", "content"), ["social-puppy"]);
  assert.deepEqual(projectServices("inshopa", "fa"), ["web", "content"]);
  for (const locale of ["fa", "en"]) {
    assert.deepEqual(slugs(locale, "brand"), [
      "prevaisor",
      "doshi",
      "radian",
      "uninect",
      "north",
      "milan",
      "puressis",
      "social-puppy",
      "feronex",
    ]);
    assert.deepEqual(slugs(locale, "web"), [
      "milan",
      "social-puppy",
      "feronex",
      ...(locale === "fa" ? ["inshopa"] : []),
      "joseph-law",
    ]);
    assert.deepEqual(slugs(locale, "ai"), []);
  }
  assert.throws(
    () => projectServices("unknown", "fa"),
    /Missing portfolio entry/,
  );
  for (const { sites, services } of Object.values(portfolio)) {
    assert.equal(new Set(sites).size, sites.length);
    assert.equal(new Set(services).size, services.length);
    assert.ok(services.every((key) => serviceKeys.includes(key)));
  }
});

test("published case studies use the shared tags and articles retain their own sites", async () => {
  const repository = createMarkdownProjectRepository(
    "content/projects",
    ["fa", "en"],
    projectServices,
  );
  const articles = createMarkdownArticleRepository("content/blog");
  for (const locale of ["fa", "en"]) {
    const entries = await repository.getPublishedProjects(locale);
    assert.deepEqual(
      entries.map((p) => p.slug),
      ["social-puppy"],
    );
    assert.deepEqual(entries[0].services, ["web", "brand", "content"]);
    assert.equal((await articles.getPublishedArticles(locale)).length, 9);
  }
});
