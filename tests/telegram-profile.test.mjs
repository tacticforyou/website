import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { setImmediate } from "node:timers/promises";
import test from "node:test";
import vm from "node:vm";

const script = await readFile(
  new URL("../public/consultation-bootstrap.js", import.meta.url),
  "utf8",
);
const entry = "https://tacticstudio.ir/?platform=telegram&launch=profile";

async function open(url, locale, initData = "signed-test-data") {
  const location = new URL(url);
  location.hash = new URLSearchParams({
    tgWebAppData: initData,
    tgWebAppThemeParams: "{}",
  }).toString();
  let destination;
  const bodies = [];
  location.replace = (href) => {
    destination = new URL(href);
  };
  vm.runInNewContext(script, {
    location,
    URL,
    URLSearchParams,
    setTimeout,
    clearTimeout,
    window: {
      Telegram: { WebApp: { initData, platform: "android", version: "9.0" } },
    },
    document: {
      createElement: () => ({}),
      head: {
        appendChild: (node) =>
          queueMicrotask(() => {
            location.hash = "";
            node.onload();
          }),
      },
    },
    fetch: async (path, req) => {
      assert.equal(
        path,
        "/api/consultation/telegram-profile?platform=telegram",
      );
      bodies.push(JSON.parse(req.body));
      return { ok: true, json: async () => ({ locale }) };
    },
  });
  await setImmediate();
  return { destination, bodies };
}

test("profile launch stays on the matching site and switches once for another language", async () => {
  assert.deepEqual(await open(entry, "fa"), {
    destination: undefined,
    bodies: [{ init_data: "signed-test-data" }],
  });
  const { destination } = await open(entry, "en");
  assert.equal(destination.origin, "https://tacticforyou.com");
  assert.equal(destination.search, "?platform=telegram");
  assert.equal(
    new URLSearchParams(destination.hash.slice(1)).get("tgWebAppData"),
    "signed-test-data",
  );
  assert.deepEqual((await open(destination.href, "en")).bodies, []);
});

test("regular launches and unsigned profile links do not look up a customer", async () => {
  for (const [url, identity] of [
    [entry, ""],
    [
      "https://tacticstudio.ir/?platform=telegram&section=services",
      "signed-test-data",
    ],
  ]) {
    assert.deepEqual(await open(url, "en", identity), {
      destination: undefined,
      bodies: [],
    });
  }
});
