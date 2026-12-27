// Run with Playwright Core and local Chromium against either editor.
// node tests/browser/blog-editor.test.mjs [port]
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { test } from "node:test";
import { unzipSync } from "fflate";

const { chromium } = createRequire(import.meta.url)("playwright-core");
const url = "http://127.0.0.1:" + (process.argv[2] ?? "3100") + "/editor/blog";

test("published article to local drafts to another browser profile", async (t) => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  t.after(() => browser.close());
  async function fresh() {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 120000 });
    await page.locator("#draft-title").waitFor();
    assert.match(
      await page.locator("meta[name=robots]").last().getAttribute("content"),
      /noindex/,
    );
    return page;
  }
  let page = await fresh();
  const locale = await page.locator("html").getAttribute("lang");
  const button = (fa, en) =>
    page.getByRole("button", { name: locale === "fa" ? fa : en, exact: true });
  const dialog = () => page.locator("dialog.blog-editor");
  const open = () => button("باز کردن مقاله", "Open article").click();
  const rows = () => button("حذف نسخهٔ محلی", "Delete local copy");
  const slug = "branding-and-marketing";
  async function download(format) {
    await button("خروجی", "Export").click();
    const result = page.waitForEvent("download");
    await button("خروجی " + format, "Export " + format).click();
    return readFile(await (await result).path());
  }
  await open();
  await dialog().getByRole("button").filter({ hasText: slug }).click();
  const original = await readFile(
    "content/blog/" + locale + "/" + slug + ".md",
  );
  assert.deepEqual(await download("Markdown"), original);
  await page.locator("#draft-title").fill("Local test");
  await button("تغییر تصویر شاخص", "Change cover").click();
  await dialog()
    .locator("input[type=file]")
    .setInputFiles("public/images/social/tactic-studio.png");
  await dialog().locator('img[src^="blob:"]').first().waitFor();
  await dialog().locator("input:not([type=file])").fill("Local photo");
  await button("درج تصویر", "Insert image").click();
  const zip = await download("ZIP");
  const files = unzipSync(zip);
  assert.equal(Object.keys(files).length, 2);
  const md = Buffer.from(files["content/blog/" + locale + "/" + slug + ".md"]);
  assert.match(md.toString(), /title: "Local test"/);
  assert.match(md.toString(), /alt: "Local photo"/);
  assert.doesNotMatch(md.toString(), /blob:/);
  await page.reload({ waitUntil: "domcontentloaded" });
  assert.deepEqual(await download("Markdown"), md);
  await button("مقالهٔ جدید", "New article").click();
  await page.locator("#draft-title").fill("Second draft");
  await open();
  await rows().nth(1).waitFor();
  await dialog().getByRole("button").filter({ hasText: "Local test" }).click();
  assert.deepEqual(await download("Markdown"), md);
  await page.close();

  page = await fresh();
  await page.setViewportSize({ width: 360, height: 720 });
  const upload = (buffer) =>
    dialog().locator("input[type=file]").setInputFiles({
      name: "article.zip",
      mimeType: "application/zip",
      buffer,
    });
  await open();
  await upload(Buffer.from("invalid"));
  await dialog().getByRole("alert").waitFor();
  assert.equal(await rows().count(), 0);
  // Simulate storage failure between article and photo writes, then retry.
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      if (this.name === "photos") {
        IDBObjectStore.prototype.put = put;
        throw new DOMException("Storage full", "QuotaExceededError");
      }
      return put.apply(this, args);
    };
  });
  await upload(zip);
  await dialog()
    .getByRole("alert")
    .filter({ hasText: /فضای مرورگر|available space/ })
    .waitFor();
  await button("بستن", "Close").click();
  await page.reload({ waitUntil: "domcontentloaded" });
  await open();
  for (let i = 1; i <= 2; i++) {
    await upload(zip);
    await dialog().waitFor({ state: "hidden" });
    await page
      .locator('article img[alt="Local photo"][src^="blob:"]')
      .waitFor();
    assert.deepEqual(await download("Markdown"), md);
    await open();
    await rows()
      .nth(i - 1)
      .waitFor();
    assert.equal(await rows().count(), i);
  }
  page.once("dialog", (prompt) => prompt.accept());
  await rows().first().click();
  await rows().nth(1).waitFor({ state: "detached" });
  assert.equal(await rows().count(), 1);
});
