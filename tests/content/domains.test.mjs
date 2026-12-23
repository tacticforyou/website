import assert from "node:assert/strict";
import test from "node:test";
import { siteForHost, siteSettings, sites } from "../../lib/i18n/locales.ts";

test("the public hostname overrides either preview language", () => {
  for (const fallback of ["fa", "en"]) {
    assert.equal(siteForHost("tacticstudio.ir", fallback), "fa");
    assert.equal(siteForHost("TACTICFORYOU.COM:443", fallback), "en");
    assert.equal(
      siteForHost("localhost:3100", fallback),
      "preview-" + fallback,
    );
  }
  assert.equal(siteSettings("fa").siteUrl.origin, "https://tacticstudio.ir");
  assert.equal(siteSettings("en").siteUrl.origin, "https://tacticforyou.com");
  for (const site of sites)
    assert.equal(
      siteSettings(site).siteLocale,
      site.endsWith("fa") ? "fa" : "en",
    );
});

test("unknown hosts cannot supply canonical URLs", () => {
  for (const host of [
    null,
    "",
    "tacticstudio.ir.invalid",
    "tacticforyou.com@invalid",
    "preview.vercel.app",
    "www.tacticstudio.ir",
  ]) {
    assert.equal(siteSettings(siteForHost(host, "en")).siteUrl, undefined);
  }
  assert.throws(() => siteSettings("invalid"), /Unknown internal site/);
});
