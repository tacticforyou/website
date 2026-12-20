# Tactic Studio TODO

## Content and launch

- [x] Replace the temporary Puressis portfolio poster with separate animated layers and the approved user-supplied Care Symbol SVG.
- [ ] Move the landing page's editorial content (services, FAQs, testimonials, and featured projects) to validated Markdown under `content/`. Read it through a server-only adapter that can later use Payload without changing public project URLs.
- [x] Add the approved branded social image and descriptive alt text to the home page's Open Graph and Twitter metadata.
- [ ] Verify the social image's absolute public URL and rendered link previews on the deployed domain.
- [ ] Replace or remove the published `sample-project` entry before enabling production indexing. Verify that the public sitemap lists only real, published content.
- [ ] Verify production canonical URLs, robots directives, and sitemap on the deployed domain. Check that `SITE_URL` points to the canonical origin and that previews retain `noindex`.

## When content is ready

- [ ] Add an RSS feed when real articles are published. Link it from page metadata and keep drafts out of the feed.
- [ ] Add JSON-LD when a schema type accurately describes the visible, published content.

## Main Pages visual review

- [x] Reviewed the 26 PNGs in `D:\Documents\Designs\tactic\Reference` individually against the pages and consultation states. Use Main Pages in TACTIC final on FigCraft port 7979 for geometry and source artwork. Social Puppy supplies project content.
- [x] Compared the shared layout, home, four service pages, project and article templates, and mobile and desktop consultation cards. Rechecked desktop article sidebar positioning, the stripe texture during water effects, individual hover targets and reduced motion.
- [x] Refined the portraits, process illustrations, brand display, handwritten lettering and connecting arcs against enlarged references. Preserve the language switch, accessible navigation and actual article metadata. The design's sample view count is not measured data.

- [x] Rechecked article sidebars, cover cropping, independent service artwork, water effects and consultation states. Verified the mobile menu origin for the dialog and restored focus after dismissal.
- [x] Compiled both languages and verified the cover URL in Open Graph, X and BlogPosting for all nine published articles per language.
- [x] Both previews can read the v2 service catalog from the restored local Hub. Used simulated sessions for UI tests of delay, outage and retry.

- [x] Reused the carousel arrows and footer hover gauge in the consultation dialog. Verified both directions and touch controls. Matched the offer, service and process card layers to Main Pages and reviewed framed images across service, article and project pages.

### Deferred while work is limited to UI

- [ ] Codex can review the Next.js instant navigation insight on `/services/[service]` when routing checks resume. Reproduce in both languages and verify a single complete page transition without loading placeholders or a navigation insight.

- [ ] Codex can resume the logic checks when requested. Run the content tests, verify Markdown tracing in both locales, then verify the consultation flow with isolated test data.
- [ ] The Hub maintainer can reproduce the disk-backed outbox test's `SQLITE_BUSY` and full suite timeout in tactic-hub. Verify with a clean disk-backed suite and repeat the v1 draft and v2 three-service checks.
