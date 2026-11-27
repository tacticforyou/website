# Optional Clarity and Sentry

Both integrations are opt-in per deployment. An absent or empty `NEXT_PUBLIC_CLARITY_PROJECT_ID` omits Clarity's script. An absent or empty `NEXT_PUBLIC_SENTRY_DSN` skips Sentry initialization and the Sentry build wrapper. Neither integration depends on Vercel-specific environment flags, so the Persian Docker deployment and English Vercel deployment use the same controls. Set or change public settings before a fresh build and deployment.

## Deployment variables

- `NEXT_PUBLIC_CLARITY_PROJECT_ID`: the Clarity project ID for this site's domain. Only alphanumeric IDs load the official after-interactive tracking snippet. No Clarity npm package is needed. The archived site's separate privacy-preferences UI was not copied into this website; the current integration follows this environment switch and Clarity's default masking settings.
- `NEXT_PUBLIC_SENTRY_DSN`: the Sentry project DSN. Enables browser, Node.js, edge, server-rendering/request-error, and root React-error reporting. The integration does not enable Replay, feedback UI, or performance sampling. Application logs and metrics are dropped before sending. Request bodies, user information, cookies, HTTP headers, and URL query parameters are excluded through the SDK's documented data-collection options.
- `SENTRY_ORG`: Sentry organization slug, used only for optional build-time source-map upload.
- `SENTRY_PROJECT`: Sentry project slug, used only for optional build-time source-map upload.
- `SENTRY_AUTH_TOKEN`: secret upload credential, used only during the build. Never prefix it with `NEXT_PUBLIC_`, commit it, or pass it as a Docker build argument.

A DSN alone is sufficient to report errors. Source maps upload only when the DSN and all three build settings are nonempty; otherwise uploads are disabled and builds do not need an upload credential. Source maps make minified stack traces readable. Build-plugin telemetry is disabled. The token is not needed by the running website.

The English deployment can reuse its existing Clarity ID and Sentry DSN. Existing slugs are organization `hayyanhami` and project `tactic`. The Persian deployment needs its selected Clarity ID and Sentry DSN. Separate provider projects keep the two sites' dashboards and errors distinct; sharing is also technically possible. No Persian-specific IDs or upload token were available for this task, so the new entries remain empty in the local environment and maintained templates.

## Vercel

Set the English public IDs for Production. Set `SENTRY_ORG`, `SENTRY_PROJECT`, and `SENTRY_AUTH_TOKEN` in the build environment if source-map upload is wanted. Keep the optional IDs empty on Preview/Development when telemetry is not wanted. A deployment environment label or a different domain does not enable or disable an integration: its configured ID/DSN does.

## Docker and Hamravesh

The Dockerfile declares `NEXT_PUBLIC_CLARITY_PROJECT_ID` and `NEXT_PUBLIC_SENTRY_DSN` as public build arguments and preserves them in the runtime image. Both default to empty. Configure them as build arguments before rebuilding the Persian image; setting only runtime environment variables cannot change the browser bundle or prerendered Clarity snippet. Keep runtime overrides consistent with the build.

The existing Darkube build path has not been verified to support secure build-secret mounts. This Dockerfile therefore does not accept `SENTRY_AUTH_TOKEN` as an argument or copy environment files. For Docker source-map upload, use a build/CI pipeline with documented secure secret handling or a separate upload step; runtime error reporting works without it. Setting an upload token only on the running Darkube app does not upload source maps. No cloud credentials or provider configuration were changed by this task.

## Verification

Production builds should work with all optional settings empty and with public IDs configured but upload settings empty. Browser checks should confirm that missing IDs cause no analytics/error-collector requests, and configured IDs initialize independently. Use a local/intercepted collector for tests rather than submitting artificial events to the production dashboards. Provider-dashboard receipt after a real deployment still requires a live check.

References: [Sentry manual setup](https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/), [Microsoft Clarity setup](https://learn.microsoft.com/en-us/clarity/setup-and-installation/clarity-setup), [Next.js scripts](https://nextjs.org/docs/app/guides/scripts).

## Recorded checks

The Persian production build with both IDs empty and the English production build with synthetic public IDs and no upload token passed. An isolated Chromium test verified no telemetry when disabled; the enabled test loaded an intercepted Clarity script once and delivered a browser exception plus a real server-rendering error to a local Sentry collector. Production dashboards were not used for artificial events. Lint, typecheck, formatting, all five content tests, and the configured Docker build passed.

The configured Docker image also passed a small 128 MiB RAM / 0.1 CPU check with Sentry enabled, including project rendering and on-demand image optimization, without an OOM kill. First successful response took about 62 seconds; the later memory snapshot was about 106 MiB. This does not establish sustained-load capacity or peak usage. Source-map upload to a real project remains unverified without an upload credential, and actual Clarity recordings/Sentry dashboard receipt still need verification after the owner configures the intended projects and deploys.
