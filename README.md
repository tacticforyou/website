# Tactic Studio

Start both language previews from the same source tree with npm.

```bash
npm ci
npm run dev
```

Copy `.env.example` to `.env.local` if a local environment file does not exist. `npm run dev` (or `npm run dev:both`) starts Persian at [localhost:3100](http://localhost:3100) and English at [localhost:3101](http://localhost:3101). The language switch moves between these local addresses while preserving the existing route/translation fallback behavior. Both processes watch the same source files; no extra checkout is needed. Press Ctrl+C once to stop both. If either process exits, the runner stops the other too; occupied ports are reported rather than silently selecting another port.

Use `npm run dev:fa` or `npm run dev:en` to start just one language. The launcher sets `SITE_LOCALE` and an empty `SITE_URL` per process without changing environment files. Other environment settings still load normally. Next.js uses `.next-fa/` and `.next-en/` for separate development output and retains `.next/` for production builds. The dev directories are excluded from Git and Docker build contexts.

Visit [Social Puppy in Persian](http://localhost:3100/projects/social-puppy) or [the English case study](http://localhost:3101/projects/social-puppy). The [draft example](content/projects/sample-project.md) documents the format and stays outside the public routes and sitemap.

Edit the services, questions, testimonials and featured projects in [Persian](content/landing/fa.md) and [English](content/landing/en.md). Use YAML front matter. Each featured project points to one shared illustration by its stable `art` key. The server adapter in `lib/content/landing.ts` validates the selected language. Run `npm run test:content` to check both files and restart local previews after editing Markdown.

## Portfolio publishing

Edit [the portfolio catalog](content/portfolio.ts) once per project. The slug joins localized case studies, artwork, website previews and content posts. Use `sites` (محل انتشار) for the allowed sites and `services` (برچسب‌ها) for the work delivered. Select `["fa"]`, `["en"]` or `both` for the sites. Service keys are `web`, `brand`, `content` and `ai`. A project can appear under multiple filters while keeping one tile. A linked case study takes priority over artwork and a website poster.

Only a published case study with a matching site and local Markdown file gets a detail URL. Register its slug in the catalog before publishing. The homepage retains its featured selection. Each service carousel needs media for its format, such as a website preview or a set of post cards. Adding a service tag alone does not create that media.

## Hosting direction

The target is one Vercel project for both domains, a shared Payload service on Hetzner, and the Hub on Asiatech. This checkout still selects a locale per build. One shared build needs host-aware routing, separate page cache keys and verification of canonical URLs, language links, sitemaps and feeds for both domains. Vercel can reuse [optimized image variants](https://vercel.com/docs/image-optimization#local-images-cache-key) within one project when the width, quality, normalized Accept header and local content hash or remote source URL match.

## Current per-language configuration

One codebase is built and deployed independently for each language:

- Hamravesh: `SITE_LOCALE=fa`, `SITE_URL=https://tacticstudio.ir`.
- Vercel: `SITE_LOCALE=en`, `SITE_URL=https://tacticforyou.com`.

Keep `CONTENT_SOURCE=markdown` on both deployments. The maintained production templates are `.env.production.fa.example` and `.env.production.en.example`. On Hamravesh, configure these values in the environment used for both the build and server, or copy its template to `.env.production`. On Vercel, configure the English values for the Production environment in project settings. Never copy the local `.env.local` to production: Next.js gives it precedence over `.env.production`.

Set both variables before `npm run build`. Keep the same values when starting that build. Changing language requires a fresh build and deployment; do not promote a Persian build to the English server or change the language of an existing build. During development, the launcher selects each process's language. Restart it after changing other environment values.

Keep `SITE_URL` empty on local and preview deployments. Without it, the app requests no indexing and publishes an empty sitemap. A configured URL must be an HTTP(S) origin without credentials, path, query, or fragment. Known production domains must match their language. `SITE_LOCALE` defaults to Persian for local development and must be explicit when `SITE_URL` is set; other language values fail with an error.

The canonical hosts are `tacticstudio.ir` for Persian and `tacticforyou.com` for English. Requests whose host is exactly `www.tacticstudio.ir` or `www.tacticforyou.com` receive a permanent HTTP 308 redirect to the corresponding HTTPS origin without `www`, preserving the path and query parameters. The rules live in `next.config.ts` and require a fresh build/deployment when changed. Configure DNS, attach each `www` hostname to its hosting project (Darkube for Persian, Vercel for English), and activate a trusted HTTPS certificate for it: TLS validation happens before the redirect can run. Canonical hosts, local hosts, and preview hosts do not match these rules.

In production, the language switch uses a normal link to the other production domain. In development, it links to the other language's localhost port. It does not depend on an API, shared cookies, browser language, or IP location. Home and project-index pages preserve the route. A project detail links to the matching published translation, or to the target language’s project index if that translation is absent. Both production domains must be deployed and accessible for these links and reciprocal search annotations to work live.

UI translations live in `lib/i18n/messages/fa.ts` and `lib/i18n/messages/en.ts`. The English dictionary is type-checked against the Persian fields. The root server layout provides the configured locale to interactive components; server-only environment variables are not exposed to the browser.

Persian project content stays at `content/projects/<slug>.md`; English translations go in `content/projects/en/<slug>.md`. Use the same slug and front-matter structure for both. Titles, descriptions, cover alt text, body, and publication status are independent per language. A missing translation does not fall back to the other language. Each deployment lists only its published Markdown entries in its sitemap; only published translations receive alternate-language metadata. Deploy both builds when changing translation availability, so their reciprocal annotations agree. The visual portfolio uses the same catalog as the detail pages.

The original Persian logo artwork and social image are intentionally shared across both versions until original English assets are supplied. The existing font includes Latin glyphs. Before production, replace the published sample content and review the English copy and translated testimonials.

```bash
npm run lint
npm run typecheck
npm run format:check
```

See [AGENTS.md](AGENTS.md) for project conventions and the planned Payload field mapping.

## Independent blog publications

The shared blog UI is at `/blog`; articles use `/blog/<slug>`. Persian articles live in `content/blog/fa/` and English articles in `content/blog/en/`. These are independently authored publications. Matching slugs do not imply a translation, neither language falls back to the other, and article language switches always lead to the other publication's `/blog` index. Blog metadata and sitemap entries do not declare language counterparts.

Each Markdown filename must match its lowercase, hyphen-separated slug. Use this front matter, with quoted ISO calendar dates:

```yaml
title: A descriptive article title
slug: a-descriptive-article-title
description: A short standalone summary.
category: Product design
sites: [en]
status: draft
publishedAt: "2026-11-27"
# Optional, on or after publishedAt:
# updatedAt: "2026-11-27"
```

Write a nonempty plain Markdown body below the front matter, starting body headings at level 2. Set `status: published` and include the site's code in `sites` to expose an article in its list, detail route, sitemap and `/blog/feed.xml`. Use `[fa]`, `[en]` or `[fa, en]`. Each site still requires its own local copy. The publication date does not schedule publication. The list sorts newest first, then by slug for equal dates. Reading time is an estimate derived from word count. No author identities or translation relationships are inferred from content files.

Read articles through `lib/content/articles.ts`. `ArticleRepository` in `lib/content/types.ts` is the page-facing boundary; the Markdown adapter validates and normalizes source records. The planned Payload adapter will enforce the same site and status rules for both languages. Markdown edits require redeployment in production; restart local previews if a cached read retains old content.

Production canonicals, article structured data, and feed URLs use `SITE_URL`. Local feeds use their corresponding localhost port while previews remain `noindex` with no canonical URL and an empty sitemap. A production preview without `SITE_URL` does not expose a feed. The existing branded share image is used for blog social metadata; articles currently have no cover-image requirement. The six initial articles are original editorial content prepared for review, dated on their authoring day. No external research, customer statistics, or case-study claims are presented as evidence.

## Docker and Hamravesh Darkube

Docker compilation limits the native Tokio and Rayon worker pools to two threads
each through their supported `TOKIO_WORKER_THREADS` and `RAYON_NUM_THREADS`
settings. This prevents each compiler subprocess from allocating a pool based
on the build host's CPU count and exhausting the hosting worker's thread limit.
Production builds also cap Next.js page-data and prerender workers at two via
`experimental.cpus`. This typed but undocumented experimental option is an
owner-approved exception for the hosting builder's observed thread limit. Recheck
it when upgrading Next.js; remove the override if the hosting limit is raised
and an unrestricted build passes. Development workers are unchanged.
These settings introduce no hosting environment inputs and do not limit the
deployed Node.js server. Compilation
can take longer than an unrestricted build. See the [Tokio runtime guide](https://docs.rs/tokio/latest/tokio/)
and [Rayon pool configuration](https://docs.rs/rayon/latest/rayon/struct.ThreadPoolBuilder.html).

The root `Dockerfile` builds Next.js standalone output with Node.js 22 and runs `node server.js` as the non-root `node` user. The final image contains the traced server dependencies, both languages' Markdown files, `public/`, and `.next/static/`. No CMS or database service is required. Local environment files, Git history, and build output are excluded by `.dockerignore`.

The default image is the Persian production deployment: `SITE_LOCALE=fa`, `SITE_URL=https://tacticstudio.ir`, and `CONTENT_SOURCE=markdown`. These public values are available during both the build and runtime. For the current Persian deployment, no build arguments or environment file uploads are needed. In Darkube, select the website repository and `main`, use the repository root as build context and `Dockerfile` as its path, and set the service port to `3000`. Leave the startup command unset so the image's command runs. Attach `tacticstudio.ir` through the app's domain settings. See [Hamravesh's deployment guide](https://docs.hamravesh.com/products/darkube/getting-started).

If app-level environment overrides already exist, keep them consistent with the image's build values. A runtime-only locale or canonical URL change cannot update the prerendered pages; rebuild the image instead. Do not supply CMS credentials through Docker build arguments. The image uses port `3000` by default; if `PORT` is overridden, the Darkube service port must match. The server binds to `0.0.0.0`.

Build and run the Persian image locally:

```bash
docker build -t tactic-website:fa .
docker run -d --name tactic-website-fa -p 127.0.0.1:3200:3000 tactic-website:fa
```

For an English Docker deployment, override both public build values together:

```bash
docker build --build-arg SITE_LOCALE=en --build-arg SITE_URL=https://tacticforyou.com -t tactic-website:en .
```

For a non-indexed preview image, pass `--build-arg SITE_URL=`. Vercel continues to build directly from the repository using its English production environment settings; it does not use this Dockerfile. Standalone artifacts can also be launched outside Docker with `node .next/standalone/server.js` after copying `public/` and `.next/static/` into the standalone directory, as described in [Next.js output documentation](https://nextjs.org/docs/app/api-reference/config/next-config-js/output).

The container needs a writable `.next` directory for Next.js caches. The image owns its copied runtime files as `node`; a persistent disk is not needed for the current Markdown deployment. Caches are disposable and are local to each replica. See [DOCKER-RESOURCES.md](DOCKER-RESOURCES.md) for the resource inventory and verification evidence.

## Analytics, error monitoring, and the archived inquiry

Clarity and Sentry are optional per deployment. Configure `NEXT_PUBLIC_CLARITY_PROJECT_ID` and/or `NEXT_PUBLIC_SENTRY_DSN` before building to enable them; leave either empty to disable that integration. Source-map uploads optionally use `SENTRY_ORG`, `SENTRY_PROJECT`, and the private build-only `SENTRY_AUTH_TOKEN`. See [observability setup](docs/observability.md) for Vercel/Docker configuration and the [archived inquiry review](docs/archived-inquiry.md) for the old Resend/Upstash variables. The inquiry feature itself has not been restored.

## Content providers

The active data source is `CONTENT_SOURCE=markdown` on both deployments. The website is independent of either CMS runtime and does not need CMS credentials or a database. Selecting `sanity` or `payload` currently fails explicitly; neither adapter is connected.

`lib/content/projects.ts` is the server-only page-facing facade. `lib/content/types.ts` defines the small shared `Project` model and `ProjectRepository` interface. The Markdown adapter in `lib/content/providers/markdown.ts` owns filesystem access, front-matter validation, and publication filtering. `lib/content/provider.ts` is the single binding point for the active adapter. Pages, metadata, and the sitemap do not import a CMS SDK.

Project bodies carry a format and value. `app/_components/project-body.tsx` renders Markdown today. When adding Payload, implement its rich-text renderer alongside the adapter to retain embeds, marks, relationships and asset metadata.

The website will call the separate Payload service over its documented API. The sibling `../payload-cms` repository is a foundation only. Keep the existing Sanity Studio and its data intact. Map site selection and service tags separately. Keep manual portfolio entries and blog imports distinct. Verify status, allowed sites and localized content before returning a record. Use published translation availability for `getPublishedProjectLocales` so alternate links only point to accessible pages.

The current shared caches use `cacheLife("max")` because Markdown ships with each build. Collection tags (`projects` and `projects:<locale>`) are present. Before enabling runtime CMS changes, choose CMS cache lifetimes, add bounded item/slug tags, and implement authenticated publish/unpublish invalidation on each affected deployment. Unpublishing must immediately invalidate the item, lists, and translation availability. CMS failures must not silently serve Markdown or another language.

Markdown detail entries live in `content/projects/`; landing copy lives in `content/landing/` and the portfolio catalog is checked-in TypeScript. This change prepares the content boundary; it does not move that existing copy into a CMS or add the archived website's routes.

Run `npm run test:content` for focused provider-contract tests, in addition to lint, typecheck, and format checks. The test command uses Node's TypeScript stripping, as supported by the current Node 22 development runtime.

## long-hover-to-action

Resting the mouse pointer on an enabled control triggers the same action as a click. The consultation’s previous and next controls use the same `PortfolioArrow` as the carousel, including its pointer tracking, arrow travel and press animation. Only a carousel repeats on a held hover. The close button and footer back-to-top link share `RoundAction` with its circular progress indicator. Leaving the control, pressing Escape or leaving the page cancels the gesture. Touch and keyboard users can activate the controls directly. Keep final submission and resetting a draft explicit.

## Shared consultation

The consultation dialog shows a local bilingual preview of the first service step while the Hub session opens. Keep `requestIntro` aligned with the v2 catalog. Only a connected session can advance. A saved draft takes precedence over provisional choices. The first step remains visible with a retry notice if the service is unreachable.
One or several services select the web, branding, AI or combined branch. Next saves
confirmed answers; final submit saves contact details and creates the Hub request.
Network failures keep the form open without claiming success. Reload restores the
confirmed draft; unsubmitted contact edits remain local.

Set private runtime `HUB_API_BASE_URL` and `HUB_API_KEY` on both deployments.
Use `https://hub.tacticstudio.ir` as the hosted API origin and the same private
key configured in Hub. Never use `NEXT_PUBLIC_` for these settings. They are
optional at startup: missing values make consultation return an explicit 503.
Set `SITE_URL` and `SITE_LOCALE` for the deployment. Locally the private env uses
the separate worker-free Hub preview on 127.0.0.1:8094. Preserve backups before
editing existing env files. Runtime-only Hub settings require restart/redeploy;
locale/canonical URL changes also require a new website build.

`?consultation=1` opens the form directly. Telegram/Bale add `platform=telegram`
or `platform=bale`; the official SDK supplies signed identity to Hub. A parameter
alone cannot authenticate a customer. Persian uses tacticstudio.ir; English uses
tacticforyou.com. There is no service preselection and no anonymous fallback for
an invalid Mini App launch. Mini App pages skip Clarity and browser Sentry.

The same-origin BFF lives at `/api/consultation/[action]`. It restricts actions,
checks mutation origins, forwards a scoped session, and keeps the Hub key on the
server. The server catalog owns IDs, wording, constraints and branching; the
frontend owns presentation and motion. For a future form version, retain every
published Hub catalog/profile to keep historical requests readable. See the
sibling Hub repository's `CONSULTATION.md` and `STORAGE.md` for the full contract.
