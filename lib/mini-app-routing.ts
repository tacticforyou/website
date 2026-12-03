import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export type BotPlatform = "telegram" | "bale";
export function routingCookie(platform: BotPlatform) {
  return "tactic_route_" + platform;
}
export const routingLifetime = 30 * 24 * 60 * 60;

function signature(key: string, purpose: string, payload: string) {
  return createHmac("sha256", key)
    .update(`tactic.mini-app.${purpose}.v1\n${payload}`)
    .digest("base64url");
}

function matches(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function signRoutingCookie(key: string, subject: string, now: number) {
  if (!key || !/^(?:telegram|bale):[1-9]\d{0,18}:[1-9]\d{0,18}$/.test(subject))
    throw new Error("invalid routing identity");
  const payload = `${subject}.${Math.floor(now / 1000) + routingLifetime}`;
  return `${payload}.${signature(key, "cookie", payload)}`;
}

export function readRoutingCookie(key: string, value: string, now: number) {
  const parts =
    /^((?:telegram|bale):[1-9]\d{0,18}:[1-9]\d{0,18})\.(\d{10})\.([A-Za-z0-9_-]{43})$/.exec(
      value,
    );
  if (!key || !parts || Number(parts[2]) <= now / 1000) return null;
  return matches(parts[3], signature(key, "cookie", parts[1] + "." + parts[2]))
    ? parts[1]
    : null;
}

// A per-navigation comparison tag lets the destination detect an account
// switch without putting a user ID or reusable cookie in the redirect URL.
export function accountCheck(key: string, subject: string) {
  const nonce = randomBytes(12).toString("base64url");
  return nonce + "." + signature(key, "compare", nonce + "." + subject);
}

export function sameAccount(key: string, check: string, subject: string) {
  const parts = /^([A-Za-z0-9_-]{16})\.([A-Za-z0-9_-]{43})$/.exec(check);
  return (
    !!parts &&
    matches(parts[2], signature(key, "compare", parts[1] + "." + subject))
  );
}
