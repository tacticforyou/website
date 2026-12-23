// Run against a single built Next.js server on loopback with both hosts.
import assert from "node:assert/strict";
import { request } from "node:http";
import { describe, test } from "node:test";

const port = Number(process.argv[2]);
const fa = "tacticstudio.ir";
const en = "tacticforyou.com";
const article = {
  [fa]: "brief-before-design",
  [en]: "ai-support-human-handoff",
};

function read(host, path, { method = "GET", headers } = {}) {
  return new Promise((resolve, reject) => {
    const req = request(
      {
        hostname: "127.0.0.1",
        port,
        path,
        method,
        headers: { Host: host, ...headers },
      },
      (res) => {
        let body = "";
        res.setEncoding("utf8");
        res.on("data", (chunk) => {
          body += chunk;
        });
        res.on("error", reject);
        res.on("end", () =>
          resolve({ status: res.statusCode, headers: res.headers, body }),
        );
      },
    );
    req.on("error", reject);
    req.setTimeout(30000, () =>
      req.destroy(new Error(`Timeout for ${host}${path}`)),
    );
    req.end();
  });
}

describe("one Next build, two Tactic domains", { skip: !port }, () => {
  for (const host of [fa, en]) {
    const origin = "https://" + host;
    const other = host === fa ? en : fa;
    const locale = host === fa ? "fa" : "en";
    test(
      host + " uses public URLs and the selected language across the sitemap",
      async () => {
        const robots = await read(host, "/robots.txt");
        assert.equal(robots.status, 200);
        assert.ok(robots.body.includes(origin + "/sitemap.xml"));
        const sitemap = await read(host, "/sitemap.xml");
        assert.equal(sitemap.status, 200);
        const urls = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
          (match) => new URL(match[1]),
        );
        assert.equal(urls.length, 17);
        for (const url of urls) {
          assert.equal(url.origin, origin);
          const { status, body } = await read(host, url.pathname);
          assert.equal(status, 200, url.pathname);
          assert.ok(
            body.includes(
              `lang="${locale}" dir="${locale === "fa" ? "rtl" : "ltr"}"`,
            ),
            url.pathname,
          );
          assert.ok(
            body.includes(
              `rel="canonical" href="${url.pathname === "/" ? url.origin : url.href}"`,
            ),
            url.pathname,
          );
          assert.ok(body.includes(`https://${other}`), url.pathname);
          if (host === en) assert.doesNotMatch(body, /inshopa/i, url.pathname);
        }
      },
    );
    test(
      host +
        " keeps its feed, missing routes and site-specific articles separate",
      async () => {
        const feed = await read(host, "/blog/feed.xml");
        assert.equal(feed.status, 200);
        assert.ok(feed.body.includes(`<language>${locale}</language>`));
        assert.ok(feed.body.includes(origin + "/blog/" + article[host]));
        assert.ok(!feed.body.includes(other));
        for (const path of [
          "/blog/" + article[other],
          "/projects/sample-project",
          "/missing",
          "/" + (host === fa ? "en" : "fa") + "/projects",
        ]) {
          const response = await read(host, path);
          // Cache Components may already have streamed a 200 shell for a
          // dynamic detail. Search crawlers that need full HTML get a 404.
          const detail =
            path.startsWith("/blog/") || path.startsWith("/projects/");
          assert.ok(
            response.status === 404 || (detail && response.status === 200),
            path,
          );
          assert.ok(response.body.includes("noindex"), path);
          assert.ok(!response.body.includes('rel="canonical"'), path);
          const missingTitle =
            locale === "fa" ? "صفحه پیدا نشد" : "Page not found";
          if (detail) assert.ok(response.body.includes(missingTitle), path);
          const crawler = await read(host, path, {
            headers: { "user-agent": "Twitterbot/1.0" },
          });
          assert.equal(crawler.status, 404, path);
          assert.ok(crawler.body.includes(missingTitle), path);
          assert.ok(crawler.body.includes("noindex"), path);
        }
      },
    );
    test(
      host +
        " keeps redirects, mini apps and consultation origins scoped to the site",
      async () => {
        const redirect = await read("www." + host, "/projects?source=test");
        assert.equal(redirect.status, 308);
        assert.equal(
          redirect.headers.location,
          origin + "/projects?source=test",
        );
        for (const platform of ["telegram", "bale"]) {
          const entry = await read(
            host,
            "/?platform=" + platform + "&launch=verify",
          );
          assert.equal(entry.status, 200);
          assert.ok(entry.body.includes("data-mini-app-entry"));
          assert.ok(entry.body.includes(`lang="${locale}"`));
          assert.match(entry.headers["cache-control"], /no-store/);
        }
        const response = await read(host, "/api/consultation/sessions", {
          method: "POST",
          headers: { origin: "https://" + other },
        });
        assert.equal(response.status, 403);
        assert.equal(JSON.parse(response.body).error, "invalid_origin");
      },
    );
  }
  test("both domains serve matching optimized images and static assets", async () => {
    const path =
      "/_next/image?url=%2Fimages%2Fsocial%2Ftactic-studio.png&w=640&q=82";
    const options = { headers: { accept: "image/webp" } };
    const first = await read(fa, path, options);
    const second = await read(en, path, options);
    for (const response of [first, second]) {
      assert.equal(response.status, 200);
      assert.equal(response.headers["content-type"], "image/webp");
      assert.ok(response.headers.etag);
    }
    assert.equal(first.headers.etag, second.headers.etag);
    assert.equal(second.headers["x-nextjs-cache"], "HIT");
    for (const host of [fa, en]) {
      assert.equal((await read(host, "/icon.svg")).status, 200);
      assert.equal(
        (await read(host, "/consultation-bootstrap.js")).status,
        200,
      );
      assert.equal((await read(host, "/images/missing.png")).status, 404);
    }
  });
  test("interleaved projects and matching article slugs never cross sites", async () => {
    for (const path of [
      "/projects",
      "/services/content",
      "/services/web",
      "/blog/content-calendar",
    ]) {
      await Promise.all(
        [fa, en, en, fa].map(async (host) => {
          const { status, body } = await read(host, path);
          assert.equal(status, 200);
          assert.ok(
            body.includes(`rel="canonical" href="https://${host}${path}"`),
          );
          if (!path.startsWith("/blog/"))
            assert.equal(body.includes("Inshopa"), host === fa, path);
        }),
      );
    }
  });
  test("preview pages stay unindexed and do not publish discovery URLs", async () => {
    const host = "preview.vercel.app";
    const page = await read(host, "/");
    assert.equal(page.status, 200);
    assert.ok(page.body.includes("noindex"));
    assert.ok(!page.body.includes('rel="canonical"'));
    assert.doesNotMatch((await read(host, "/sitemap.xml")).body, /<loc>/);
    assert.doesNotMatch((await read(host, "/robots.txt")).body, /Sitemap:/i);
    assert.equal((await read(host, "/blog/feed.xml")).status, 404);
  });
});
