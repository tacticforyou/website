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

async function open(url, locale, initData = "signed-test-data", options = {}) {
  const location = new URL(url);
  location.hash = new URLSearchParams({
    tgWebAppData: options.fragment ?? initData,
    tgWebAppPlatform: "android",
    tgWebAppVersion: "9.0",
    tgWebAppThemeParams: "{}",
  }).toString();
  let destination;
  const bodies = [];
  const notices = [];
  location.replace = (href) => {
    destination = new URL(href);
  };
  vm.runInNewContext(script, {
    location,
    history: {
      replaceState: (_state, _title, href) => {
        location.href = href;
      },
    },
    URL,
    URLSearchParams,
    setTimeout,
    clearTimeout,
    window: {
      Telegram: options.offlineSDK
        ? undefined
        : {
            WebApp: {
              initData,
              platform: "android",
              version: "9.0",
              ready() {},
            },
          },
    },
    document: {
      documentElement: { lang: "en" },
      body: { appendChild: (node) => notices.push(node.textContent) },
      createElement: () => ({ setAttribute() {} }),
      head: {
        appendChild: (node) =>
          queueMicrotask(() => {
            location.hash = "";
            if (options.offlineSDK) node.onerror();
            else node.onload();
          }),
      },
    },
    fetch: async (path, req) => {
      assert.equal(
        path,
        "/api/consultation/telegram-profile?platform=telegram",
      );
      bodies.push(JSON.parse(req.body));
      return {
        ok: !options.rejectIdentity,
        status: options.rejectIdentity ? 401 : 200,
        json: async () => ({ locale }),
      };
    },
  });
  await setImmediate();
  return { destination, bodies, notices };
}

test("profile launch stays on the matching site and switches once for another language", async () => {
  assert.deepEqual(await open(entry, "fa"), {
    destination: undefined,
    bodies: [{ init_data: "signed-test-data" }],
    notices: [],
  });
  const { destination } = await open(entry, "en");
  assert.equal(destination.origin, "https://tacticforyou.com");
  assert.equal(destination.search, "?platform=telegram&launch=localized");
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
    const result = await open(url, "en", identity);
    assert.equal(result.destination, undefined);
    assert.deepEqual(result.bodies, []);
  }
});

test("Telegram homepage launches use the signed fragment even without profile parameters or SDK connectivity", async () => {
  for (const url of [
    entry,
    "https://tacticstudio.ir/",
    "https://tacticstudio.ir/?platform=telegram",
  ]) {
    const result = await open(url, "en", "launch-data", { offlineSDK: true });
    assert.deepEqual(result.bodies, [{ init_data: "launch-data" }]);
    assert.equal(result.destination.origin, "https://tacticforyou.com");
    const fragment = new URLSearchParams(result.destination.hash.slice(1));
    assert.equal(fragment.get("tgWebAppData"), "launch-data");
    assert.equal(fragment.get("tgWebAppPlatform"), "android");
    assert.deepEqual(result.notices, []);
  }
});

test("a restored session can use SDK identity, while rejected identity displays a recovery message", async () => {
  assert.equal(
    (await open(entry, "en", "restored-data", { fragment: "" })).destination
      .origin,
    "https://tacticforyou.com",
  );
  const rejected = await open(entry, "en", "bad-data", {
    rejectIdentity: true,
  });
  assert.equal(rejected.destination, undefined);
  assert.match(rejected.notices[0], /reopen it from the bot profile/);
});
