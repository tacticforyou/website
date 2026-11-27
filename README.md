# Tactic Studio

Start the Next.js development server with npm.

```bash
npm ci
npm run dev
```

Copy `.env.example` to `.env.local` if a local environment file does not exist. Open [localhost:3100](http://localhost:3100) for the landing page or visit [the sample project](http://localhost:3100/projects/sample-project) to see the Markdown-backed route. [The sample file](content/projects/sample-project.md) shows the front matter and body format. Entries with `status: draft` stay out of public pages and the sitemap.

## Languages and deployments

One codebase is built and deployed independently for each language:

- Hamravesh: `SITE_LOCALE=fa`, `SITE_URL=https://tacticstudio.ir`.
- Vercel: `SITE_LOCALE=en`, `SITE_URL=https://tacticforyou.com`.

Keep `CONTENT_SOURCE=markdown` on both deployments. The maintained production templates are `.env.production.fa.example` and `.env.production.en.example`. On Hamravesh, configure these values in the environment used for both the build and server, or copy its template to `.env.production`. On Vercel, configure the English values for the Production environment in project settings. Never copy the local `.env.local` to production: Next.js gives it precedence over `.env.production`.

Set both variables before `npm run build`. Keep the same values when starting that build. Changing language requires a fresh build and deployment; do not promote a Persian build to the English server or change the language of an existing build. During development, restart `npm run dev` after changing environment files.

Keep `SITE_URL` empty on local and preview deployments. Without it, the app requests no indexing and publishes an empty sitemap. A configured URL must be an HTTP(S) origin without credentials, path, query, or fragment. Known production domains must match their language. `SITE_LOCALE` defaults to Persian for local development and must be explicit when `SITE_URL` is set; other language values fail with an error.

The language switch uses a normal link to the other production domain. It does not depend on an API, shared cookies, browser language, or IP location. Home and project-index pages preserve the route. A project detail links to the matching published translation, or to the target language’s project index if that translation is absent. Both production domains must be deployed and accessible for these links and reciprocal search annotations to work live.

UI translations live in `lib/i18n/messages/fa.ts` and `lib/i18n/messages/en.ts`. The English dictionary is type-checked against the Persian fields. The root server layout provides the configured locale to interactive components; server-only environment variables are not exposed to the browser.

Persian project content stays at `content/projects/<slug>.md`; English translations go in `content/projects/en/<slug>.md`. Use the same slug and front-matter structure for both. Titles, descriptions, cover alt text, body, and publication status are independent per language. A missing translation does not fall back to the other language. Each deployment lists only its published Markdown entries in its sitemap; only published translations receive alternate-language metadata. Deploy both builds when changing translation availability, so their reciprocal annotations agree. The visual portfolio grid remains backed by `app/_landing/portfolio-projects.ts`.

The original Persian logo artwork and social image are intentionally shared across both versions until original English assets are supplied. The existing font includes Latin glyphs. Before production, replace the published sample content and review the English copy and translated testimonials.

```bash
npm run lint
npm run typecheck
npm run format:check
```

See [AGENTS.md](AGENTS.md) for project conventions and the planned Payload field mapping.

## Content providers

The active data source is `CONTENT_SOURCE=markdown` on both deployments. The website is independent of either CMS runtime and does not need CMS credentials or a database. Selecting `sanity` or `payload` currently fails explicitly; those adapters are future work, not enabled integrations.

`lib/content/projects.ts` is the server-only page-facing facade. `lib/content/types.ts` defines the small shared `Project` model and `ProjectRepository` interface. The Markdown adapter in `lib/content/providers/markdown.ts` owns filesystem access, front-matter validation, and publication filtering. `lib/content/provider.ts` is the single binding point for the active adapter. Pages, metadata, and the sitemap do not import a CMS SDK.

Project bodies carry a format and value. `app/_components/project-body.tsx` renders Markdown today. When activating the CMSes, add native Portable Text and Payload rich-text body variants and their renderers together. Do not flatten rich text to Markdown or HTML as an implicit conversion: that can lose embeds, marks, relationships, and asset metadata.

The future English adapter will read the existing standalone Sanity Studio's published `contentPage` documents with `kind=project` and approval `status=published`. Its current paths are `/portfolio/<slug>`; normalize these to stable website `/projects/<slug>` URLs without changing or migrating the stored documents. Preserve the Studio's existing articles, services, main pages, and publication workflow; they are not replaced by the website's smaller current project model.

The future Persian adapter will call the separate Payload service over its documented API. Website and Payload will be separate services on Hamravesh. Sanity Studio stays in the sibling `../sanity-studio` repository. The sibling `../payload-cms` repository is a foundation only; it does not run a CMS or database yet.

`getPublishedProjectLocales` returns publication metadata separately from project bodies. A future adapter should obtain verified translation availability from its own publication metadata or a coordinated release manifest, rather than making Persian page rendering depend on a live Sanity request, or English rendering depend on a live Payload request. Only advertise translated URLs that are actually published on the target deployment.

The current shared caches use `cacheLife("max")` because Markdown ships with each build. Collection tags (`projects` and `projects:<locale>`) are present. Before enabling runtime CMS changes, choose CMS cache lifetimes, add bounded item/slug tags, and implement authenticated publish/unpublish invalidation on each affected deployment. Unpublishing must immediately invalidate the item, lists, and translation availability. CMS failures must not silently serve Markdown or another language.

Markdown detail entries live in `content/projects/`; landing copy and the visual portfolio grid remain checked-in TypeScript. This change prepares the content boundary; it does not move that existing copy into a CMS or add the archived website's routes.

Run `npm run test:content` for focused provider-contract tests, in addition to lint, typecheck, and format checks. The test command uses Node's TypeScript stripping, as supported by the current Node 22 development runtime.
