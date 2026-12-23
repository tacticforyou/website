import { cookies } from "next/headers";
import { getRequestSite } from "@/lib/site";
import { developmentPorts } from "@/lib/i18n/development.mjs";
import {
  routingCookie,
  routingLifetime,
  signRoutingCookie,
  sameAccount,
} from "@/lib/mini-app-routing";

const actions = new Set([
  "telegram-profile",
  "bale-profile",
  "sessions",
  "session",
  "catalog",
  "step",
  "submit",
  "cancel",
]);
const platforms = new Set(["website", "telegram", "bale"]);
const noStore = { "Cache-Control": "no-store" };
async function relay(
  request: Request,
  context: RouteContext<"/api/consultation/[action]">,
) {
  const { action } = await context.params;
  if (!actions.has(action))
    return Response.json(
      { error: "operation_not_found" },
      { status: 404, headers: noStore },
    );
  const url = new URL(request.url);
  const { siteLocale, siteUrl } = await getRequestSite();
  const origin =
    siteUrl?.origin ??
    (process.env.NODE_ENV === "development"
      ? `http://localhost:${developmentPorts[siteLocale]}`
      : undefined);
  if (!origin)
    return Response.json(
      { error: "invalid_origin" },
      { status: 403, headers: noStore },
    );
  const platform = url.searchParams.get("platform") ?? "website";
  if (!platforms.has(platform))
    return Response.json(
      { error: "unsupported_platform" },
      { status: 400, headers: noStore },
    );
  if (request.method !== "GET" && request.headers.get("origin") !== origin)
    return Response.json(
      { error: "invalid_origin" },
      { status: 403, headers: noStore },
    );
  const base = process.env.HUB_API_BASE_URL?.trim();
  const key = process.env.HUB_API_KEY?.trim();
  if (!base || !key)
    return Response.json(
      { error: "consultation_unavailable" },
      { status: 503, headers: noStore },
    );
  const store = await cookies();
  const cookieName = `tactic_consultation_${siteLocale}_${platform}`;
  const token =
    (request.headers.get("X-Consultation-Session")?.trim() ||
      store.get(cookieName)?.value) ??
    "";
  let body: string | undefined;
  if (request.method !== "GET") {
    if (Number(request.headers.get("content-length")) > 32768)
      return Response.json(
        { error: "payload_too_large" },
        { status: 413, headers: noStore },
      );
    const raw = await request.text();
    if (new TextEncoder().encode(raw).length > 32768)
      return Response.json(
        { error: "payload_too_large" },
        { status: 413, headers: noStore },
      );
    try {
      const input: unknown = JSON.parse(raw);
      if (!input || typeof input !== "object" || Array.isArray(input))
        throw new Error("invalid body");
      body = JSON.stringify(
        action === "sessions"
          ? { ...input, platform, locale: siteLocale, origin }
          : input,
      );
    } catch {
      return Response.json(
        { error: "invalid_json" },
        { status: 400, headers: noStore },
      );
    }
  }
  try {
    const endpoint = new URL(`/api/v1/consultation/${action}`, base);
    if (
      endpoint.protocol !== "https:" &&
      !["127.0.0.1", "localhost"].includes(endpoint.hostname)
    )
      throw new Error("invalid API origin");
    if (action === "catalog") {
      endpoint.searchParams.set("locale", siteLocale);
      const version = url.searchParams.get("version");
      if (version) endpoint.searchParams.set("version", version);
    }
    const response = await fetch(endpoint, {
      method: request.method,
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        "X-Consultation-Session": token,
      },
      body,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(12000),
    });
    const result = await response.json();
    if (
      (action === "telegram-profile" || action === "bale-profile") &&
      response.ok
    ) {
      const source = action === "telegram-profile" ? "telegram" : "bale";
      const secure = new URL(origin).protocol === "https:";
      store.set(
        routingCookie(source),
        signRoutingCookie(key, result.subject, Date.now()),
        {
          httpOnly: true,
          secure,
          sameSite: secure ? "none" : "lax",
          partitioned: secure,
          path: "/",
          maxAge: routingLifetime,
        },
      );
      return Response.json(
        {
          locale: result.locale,
          same_account: sameAccount(
            key,
            request.headers.get("X-Tactic-Account-Check") ?? "",
            result.subject,
          ),
        },
        { headers: noStore },
      );
    }
    if (response.ok && result.token)
      store.set(cookieName, result.token, {
        httpOnly: true,
        secure: new URL(origin).protocol === "https:",
        sameSite: "lax",
        path: "/api/consultation",
        maxAge: 30 * 86400,
      });
    return Response.json(result, { status: response.status, headers: noStore });
  } catch {
    return Response.json(
      { error: "consultation_unavailable" },
      { status: 503, headers: noStore },
    );
  }
}
export const GET = relay;
export const POST = relay;
