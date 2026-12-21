# Tactic website engineering review

21 December 2026 · Next.js 16.4.6 · React 19.3.0 · working tree based on `d0b76f0`

**Keep the page architecture.** Prioritize consultation state and recovery, the sustained mobile slowdown after the first tap, then unnecessary downloads. The desktop shifts and long mobile paint times seen during development did not recur in the optimized homepage samples. Keep the current hero geometry pending contrary evidence. The CSS parser failure has been resolved.

This review includes the existing local edits to arrows, service statistics and styles. Follow-up changes are recorded with their verification below. Source references are relative to the website root. The checkboxes form the engineering follow-up list.

## Optimized homepage results

The profiling chat built both locales in isolation from a hash-verified input copy. Both passed compilation and TypeScript checks and generated 26 pages each. All 16 fresh homepage visits returned HTTP 200 without observed CLS, overflow or page errors. The repeated-run median LCP values were as follows.

| Locale  | Desktop | Emulated mobile |
| ------- | ------: | --------------: |
| Persian |  436 ms |          776 ms |
| English |  704 ms |          784 ms |

The optimized samples transferred 2.85–3.14 MB overall. JavaScript accounted for 423,994 bytes across 14 resources, down from about 1.585 MB on the development servers. Eight fonts totaling 354,264 body bytes and the 230,444-byte sound still loaded. These two costs are confirmed in both environments.

## High priority · Mobile responsiveness after the first tap

The [final optimized profile](../.qa/main-pages/profile-01a296e3/optimized/REPORT.md) covers the snapshot with input manifest prefix `01ef44d67b135b7c`. Both test orders reproduced the slowdown on emulated English mobile. Normal motion yielded 60 animation callbacks per second before the tap, 13–14 with the menu open and 12–14 after closing. Reduced motion sustained 60 throughout. Menu clicks took 584–656 ms versus 56 ms. With normal motion, input delay accounted for 364–388 ms and the event handler itself took 1 ms. The menu interaction preceded any session request. These are main-thread callback and event timings. They do not establish GPU frame rate, React commit cost or a specific animation as the cause.

- [x] **Performance reviewer.** The [follow-up investigation](../.qa/main-pages/raf-01a2970c/REPORT.md) isolated the hero water effect. Menu taps also start WebGL setup on pointer release. In Chromium with software rendering, isolating full-scene drawing and then restoring it changed callback rates from 17 to 59.7 to 16.5 per second. A single tap on empty hero space caused about six seconds of slowdown before recovery. Accelerated Edge stayed near 60 but still spent 70–219 ms on the first release.
- [ ] **Frontend engineer.** Repeat both orders on a physical phone. With separate approval, test reducing synchronous scene preparation on the first tap while preserving early waves, normal motion and reduced motion. Check initial load, memory, input delay and post-tap responsiveness before changing rendering quality.
- [ ] **Integration tester.** Repeat the consultation timing and delayed-save checks on an already accepted local website origin. The isolated test ports received HTTP 403, then the local Hub rejected the matched runtime origin with HTTP 400 and `invalid_website_origin`. Only the local preview was exercised. Keep origin validation intact.

## Earlier development profile

Three fresh Chromium contexts per row. Desktop used 1440 × 900 at DPR 1 and mobile used 390 × 844 at DPR 3. The mobile device was emulated. The server was running in development mode with concurrent WSL activity. These are lab observations. The first English mobile run included a 33.4 s first-byte outlier. The table gives medians for LCP and a separate single click measurement after an 8.4 s settling period.

| Page            | Median LCP | CLS in three runs | Consultation click | Transfer |
| --------------- | ---------- | ----------------- | ------------------ | -------- |
| Persian desktop | 824 ms     | 0 / 1.616 / 0     | 456 ms             | 3.81 MB  |
| English desktop | 1,696 ms   | 0 / 0.853 / 0.853 | 368 ms             | 3.80 MB  |
| Persian mobile  | 3,532 ms   | 0 / 0 / 0         | 920 ms             | 3.94 MB  |
| English mobile  | 2,860 ms   | 0 / 0 / 0         | 520 ms             | 4.09 MB  |

The [local runtime report](../.qa/main-pages/profile-01a296e3/REPORT.md) contains the detailed timings. That QA directory is ignored by Git. Four of six additional desktop probes reproduced the shift. A reverse-order motion test was interrupted by a Next.js overlay. Final HTTP checks on both ports timed out after 18 seconds. The timing of the CSS edit does not establish that it caused the timeouts.

## Prioritized findings and verification

### Resolved · Invalid consultation selector

- [x] A separate chat restored the complete unchecked hover and focus selector in [project-request.css](../app/_landing/styles/project-request.css#L456). I independently verified the corrected selector and reran the strict Lightning CSS parse successfully.

After the original page checks, a concurrent edit inserted a duplicate desktop media block into the selector. Lightning CSS rejected line 457, column 5 with `Invalid dangling combinator in selector`. A strict parse of all 19 stylesheets found only this failure. The earlier formatting and TypeScript checks did not catch it.

- [ ] **Frontend engineer.** Include a CSS parse check in routine verification and compare resting, hover, keyboard focus and checked states on each side of the 761 px breakpoint.

### 1. Monitor · Desktop homepage shifts in development

- [x] **Performance reviewer.** The optimized recheck showed no shifts across 16 homepage visits. Leave the geometry unchanged. If shifts recur in an optimized trace, capture the hero, header, intro, grid and logo bounds before choosing a fix.

The parallel Chromium 156 profile recorded non-input shifts on three of six desktop loads (CLS 0.853–1.616) and none of six mobile loads. One EN trace shows the visible middle stripe image changing from 428 to 699 to 777 px high. The same issue occurred with reduced motion. These are local development observations. They do not establish how frequently visitors see it.

The three images already have intrinsic dimensions of 1900 × 1264 in [WaterBackground](../app/_landing/components/water-background.tsx#L625). [The stripes](../app/_landing/styles/studio.css#L25) are absolutely positioned, anchored to the bottom and clipped by their container. A 271 px change closely matches the desktop card height at this viewport. The hero renders [Faces before the intro, cards and logos](../app/_landing/sections/hero.tsx#L21). In sampled local HTML, the stripes appear near byte 65,000 and the logo row near 91,000. Partial parsing and late layout of the following content are worth isolating. The byte order alone does not establish a paint between those points. Attribution identifies what moved. The trigger remains unconfirmed. [Chrome guidance on CLS attribution](https://web.dev/articles/optimize-cls).

### 2. Fixed on the website · A delayed save could affect the next opening of the form

- [x] **Frontend engineer.** Reproduced delayed success and failure after closing and reopening. Verified with the [browser suite](../tests/browser/consultation-reopen.test.mjs) on isolated local English desktop and Persian mobile layouts using controlled API responses. The suite covers step saves in both locales, plus English cases for initial connection, Submit, Start over, and operation identity. No live submission was made.

Previously, reopening cleared a shared dismissal flag while the previous write still blocked loading. A late reply could advance the new opening or leave it without a draft. [useConsultation](../app/_landing/use-consultation.ts#L64) now invalidates the opening on dismissal, lets a pending write settle, and resumes only the latest opening. The same failed operation retains its ID only when the draft, revision, action and values match.

- [ ] **Frontend engineer.** Separately verify [Mini App Back](../app/_landing/project-request-dialog.tsx#L229) during a delayed save on Telegram and Bale. It remains bound while the visible Back arrow is disabled. Compare behavior before aligning the guards with approval.

### 3. Medium · Start over can leave a cancelled form editable

- [ ] **Frontend engineer.** Once cancellation succeeds, exit the editable state before opening the replacement session. On a connection failure, offer a retry that creates or restores the valid session without repeating cancellation. Verify a successful cancel followed by a failed session request, a retry, and a fresh selection.

[Start over](../app/_landing/project-request-dialog.tsx#L781) calls cancel, then reload. The hook stores the cancel response as the current view. Reload errors keep that view. With copy still present, the [generic connection error](../app/_landing/project-request-dialog.tsx#L809) offers no reload button. Reproduced in local Chromium with simulated API responses. After a successful cancellation, the session read returned a cancelled draft and creating its replacement returned HTTP 503. The old radio option was editable, choosing it enabled Next, and the error contained zero retry buttons. This verifies the UI response to that sequence. A live Hub cancellation was not performed.

### 4. Medium · Shared client JavaScript includes artwork previews on unrelated routes

- [ ] **Frontend engineer.** Separate the preview lookup from the lightweight artwork renderer used in client controls. Pass only needed previews from server-rendered artwork. Check the three active preview assets under slow loading, then remove unused generator entries after checking dynamic names. Verify the journal and projects no longer receive the full preview registry and the transparent portraits still swap cleanly.

[Art](../app/_landing/components/art.tsx#L12) imports a generated table and performs a runtime name lookup. Client imports include [PortfolioArrow](../app/_landing/portfolio-arrow.tsx#L5) and [ServiceArt](../app/_landing/components/service-art.tsx#L4). All nine data URLs, totaling **87,755 bytes**, were present in initial development scripts for the Persian homepage and the English journal and project indexes. Neither index used any in its initial HTML. Three were used on the sampled homepage, each twice in the raw response including serialized data.

An existing English optimized artifact from before the reviewed revision also referenced all nine on all five sampled templates. Removing those strings in memory for a gzip comparison reduced that specific chunk by **66,874 bytes**. This is a size estimate for an older artifact. Actual savings require a fresh before-and-after measurement. Six previews totaling 34,506 raw bytes appeared in none of its prerendered HTML files. Keep the approved source assets.

### 5. Medium · Fonts and sound are loaded before demonstrated need

- [ ] **Frontend engineer.** Limit preload hints to the faces needed at first paint for that locale. Preserve typography for the language switch, English words on Persian pages, and consultation numerals. Measure unused downloads, text shifts and heading paint in both directions. Prepare the long-scroll clip on relevant intent or proximity and verify first-use sound on pointer, keyboard and touch.

[RootLayout](../app/layout.tsx#L11) enables preload for every face in three families. Eight font hints were present in the sampled response headers. Profiling found all eight fonts on 12 loads, totaling **354,264 bytes** of font bodies per cold load. [LandingClickSounds](../app/_landing/landing-click-sounds.tsx#L70) creates the long-scroll clip on window load even without scrolling. A measured **230,444 bytes** transferred before interaction. This counts one download across two range responses. These totals describe payloads. Some fonts are required, and delaying audio can increase first-use latency.

### 6. Medium · Animation work starts outside the viewport

- [ ] **Frontend engineer.** Wait for the first intersection before initializing offscreen water renderers. Limit pointer tracking to nearby visible controls and coalesce measurements to once per frame. Compare traces for an idle page and continuous pointer movement, including multi-gallery pages. Preserve first touch, hover activation, reduced motion, cancellation and context restoration.

[WaterBackground](../app/_landing/components/water-background.tsx#L91) initializes visibility to true. The synchronous eligibility check at line 537 can start [WebGL setup](../app/_landing/components/water-webgl.ts#L72) before the observer reports the footer is offscreen. Hiding stops animation but retains resources. [usePointerFollow](../app/_landing/components/use-pointer-follow.ts#L49) installs a window pointer listener for each enabled arrow or stat pin. Each eligible mouse event reads the resting rectangle before the animation frame. The writes are frame-based and bypass React state. This is browser work. Its performance impact has not been isolated.

### 7. Medium · The form duplicates business rules and trusts loosely typed responses

- [ ] **Frontend engineer.** Extract a pure conversion from a validated saved journey to the shared selection fields. Keep separate rules for restoring a draft, applying a successful step and preserving unsaved contact input. Validate the response shape at the API boundary, including the selected branch, step, limits and supported service IDs. Verify old and current catalogs, missing branches, bad data, partial outages and retry without losing local edits.

[ProjectRequestDialog](../app/_landing/project-request-dialog.tsx#L80) repeats service selection and branch resolution at lines 122–133 and 257–269. It also owns form controls, validation, focus, routing and state transitions. [The fetch helper](../app/_landing/use-consultation.ts#L84) checks identity, origin and locale but trusts nested JSON. A valid identity with a missing branch can still reach a dereference. The project already uses Zod for content. Keep any schema used only by the relay on the server. Avoid moving the entire form into a generic engine.

### 8. Medium · The primary consultation link needs JavaScript even to show contact options

- [ ] **Frontend engineer.** Give the consultation anchor an accessible destination that offers the existing contact options when JavaScript is unavailable. Preserve the native modal, deep links, mobile focus return and signed Mini App entry. Verify initial clicks during slow hydration and with scripting disabled. Never silently switch a signed journey to anonymous submission.

[ConsultationLink](../app/_landing/components/actions.tsx#L48) points at a closed dialog. [The click listener](../app/_landing/project-request-dialog.tsx#L173) is attached in an effect, and line 333 renders the contents only while open. All 34 HTML responses included the empty shell. The hash check can recover an early click once hydration succeeds. Without it, visitors must find the footer independently. The hidden shell's missing label targets are not proof of an inaccessible open dialog.

### 9. Low · Shared layout effects can retain obsolete page elements

- [ ] **Frontend engineer.** Bind section alignment to the current page's content lifetime. Verify list → detail → Back on projects and journal with manual scrolling, a hash link, and reduced motion. Check that only connected visible sections influence alignment.

The [shared content layout](../app/_landing/content-layout.tsx) keeps [SectionEdgeAlignment](../app/_landing/section-edge-alignment.tsx#L19) mounted. Its mount-only effect captures the hero and a fixed list of sections and measures them later. The route child can change without recreating that effect. In a separate check, Back successfully restored the project filter. No incorrect scroll destination was conclusively reproduced.

### 10. Low · Redundant components and style rules obscure active behavior

- [ ] **Frontend engineer.** Check remaining references to [ExperienceCount](../app/_landing/components/experience-count.tsx) and [TeamPortraits](../app/_landing/components/team-portraits.tsx), then retire unused implementation and orphaned selectors together. Compare home and service screenshots in both languages and verify the artwork generator.

A TypeScript import traversal found neither component reachable from application entries. The old counter calls setState on animation frames but cannot explain current rendering costs. [Hero artwork](../app/_landing/styles/hero-artwork.css#L12) still defines the older orb and year designs. The 17 style imports in [landing.css](../app/_landing/landing.css) include editorial, consultation and service rules across the shared wrapper. Measure route coverage before splitting CSS. Preserve the current cascade, especially the portrait overrides.

### 11. Medium · The consultation can be slow to open

- [ ] **Frontend engineer.** Record the click handler, React commit, style calculation, layout and first paint while opening from a visible button and from the mobile menu. Compare a warm session with a slow one. Preserve the immediate local service selection, origin animation, heading focus and restored draft.

The parallel profile reported 368–920 ms in individual opening events even after an additional six seconds of settling time. These development timings do not establish field INP. [The click handler](../app/_landing/project-request-dialog.tsx#L189) measures the opener and shows the dialog before setting open. That state mounts the service artwork and starts [synchronous measurements](../app/_landing/project-request-motion.ts#L56). The network hook loads separately. Separate main-thread work from network time before deciding what to defer. A split that delays the first usable controls could make this worse.

One paired English mobile test measured a 568 ms menu click including 373 ms of input delay and only 3 ms of event handling. The reduced-motion run took 64 ms. This comparison warrants a rendering trace. Inspect compositing and painting around [the floating badge](../app/_landing/styles/hero-artwork.css#L158) and [the dialog backdrop](../app/_landing/styles/project-request.css#L28). Neither effect has been established as the cause. Retain the requested interaction design while isolating the cost.

### 12. Monitor · Mobile portrait paint lag in development

- [x] **Performance reviewer.** Optimized mobile medians were below 800 ms in both languages. Keep the transparent preview swap. If slow paint recurs on a phone, compare image response end, decode, hydration and the image visibility change before altering the implementation.

The portrait was the LCP candidate in all six mobile loads. In four samples it painted 1.6–3.1 seconds after its response completed. The selected 3840-wide request and desktop 1920-wide request each returned 392,258 body bytes. [Portrait sizing](../app/_landing/components/art.tsx#L101) describes a 1320 px mobile slot. [InitialArtworkImage](../app/_landing/components/initial-artwork-image.tsx#L52) keeps the full image at opacity zero until its React load callback updates state. This is a concrete dependency on client execution. Decode time, main-thread contention and hydration need separate measurement. An earlier network fetch alone may have little impact.

## Engineering principles

| Principle                              | Assessment and action                                                                                                                                                                                                                           |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| DRY                                    | Share the form's answer mapping and the existing service key tuple across validation schemas. Keep distinct publication rules for articles and projects.                                                                                        |
| KISS                                   | Keep Markdown reads and local state. The duplicated form transition paths and the interaction between multiple booleans are the main complexity to reduce.                                                                                      |
| YAGNI                                  | Remove verified dead code. There is no current demand for a new state library, general CMS layer or more caching infrastructure.                                                                                                                |
| Single responsibility                  | The dialog coordinates eight local state fields, networking through a hook, native modal events and four step layouts. Start by separating journey conversion and state transitions. Extract step markup where it can be tested independently.  |
| Composition over inheritance           | Strong. StudioPage, the shared service template, Gallery and CollectionGrid already compose server-rendered children with interactive controls. Preserve those boundaries.                                                                      |
| Separation of concerns                 | The content adapter and server-only modules are sound. Move the generated previews out of client controls. Keep the Mini App identity boundary separate from UI copy.                                                                           |
| Cohesion and coupling                  | The new pointer hook removes repeated movement code. Keep its ownership local. SectionEdgeAlignment depends on selectors and page lifetime. SectionHeading chooses styling from DOM IDs. Make visual variants explicit if those designs change. |
| Immutability and predictable data flow | Arrays and contact objects are replaced immutably. A single mutable dismissal flag cannot identify concurrent journeys. Use a request generation and a clear form transition model.                                                             |
| Progressive enhancement                | Ordinary content, project links and the contact footer render on the server. Consultation, mobile menu, filters and most FAQ answers depend on hydration. Prioritize a reliable consultation destination.                                       |
| Avoid premature optimization           | React Compiler is enabled. No component-level commit timings establish a need for more memoization. Keep pointer coordinates out of React state.                                                                                                |
| Avoid over-engineering                 | Retain intentional long-hover activation, keyboard controls, motion preferences and the server-backed draft contract. Optimize the measured behaviors before designing shared frameworks.                                                       |

## Coverage of all 20 criteria

| #   | Area                          | Decision                                                                                                                                                                                                                                                                                                                                                                             |
| --- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Streaming and Suspense        | Keep the current visible navigation. Both slug routes enumerate published pages with generateStaticParams and use cached content. There is no slow runtime content fetch demonstrated on the known pages. Preserve the previous heading during navigation as documented in [the design review](../DESIGN-REVIEW.md#L76). Only add a local fallback for an independently slow region. |
| 2   | Excessive rendering           | The main water and pointer loops operate outside React. The carousel consumes the same context it updates in an effect, so it subscribes to changes it only publishes. Measure commits for one slide change and one typed character before splitting that context.                                                                                                                   |
| 3   | Server and client boundaries  | Server templates and card composition are appropriate. The shared client dependency on the artwork registry is avoidable. The dialog body mounts on open but its implementation ships immediately. Preserve instant first-step feedback and deep links if deferring later steps.                                                                                                     |
| 4   | Memoization                   | Keep the compiler. The theme provider already memoizes its value. No blanket memo, useMemo or useCallback changes.                                                                                                                                                                                                                                                                   |
| 5   | Bundles                       | Findings 4–5. Both dictionaries are imported by [useCopy](../app/_landing/use-copy.ts) via a runtime lookup. Check retained strings alongside artwork. Development Sentry chunks do not prove an optimized cost.                                                                                                                                                                     |
| 6   | Core Web Vitals               | Finding 1. One observed early LCP candidate was decorative. Neither perceived completion nor field INP was established.                                                                                                                                                                                                                                                              |
| 7   | Data fetching                 | [Project detail](../app/projects/%5Bslug%5D/page.tsx#L52) awaits item, locale availability, then related items. The last two reads can overlap after the existence check. Low priority given local cached content. List and locale reads can reparse the same files on cold paths.                                                                                                   |
| 8   | Caching                       | Explicit max lifetimes and locale-aware tags for published data. Session traffic uses no-store. Preserve the separation. The landing file is parsed at module load, outside the per-request path.                                                                                                                                                                                    |
| 9   | Rendering strategy            | Static published pages and interactive islands suit the current content. Existing English prerender output includes all 17 content routes. It predates the working tree.                                                                                                                                                                                                             |
| 10  | Navigation                    | Filtering, case study navigation, Back and Show more worked. Following final expansion focus went to the document and Tab advanced to the next CTA. Filter state is local and not shareable by URL. Retain unless a sharing requirement emerges.                                                                                                                                     |
| 11  | Reusability                   | Reuse of StudioPage, PortfolioArrow, RoundAction, SectionHeading, filtered lists and the four-service template is sound. Consolidate only the repeated form rules.                                                                                                                                                                                                                   |
| 12  | Composition                   | Keep server-rendered card slots. The dialog is the strongest candidate for smaller components.                                                                                                                                                                                                                                                                                       |
| 13  | State                         | Treat provisional selections, restored answers and unsaved contact edits as separate concerns. Collection motion intentionally distinguishes the selected filter from the departing results.                                                                                                                                                                                         |
| 14  | Hooks and effects             | Observer and event cleanup is generally explicit. Prioritize stale asynchronous results, early WebGL setup and the lifetime of section references.                                                                                                                                                                                                                                   |
| 15  | Type safety                   | Strict TypeScript and content schemas are strengths. Validate Hub data before interpreting it. The unchecked service casts and duplicated enums weaken the boundary.                                                                                                                                                                                                                 |
| 16  | Maintainability               | Findings 7 and 10. Keep the current adapters and local hooks. Fold obsolete CSS into the same cleanup as unused components after confirming coverage.                                                                                                                                                                                                                                |
| 17  | Errors and recovery           | Draft and missing paths returned 404. The dialog offers retry for several errors. Missing branches and cancellation failures need explicit recovery. [Artwork load failure](../app/_landing/portfolio-carousel.tsx#L106) retains the current slide but reports only to the console. There is no app-specific error.tsx.                                                              |
| 18  | Assets and visual performance | Findings 1, 4–6. The approach hands use unoptimized images totaling 252,924 bytes. Measure responsive variants against visual fidelity at actual display sizes.                                                                                                                                                                                                                      |
| 19  | Accessibility and SEO         | Checked landmarks, titles, descriptions, language, direction, image alt attributes, internal fragments, duplicate IDs, preview noindex and feed counts. No claim about alt quality or complete assistive technology coverage. Check reduced motion and keyboard use after each interaction change.                                                                                   |
| 20  | Defensive checks and tests    | The consultation relay limits action names, checks mutation origins, keeps the Hub key server-side and disables caching. Review response validation and the intentional use of both session storage and cookies before changing session handling. No live account or external submission tests.                                                                                      |

## Verification record

- Passed npm run typecheck, npm run lint (138 files, no warnings or errors), npm run format:check, and all 21 Node tests across content, routing and Mini App bootstrap. The package's test:content script alone omits the root test files.
- Inspected both locale servers on localhost ports 3100 and 3101. All 17 published URLs per language initially returned 200, each with one main and one h1. Both draft project URLs and missing article URLs returned 404. Each feed returned nine entries. Both preview sitemaps were empty as configured. English requests briefly recovered before the final timeouts on both ports.
- Used a hidden built-in browser for the English project listing and keyboard check. The parallel profile exercised the mobile Persian menu and English switch. Opening the consultation, selecting a service, closing the dialog and changing carousel projects worked across both languages and both viewport sizes. The original tests did not cover interrupted saves.
- Follow-up checks on the shared servers passed all ten English cases and both Persian cases. The Persian server initially timed out before page load and recovered on retry. API responses were simulated in Chromium. Live Hub and native Mini App verification remain open. Type checking, lint and formatting for the changed files passed. Repository formatting still reported unrelated differences in `sections/hero.tsx` and `styles/studio.css`.
- The source review compared installed Next.js documentation and an older English optimized artifact. The separate profiling chat then built the newer verified copy for both locales. The earlier artwork size estimate remains specific to the older artifact. No application source changes or external submissions were made by the reviewer.

### Verification tasks

- [x] **Frontend engineer.** Added twelve local Chromium cases covering Escape and reopening, delayed replies, cancellation, retry and draft preservation. Run `node --test tests/browser/consultation-reopen.test.mjs` with both development locales running, `playwright-core` on the Node resolution path and matching Chromium installed. The existing 21 tests passed separately.
- [ ] **Performance reviewer.** Capture React commit timings for carousel navigation, form typing and filtering, and compare optimized route assets and layout shifts with the same viewport and cache conditions. Keep measurements separate from development tooling overhead.
- [ ] **Frontend engineer.** Exercise a failed portfolio image request and a route render failure in an isolated test. Confirm users keep navigation and have an accessible recovery path. Add local recovery where the default behavior loses the flow.
