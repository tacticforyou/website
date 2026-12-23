import { NextRequest, NextResponse } from "next/server";
import { localeSettings } from "@/lib/i18n/locales";
import { getRequestSite } from "@/lib/site";
import type { Locale } from "@/lib/i18n/locales";
import {
  accountCheck,
  readRoutingCookie,
  routingCookie,
} from "@/lib/mini-app-routing";

const headers = {
  "Cache-Control": "private, no-store",
  Vary: "Cookie",
  "X-Robots-Tag": "noindex, nofollow",
  "Referrer-Policy": "no-referrer",
};

function loadingPage(siteLocale: Locale) {
  const label =
    siteLocale === "fa" ? "در حال باز کردن تاکتیک" : "Opening Tactic";
  return new Response(
    `<!doctype html>
<html lang="${siteLocale}" dir="${localeSettings[siteLocale].direction}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Tactic</title><link rel="icon" href="/icon.svg">
<style>
  :root{color-scheme:light dark;--paper:#f8f8f3;--ink:#283027;--rail:#dee4d9;--sage:#799474}
  @media(prefers-color-scheme:dark){:root{--paper:#191c19;--ink:#e7ebe3;--rail:#31382f;--sage:#a0c39b}}
  *{box-sizing:border-box}body{margin:0;min-height:100vh;min-height:100dvh;background:var(--paper);color:var(--ink);font:1rem/1.65 system-ui,sans-serif;display:grid;place-items:center}
  main{display:grid;justify-items:center;gap:26px}img{display:block;width:40px;height:55px}
  .rail{width:48px;height:3px;background:var(--rail);border-radius:8px;overflow:hidden;direction:ltr}
  .rail::after{content:"";display:block;width:50%;height:100%;border-radius:inherit;background:var(--sage);animation:glide 1.4s ease-in-out infinite alternate}
  @keyframes glide{to{transform:translateX(100%)}}
  @media(prefers-reduced-motion:reduce){.rail::after{animation:none;width:100%}}
  .telegram-profile-notice{position:absolute;inset-inline:1.5rem;top:calc(50% + 50px);margin:0 auto;text-align:center;max-width:23rem;font-size:.9rem}
  body:has(.telegram-profile-notice) .rail{visibility:hidden}
</style><script defer src="/consultation-bootstrap.js"></script></head>
<body data-mini-app-entry><main role="status" aria-label="${label}"><img src="/icon.svg" width="40" height="55" alt="Tactic"><span class="rail" aria-hidden="true"></span></main></body></html>`,
    { headers: { ...headers, "Content-Type": "text/html; charset=utf-8" } },
  );
}

export async function GET(request: NextRequest) {
  const { siteLocale, siteUrl } = await getRequestSite();
  const params = request.nextUrl.searchParams;
  const platform = params.get("platform");
  if (platform !== "telegram" && platform !== "bale")
    return new Response(null, { status: 404, headers });
  const key = process.env.HUB_API_KEY?.trim() ?? "";
  const subject = readRoutingCookie(
    key,
    request.cookies.get(routingCookie(platform))?.value ?? "",
    Date.now(),
  );
  if (params.get("launch") === "verify" || !subject?.startsWith(platform + ":"))
    return loadingPage(siteLocale);
  try {
    const endpoint = new URL(
      "/api/v1/consultation/" + platform + "-routing",
      process.env.HUB_API_BASE_URL?.trim(),
    );
    if (
      endpoint.protocol !== "https:" &&
      !["localhost", "127.0.0.1"].includes(endpoint.hostname)
    )
      return loadingPage(siteLocale);
    const res = await fetch(endpoint, {
      method: "POST",
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(5000),
      headers: {
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ subject }),
    });
    if (!res.ok) return loadingPage(siteLocale);
    const { locale }: { locale?: unknown } = await res.json();
    if (locale !== "fa" && locale !== "en") return loadingPage(siteLocale);
    const origin =
      !siteUrl && process.env.NODE_ENV === "development"
        ? "http://localhost:" + (locale === "fa" ? 3100 : 3101)
        : localeSettings[locale].origin;
    const destination = new URL("/", origin);
    destination.search = new URLSearchParams({
      platform,
      launch: "returning",
      entry: siteLocale,
      check: accountCheck(key, subject),
    }).toString();
    // An HTTP redirect without a fragment inherits the original Mini App fragment.
    return NextResponse.redirect(destination, { status: 307, headers });
  } catch {
    return loadingPage(siteLocale);
  }
}
