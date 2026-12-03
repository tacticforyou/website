import assert from "node:assert/strict";
import test from "node:test";
import {
  accountCheck,
  readRoutingCookie,
  routingLifetime,
  sameAccount,
  signRoutingCookie,
} from "../lib/mini-app-routing.ts";

test("routing cookies expire, bind the verified platform and account, and reject tampering", () => {
  const key = "test-key",
    subject = "bale:7:10",
    now = Date.now();
  const cookie = signRoutingCookie(key, subject, now);
  assert.equal(readRoutingCookie(key, cookie, now), subject);
  assert.equal(
    readRoutingCookie(key, cookie.replace("bale", "telegram"), now),
    null,
  );
  assert.equal(
    readRoutingCookie(key, cookie.replace(":10.", ":11."), now),
    null,
  );
  assert.equal(readRoutingCookie("other", cookie, now), null);
  assert.equal(
    readRoutingCookie(key, cookie, now + routingLifetime * 1000),
    null,
  );
  const check = accountCheck(key, subject);
  assert.ok(sameAccount(key, check, subject));
  assert.ok(!sameAccount(key, check, "telegram:7:10"));
  assert.ok(!sameAccount(key, check, "bale:7:11"));
  assert.ok(!sameAccount(key, cookie, subject));
  assert.equal(readRoutingCookie(key, check, now), null);
});
