# Tactic Studio TODO

## Shared website and content

- [x] Route both hostnames through one build. Verified all 17 sitemap pages per site, metadata, feeds and interleaved project requests against one local standalone process.
- [ ] Site owner — attach both domains and their www aliases to the same Vercel project. Confirm DNS and TLS for all four hosts.
- [ ] Website developer — once the domains are attached, verify both public sites against the same build and check optimized image reuse for a matching image, width, quality and Accept header in the same Vercel region.
- [ ] CMS developer and editors — connect both sites to Payload on Hetzner after the schema is approved. Enter non-blog content manually and verify the blog transfer separately. Check site selection, service tags, drafts, publishing and removal against both sites. Keep the Hub on Asiatech and verify domestic contact access independently of the CMS.

## Content portfolio

- [x] Connect all six Inshopa cards and five Social Puppy cards at `/services/content#work` in one frameless carousel. Center the active logo over its progress marks, keep both logos selectable and shift in the same direction across posts, with three cards on desktop and one on mobile.

## Web portfolio

- [x] The site owner tested the live laptop previews at `/services/web#work` with a physical mouse and confirmed that scrolling works as intended.
- [ ] Frontend QA — recheck Social Puppy and Milan at `/services/web#work` on a touch device with reliable access to both sites. Social Puppy timed out and Milan returned HTTP 200 without finishing the iframe load within 48 seconds. Verify that touching the poster stops autoplay, tapping opens the loaded preview, and swiping scrolls only the embedded site. Wait at least 9 seconds to confirm the selection stays put.

## Persian site availability

- [ ] Hosting operator with Darkube access — correlate the 2026-12-21 incident (roughly 01:04–01:08 UTC) with ingress logs, replica readiness, restarts, CPU and memory. Public requests to `tacticstudio.ir` returned 502 for portrait variants and then 503 for the homepage, CSS and SVG from one network. The homepage, CSS and 828px portrait recovered to 200. The cause remains unknown. Verify the homepage and static assets from independent networks, then check cold and warm portrait requests at widths 828, 1920, 2048 and 3840 in an isolated matching environment. Confirm valid image responses and no 5xx or replica failures before closing.

## Content and launch

- [x] Replace the temporary Puressis portfolio poster with separate animated layers and the approved user-supplied Care Symbol SVG.
- [x] Moved services, FAQs, testimonials and featured project copy to validated locale files under `content/landing/`. Both languages use the same server-only adapter.
- [x] Add the approved branded social image and descriptive alt text to the home page's Open Graph and Twitter metadata.
- [x] Verified the absolute 1200 × 630 image on both domains and rendered Open Graph and X previews locally using the public metadata.
- [x] Confirmed `sample-project` is a draft in both languages and is absent from both sitemaps. Social Puppy is the published case study.
- [x] Verified robots directives and canonical URLs for all 17 sitemap entries per domain. Local previews retain `noindex` and empty sitemaps.

## Article discovery

- [x] Verified RSS discovery and nine published items per language, with drafts excluded.
- [x] Verified BlogPosting structured data against article covers and URLs in both languages.

## Main Pages visual review

- [x] Reviewed the 26 PNGs in `D:\Documents\Designs\tactic\Reference` individually against the pages and consultation states. Use Main Pages in TACTIC final on FigCraft port 7979 for geometry and source artwork. Social Puppy supplies project content.
- [x] Compared the shared layout, home, four service pages, project and article templates, and mobile and desktop consultation cards. Rechecked desktop article sidebar positioning, the stripe texture during water effects, individual hover targets and reduced motion.
- [x] Refined the portraits, process illustrations, brand display, handwritten lettering and connecting arcs against enlarged references. Preserve the language switch, accessible navigation and actual article metadata. The design's sample view count is not measured data.

- [x] Rechecked article sidebars, cover cropping, independent service artwork, water effects and consultation states. Verified the mobile menu origin for the dialog and restored focus after dismissal.
- [x] Compiled both languages and verified the cover URL in Open Graph, X and BlogPosting for all nine published articles per language.
- [x] Both previews can read the v2 service catalog from the restored local Hub. Used simulated sessions for UI tests of delay, outage and retry.

- [x] Reused the carousel arrows and footer hover gauge in the consultation dialog. Verified both directions and touch controls. Matched the offer, service and process card layers to Main Pages and reviewed framed images across service, article and project pages.

- [x] Compared the independent visual audit with current pages and Main Pages geometry. Rechecked the logo tiles, phone artwork, offer illustrations, card backgrounds and all four mobile consultation steps.

## Navigation and integration checks

- [x] Verified the four static service routes in both languages without the Next.js navigation insight or loading placeholders. Article and case study navigation kept a visible heading throughout the sampled transitions. See [the review notes](DESIGN-REVIEW.md) for the development diagnostic on slug routes.
- [x] Verified both standalone builds include all 24 Markdown files. Ran the content, routing and mini app tests, including Telegram fullscreen safe area changes.
- [x] Submitted one consultation in each language against an isolated Hub and verified both stored records. Retested v1 draft recovery and v2 selection limits.
- [x] The Hub agent verified the disk-backed outbox test in three separate runs and all 72 tests with race detection. No migration was needed.
