# Archived English inquiry configuration

Read-only review of `../.archive/tacticforyou-2026-11-27-173732/website`. These features are not imported into the current website. The archive remains unchanged.

## Contact delivery

- `CONTACT_TO_EMAIL`: receiving inbox for the inquiry email; previously `admin@tacticforyou.com`. Receiving/forwarding must work independently of sending.
- `CONTACT_DELIVERY_ENABLED`: delivery is enabled only for the exact string `true`. The archived server layout uses this gate for the send UI, and `app/lib/enquiry-delivery.ts` checks it again before sending.
- `RESEND_API_KEY`: missing from the supplied Vercel variable list but required by the archived delivery code to authenticate to Resend.
- `CONTACT_FROM_EMAIL`: also missing from that list; must be an allowed sender on a verified Resend sending domain.

`POST /api/enquiry` validates the request and prepares a plain-text brief by default. Sending requires `intent=send` and a UUID submission ID. The Resend call uses `enquiry/<submissionId>` as the idempotency key, sets reply-to to the visitor's email, and uses a ten-second timeout. Success is reported only when Resend returns a confirmed message ID. Failed delivery leaves the prepared brief available for retry. The flow does not persist leads to a database.

## Redis and rate limiting

The archived `app/lib/enquiry-rate-limit.ts` uses the writable REST pair `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`, falling back to `KV_REST_API_URL` + `KV_REST_API_TOKEN` when the corresponding Upstash-named entry is undefined. Empty primary entries are not treated as absent, because the code uses nullish coalescing.

An atomic Redis Lua operation counts a single global bucket (`tactic:enquiry:global`), with a limit of 30 requests per 60 seconds. It stores only an expiring counter, not inquiry data or visitor IPs. This limit is shared across all visitors, so a busy or abusive visitor can exhaust the quota for everyone. It is not a per-person limit. Both preparation and delivery requests consume the bucket. Missing/broken production rate-limit configuration fails closed, returning 503; exceeding the bucket returns 429.

- `REDIS_URL`: not read by the archived inquiry flow.
- `KV_URL`: not read by the archived inquiry flow.
- `KV_REST_API_READ_ONLY_TOKEN`: not read and cannot run the counter's write operation.
- `KV_REST_API_URL`: REST endpoint used when the Upstash-named URL is undefined.
- `KV_REST_API_TOKEN`: writable REST token used when the Upstash-named token is undefined.
- `CONTACT_LOCAL_RATE_LIMIT=true`: loopback-only development/test override; not a production replacement for the shared Redis bucket.

For a future English-only inquiry feature, preserve validation, origin checks, body limits, idempotency, truthful provider acceptance, and writable shared rate limiting. If the handler is hosted on another origin, its current same-origin comparison must become an explicit website-origin allowlist; the archived check would reject that cross-origin deployment. Decide whether the global bucket remains appropriate before restoring it. Merely restoring the two contact variables from the old list is insufficient: the Resend sender/key and writable REST rate-limit pair are also needed. No inquiry endpoint, email delivery, or Redis connection is enabled in the current website.

## Analytics and error monitoring in the archive

- `NEXT_PUBLIC_CLARITY_PROJECT_ID`: loaded the official Clarity snippet. The old implementation also checked the Vercel production/preview flags and provided a 180-day saved recording opt-out. With no saved opt-out it loaded Clarity; it was not an explicit-consent-before-load gate. Its privacy UI and cookie handling were separate from the ID itself.
- `NEXT_PUBLIC_SENTRY_DSN`: browser, Node.js, and edge error-reporting destination. The archive additionally restricted initialization to Vercel production and stripped user/request/free-text fields from events.
- `SENTRY_ORG`, `SENTRY_PROJECT`: source-map upload targets; the archive defaulted them to `hayyanhami` / `tactic`.
- `SENTRY_AUTH_TOKEN`: private build-time upload credential. The archive disabled uploads when it was absent or the build was outside its CI/production condition. It was not required for runtime error reporting.

The current integration is documented in [observability.md](observability.md); it uses the configured ID/DSN directly on either hosting platform and keeps source-map upload optional.
