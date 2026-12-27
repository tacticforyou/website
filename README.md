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

## One Vercel project for both domains

Build once from the website repository. In the same Vercel project, attach both apex domains and their www aliases. Confirm DNS and TLS status for each hostname. The permanent www redirects in `next.config.ts` preserve the path and query string. A redirect at the hosting layer must point at the matching apex domain.

| Host             | Language | Direction | Canonical origin         |
| ---------------- | -------- | --------- | ------------------------ |
| tacticstudio.ir  | Persian  | RTL       | https://tacticstudio.ir  |
| tacticforyou.com | English  | LTR       | https://tacticforyou.com |

`lib/i18n/locales.ts` defines the domains. `next.config.ts` rewrites public pages to an internal site segment without changing browser URLs. The root layout prerenders each site separately. Server components read the selected site with `next/root-params`. Data cache keys include the language. Robots, sitemap, consultation and mini-app entry handlers use the same host mapping. Images and static assets retain their shared paths. [Vercel Image Optimization](https://vercel.com/docs/image-optimization#local-images-cache-key) can reuse variants within one project when the width, quality, normalized Accept header and local content hash or remote source URL match.

### Environment settings

- Keep `CONTENT_SOURCE=markdown` until the Payload adapter is connected. The shared Payload service on Hetzner and the Hub on Asiatech are independent of domain selection.
- `SITE_URL` is unused by this build. No per-language URL variables are required. The former per-language templates describe the older builds. Preserve the old settings if still running those builds.
- `SITE_LOCALE` is an optional language preference for localhost and unrecognized preview hosts. Use `en` or `fa` (default). Both public domains take precedence. Preview pages use noindex, omit canonical metadata and return an empty sitemap. Local development retains per-port RSS feeds. Other previews do not advertise a feed.
- Keep the existing private Hub settings and any configured analytics and monitoring settings. Browser analytics IDs are shared across both domains in a single build. Do not copy private environment files into the repository.
- Rebuild after changing the domain mapping. Changes to Vercel environment settings apply to new deployments. Test the shared build with `node tests/domain-routing.test.mjs <port>` against one local standalone process serving both hosts. The suite sends alternating Host headers and checks every sitemap URL, site-specific portfolio content, feeds, redirects, preview isolation and mini-app routing.

The public language switch links to the other domain. During local development it links to the other preview port. Home and project-index pages preserve the route. A project detail links to the matching published translation or to the other site's project index if the translation is missing.

UI translations live in `lib/i18n/messages/fa.ts` and `lib/i18n/messages/en.ts`. The English dictionary is type-checked against the Persian fields. The root server layout provides the configured locale to interactive components; server-only environment variables are not exposed to the browser.

Persian project content stays at `content/projects/<slug>.md`; English translations go in `content/projects/en/<slug>.md`. Use the same slug and front-matter structure for both. Titles, descriptions, cover alt text, body, and publication status are independent per language. A missing translation does not fall back to the other language. Each domain lists only its published Markdown entries in its sitemap. Only published translations receive alternate-language metadata. The visual portfolio uses the same catalog as the detail pages.

The original Persian logo artwork and social image are intentionally shared across both versions until original English assets are supplied. The existing font includes Latin glyphs. Before production, replace the published sample content and review the English copy and translated testimonials.

```bash
npm run lint
npm run typecheck
npm run format:check
```

See [AGENTS.md](AGENTS.md) for project conventions and the planned Payload field mapping.

## Blog editor

Open `/editor/blog` on either production site. The editor is public, unlisted and marked `noindex`. It only receives published articles and their gallery for that language. Writing, photo conversion and archive transfers run in the browser. The editor does not publish or write to the server.

For local development use `npm run preview:local` for [Persian](http://localhost:3100/editor/blog) or `npm run dev:en` for [English](http://localhost:3101/editor/blog).

**Open article** searches local copies and published articles by title, category or filename. Editing a published article starts a separate local copy. Drafts and their images autosave to IndexedDB for this browser profile, origin and language. Deleting a local copy removes its photos too. Clearing browser data can remove all local work. Keep ZIP backups and use them to move articles across devices.

Edit the example or use **New article** to start blank. Click a title, category, date, summary, image or text block to edit it in place. The **+** buttons before, between and after blocks open the block picker at that position. Hover over a block or focus it to move or remove it. Enter at the end of a paragraph adds another paragraph. Lists take one item per line. Text accepts inline Markdown.

Choose a published image or add a JPEG, PNG or WebP up to 24 MiB from your device. Supply alt text. The editor converts local images to WebP, up to 2560 pixels on the longest edge.

- **Export ZIP** includes `content/blog/<locale>/<slug>.md` and the referenced new WebP files under `public/images/blog/`. Previously published images still load from the site. Review the files and publication status before copying them into the project.
- **Export Markdown** downloads just `<slug>.md` with image paths. New articles default to draft status and the current locale. Existing files retain their publication status, sites, services and last update date.
- **Choose file from device** imports a blog Markdown file or an exported ZIP as a new local copy in the matching language. An archive can hold one article up to 1 MiB and 64 new photos up to 12 MiB each, totaling up to 64 MiB uncompressed.

The editor keeps ordered blocks in `lib/content/article-draft.ts`. Editing and preview both use the public blog layout and `ArticleView`, including the live table of contents, related articles, services, FAQ, contact section and footer. The floating toolbar lets you set the filename, switch between editing and preview, and export the draft. A future authenticated blog preview can map Sanity and later Payload records into the same view. The editor has no CMS connection, credentials or publishing API.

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

Canonicals, article structured data and feed URLs use the selected public origin. Local feeds use their corresponding localhost port while previews remain `noindex` with no canonical URL and an empty sitemap. Unrecognized hosts outside development do not expose a feed. The existing branded share image is used for blog social metadata; articles currently have no cover-image requirement. The six initial articles are original editorial content prepared for review, dated on their authoring day. No external research, customer statistics, or case-study claims are presented as evidence.

## Standalone Docker builds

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

Both hostnames use the same image. The existing Docker build arguments are compatible with earlier build commands. Only the preview language uses `SITE_LOCALE`. The app listens on port 3000 by default. Keep the original Host header when forwarding requests. Vercel builds the Next.js project directly.

Standalone artifacts can also be launched outside Docker with `node .next/standalone/server.js` after copying `public/` and `.next/static/` into the standalone directory, as described in [Next.js output documentation](https://nextjs.org/docs/app/api-reference/config/next-config-js/output).

The container needs a writable `.next` directory for Next.js caches. The image owns its copied runtime files as `node`; a persistent disk is not needed for the current Markdown deployment. Caches are disposable and are local to each replica. See [DOCKER-RESOURCES.md](DOCKER-RESOURCES.md) for the resource inventory and verification evidence.

## Analytics, error monitoring, and the archived inquiry

Clarity and Sentry are optional per deployment. Configure `NEXT_PUBLIC_CLARITY_PROJECT_ID` and/or `NEXT_PUBLIC_SENTRY_DSN` before building to enable them; leave either empty to disable that integration. Source-map uploads optionally use `SENTRY_ORG`, `SENTRY_PROJECT`, and the private build-only `SENTRY_AUTH_TOKEN`. See [observability setup](docs/observability.md) for Vercel/Docker configuration and the [archived inquiry review](docs/archived-inquiry.md) for the old Resend/Upstash variables. The inquiry feature itself has not been restored.

## Content providers

The active data source is `CONTENT_SOURCE=markdown` in the shared project. The website is independent of either CMS runtime and does not need CMS credentials or a database. Selecting `sanity` or `payload` currently fails explicitly; neither adapter is connected.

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

Set private runtime `HUB_API_BASE_URL` and `HUB_API_KEY` in the shared project.
Use `https://hub.tacticstudio.ir` as the hosted API origin and the same private
key configured in Hub. Never use `NEXT_PUBLIC_` for these settings. They are
optional at startup: missing values make consultation return an explicit 503.
The public request host selects the trusted consultation origin and language. Locally the private env uses
the separate worker-free Hub preview on 127.0.0.1:8094. Preserve backups before
editing existing env files. Runtime-only Hub settings require restart/redeploy;
domain mapping changes also require a new website build.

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
