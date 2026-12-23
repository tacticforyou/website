import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
import { test } from "node:test";
import { parseLanding } from "../../lib/content/providers/markdown-landing.ts";
import { serviceKeys } from "../../lib/services.ts";

function source(locale) {
  return readFileSync("content/landing/" + locale + ".md", "utf8");
}
test("Both locales cover all service routes and reuse the featured artwork", () => {
  const fa = parseLanding(source("fa"));
  const en = parseLanding(source("en"));
  for (const copy of [fa, en]) {
    assert.deepEqual(Object.keys(copy.services), serviceKeys);
    for (const key of serviceKeys)
      assert.ok(existsSync("app/[site]/services/" + key + "/page.tsx"));
    for (const { image } of copy.testimonials)
      assert.ok(existsSync("public/images/landing/" + image));
  }
  const selected = [
    "prevaisor",
    "doshi",
    "radian",
    "uninect",
    "north",
    "milan",
    "puressis",
  ];
  for (const copy of [fa, en]) {
    assert.deepEqual(
      copy.featured.map(({ art }) => art),
      selected,
    );
  }
});
test("Invalid or duplicate artwork, missing copy and unrendered prose fail validation", () => {
  const content = source("en");
  for (const bad of [
    content.replace("art: doshi", "art: prevaisor"),
    content.replace("art: doshi", "art: unknown"),
    content.replace("web:", "other:"),
    content.replace(/title: .+/, 'title: ""'),
    content + "Unrendered text",
  ]) {
    assert.throws(() => parseLanding(bad));
  }
});
