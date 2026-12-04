# Website Docker resources

Verified: 2026-11-27T18:04:38+03:30 (Asia/Tehran).

## Configuration and ownership

- Repository: `/home/garfield/projects/tactic/website`; project label `com.tactic.project=website`.
- Production configuration: root `Dockerfile` and `.dockerignore`; no Compose files, projects, profiles, CI containers, external services, databases, or disk dependencies are declared for this website.
- Intended environment: Hamravesh Darkube, container port 3000, Persian locale. Cloud app, namespace, registry image, and platform-managed resources have not been inspected or created in this task. The sibling FigCraft service is a separate project.
- Verification environment: Ubuntu WSL on `DESKTOP-FOUCDLM`, Docker Engine 29.1.3, context `default`, Linux amd64.
- Shared builder: `default`, Docker driver, BuildKit v0.26.2. Build cache is shared with other projects; no per-project ownership or cleanup is inferred.
- Shared base: `node:22-bookworm-slim`, locally observed image ID/digest `sha256:4b150b48b4116e2a22f2c39cc27025fbf4f153e2078fd3b14d159fdb5c7279da`. Other consumers exist; retain it.
- Initial inventory: no existing containers matching this website's project identity were found. No website-specific volumes, bind mounts, networks, or custom builders are declared. Existing unrelated resources remain outside this task's scope.

## Validation resources and results

- Verification completed: 2026-11-27T18:11:59+03:30 (Asia/Tehran). `docker build --progress=plain -t tactic-website:docker-check-fa-20261127 .` succeeded using default Persian production settings.
- Image tag: `tactic-website:docker-check-fa-20261127`; image ID `sha256:136480e6a608d999f48dee296c13f0a4efe9e57e1e22e03e38d01ef8450ef3e4`; local image size 127,491,654 bytes. No registry push was performed; no remote repo digest is assigned. Retain the image and shared builder cache; no cleanup was requested.
- Smoke-test container: `tactic-website-docker-check-fa-20261127`; ID `b72a7735cac4f39d64f77c76f37e9a207eb75b78da2c0a7bb5a6a22110a97b37`; label `com.tactic.project=website`; stopped and retained, exit code 143 after `docker stop` sent SIGTERM. No Compose ownership or aliases. Historical server PID during final verification: 103203 on WSL.
- Test networking: host loopback `127.0.0.1:3202` published to container `0.0.0.0:3000` while running. Shared default bridge ID `c3c5914785ee09a6c12d450acbafb45a296a9816c290e7ea1fa9a730a48365ea`; no custom network was created. The stopped container retains its network configuration; there is no running website container after the check.
- Mounts and volumes: none, including anonymous volumes. The writable layer contains only disposable Next.js runtime/cache state; Markdown and public assets are immutable image files. No persistent application data was introduced.
- Runtime evidence: UID 1000 (`node`), expected Persian configuration, successful home/project index/project detail responses with correct language, RTL direction, canonical and alternate links; sitemap, CSS, public PNG, Next.js image optimization, and missing-project exclusion passed. Both locale Markdown files exist in the image; environment files, Git metadata, and the development TypeScript dependency are absent. `.next` is writable by the runtime user.
- Required host checks: `npm run lint`, `npm run typecheck`, and `npm run format:check` passed. This task verified the Persian Docker image; it did not deploy Darkube or change Vercel settings.
- Temporary verification evidence: `/tmp/tactic-website-docker-build-fa.log` and `/tmp/tactic-website-docker-smoke-fa.json`. No credentials or private environment configuration were recorded in this inventory.

## Low-resource runtime verification

Verified 2026-11-27T18:46:38+03:30 (Asia/Tehran) with the same retained image and test container. `docker update --memory 128m --memory-swap 128m --cpus 0.1` configured a 128 MiB memory limit, a matching total memory/swap limit, and 0.1 CPU; Docker inspection confirmed 134217728 bytes and 100000000 NanoCPUs. The website started and served home, project index/detail, sequential uncached image optimizations, and three concurrent requests successfully. No OOM kill occurred. New image variants took approximately 0.8-3.4 seconds; start-to-first-response including Docker startup took 18.72 seconds. This is a small local functional test, not a sustained load benchmark or a guaranteed cloud minimum. Cgroup peak-memory files were unavailable at the checked v2 paths, so no peak-memory figure is claimed. The local test container is stopped and retained with these limits (exit 143 after the explicit stop). Image, networks, volumes, and shared builder/cache ownership are unchanged; no cloud settings or cleanup were performed. Evidence: `/tmp/tactic-website-low-resource-128.json`.

## Optional observability build verification

Completed 2026-11-27T20:02:24+03:30 (Asia/Tehran). Engine/context/builder and the shared base image remain as recorded above. The Dockerfile adds only public Clarity/Sentry build arguments; no private source-map upload token is accepted in the image build. The task image uses deliberately synthetic public IDs and is a verification artifact, not a production release.

- Image `tactic-website:observability-check-20261127`, ID `sha256:1d6624940c75080fb447835e2663091afc7abf92c67acb194fc9c48e51be2a3a`, size 128,707,493 bytes. The production Docker build succeeded with both public integrations configured and all upload credentials absent. No image registry push was performed; no remote repo digest is assigned. Retain this image and shared build cache; no cleanup was requested.
- Container `tactic-website-observability-128-20261127`, ID `4cceffaad4c84d95b70411f577bbd7d542c98dd8afc60bb21757cfe45513ff12`, label `com.tactic.project=website`, 128 MiB RAM / 0.1 CPU, default bridge, loopback host `127.0.0.1:3213` to internal `0.0.0.0:3000` while running. It has no mounts or volumes and runs as UID1000. Historical host PID during verification: 190248.
- Home, project index/detail, and on-demand image optimization returned 200. No OOM kill occurred. Start-to-first-successful-response under the cap took 61.89 seconds; a post-request Docker memory snapshot was 106.2 MiB/128 MiB. This is not peak memory, a sustained load benchmark, or a guaranteed cloud minimum. The previous small baseline test did not include Sentry; startup is now materially slower under the same resource cap.
- Container stopped and retained after verification; exit 143 after SIGTERM. All previous website test resources, unrelated workloads, shared images, networks, volumes, and builders were retained. No cloud Docker resources were modified.
- Host production builds passed with both integrations disabled (Persian) and enabled (English). Isolated headless-browser tests verified no telemetry when disabled; when enabled, the Clarity snippet loaded once and browser/server-rendering error envelopes reached a local Sentry collector. No artificial events were sent to production dashboards. Private source-map upload was not exercised because no upload token was available.
- Verification evidence: `/tmp/tactic-observability-disabled-build.log`, `/tmp/tactic-observability-enabled-build.log`, `/tmp/tactic-observability-docker-build.log`, `/tmp/tactic-observability-memory-128.json`; temporary browser helper `/tmp/tactic-observability-browser-check.cjs`. Temporary host servers, browser, collector, and generated invalid-content fixture were stopped/removed after checks.

## Shared consultation hosting observations, 2026-12-03

Hamravesh UI verified Persian app 4c0e989d-fa30-4e77-947b-dc909be24b63 in org
tactic, cluster hamravesh-c11 / namespace tactic-production, image registry
hamdocker.ir/tactic/website (current commit 8f8c0d1), port 3000, readiness /,
internal website.tactic-production.svc. Public hosts tacticstudio.ir and
www.tacticstudio.ir use HTTPS redirects. English is a separate Vercel project
hayyauns-projects/tactic. Both need private runtime HUB_API_BASE_URL/HUB_API_KEY
for the shared consultation BFF. No database or website volume is introduced.
No local Engine resources were created, rebuilt, removed or reinspected in this
preparation; earlier image/container identities remain historical. Hub is the
external persistent application dependency; canonical notes are in the sibling
../tactic-hub/DOCKER-RESOURCES.md. Do not start a local bot poller for website QA.

## Compiler thread-limit failure and build fix, 2026-12-03

The hosted build for f14a648 failed in the native Tokio runtime with
`OS can't spawn worker thread: Resource temporarily unavailable (os error 11)`.
The failure occurred during Next.js/Turbopack compilation, after dependency
installation; a missing same-commit cache image was nonfatal and the main cache
loaded. The failing build is 2270f2f5-2683-434f-9e19-99a642b6eae8 in the existing
Persian website app. No application source compile error was established by that
native process abort.

Docker's build command now sets the supported TOKIO_WORKER_THREADS=2 and
RAYON_NUM_THREADS=2 settings for native compiler pools. These values apply to the
builder RUN command only; no owner environment inputs, runtime limits, volumes,
network, base image or bundler changes are introduced. Builds may take longer.
Validation uses the existing hosting build/deployment pipeline; final observed
cloud image tags are recorded in the shared local Docker inventory. No local
Docker Engine mutation, image/container creation or cleanup is part of this fix.

The c091f390 hosted build passed compilation and TypeScript, then failed while
collecting page data using 13 workers. The owner approved the narrow
`experimental.cpus: 2` exception for production builds. This controls Next.js
page-data/prerender workers independently of native Tokio/Rayon pools; it is
typed in the installed Next.js API but undocumented and experimental. Recheck
on upgrades and remove after a higher hosting thread limit is established and
an unrestricted build passes. No runtime/development worker cap is introduced.

## Persian build network dependencies, 2026-12-03

DarKoob's build of `82628e10` timed out at `npm ci` connecting to the public
npm registry. The Dockerfile uses [Chrepo's Iranian npm mirror](https://chrepo.ir/) for registry
tarballs, including the public registry URLs recorded in the shared lockfile.
Integrity verification stays enabled. A cold build needs access to all locked
Linux tarballs. Build `21e08f65` reached the Runflare mirror but got HTTP 402
from the builder's IP, so that mirror cannot be used with this hosting setup.

The Dockerfile pulls the Node image through Liara. Its pinned multi-platform
digest matches the official image previously used by DarKoob. Compare the
upstream digest when updating Node, then build and test before deploying.
After npm installation, BuildKit runs Next.js compilation with networking disabled.
Geist normal and italic are local variable WOFF2 files converted from the
[Google Fonts originals](https://github.com/google/fonts/tree/0d11d80dc5c949c0c8e6157fd18d79d6f786c334/ofl/geist).
The deployed site serves the license at `/licenses/geist-OFL.txt`. The English
Vercel build uses the same local fonts and its own dependency installation.

Persian website submissions need the configured Hub API. The Vercel English
origin and Telegram need international connectivity. Bale uses its own SDK and
bot API. Clarity and Sentry, when enabled, have separate telemetry endpoints.
Keep a working release in the domestic registry for rollback. A pull-through
mirror can need upstream access after it evicts a particular package or layer.

Local verification image on the existing WSL default builder:
`tactic-website:domestic-build-20261203`. This check requires no persistent volume.

## Owner-authorized targeted test cleanup, 2026-12-05

Ubuntu WSL Docker29.1.3, default context/socket. Owner approved removing three named Tactic test images and their stopped consumers, plus cached postgres:17.9 and postgres:latest, while preserving dev, postgres:18.6, all volumes and project data. Existing project Compose definitions/profiles and remote dependencies are unchanged.

Both stopped task-labelled website smoke containers had no mounts/volumes. Their writable-layer differences were generated Next image/route cache. Cleanup removes these historical QA outputs, not the native npm dev workflow or any hosted deployment. Future packaging tests build fresh images.

Removed resources:

- container `tactic-website-docker-check-fa-20261127` — `b72a7735cac4f39d64f77c76f37e9a207eb75b78da2c0a7bb5a6a22110a97b37`.
- container `tactic-website-observability-128-20261127` — `4cceffaad4c84d95b70411f577bbd7d542c98dd8afc60bb21757cfe45513ff12`.
- image `tactic-website:docker-check-fa-20261127` — `sha256:136480e6a608d999f48dee296c13f0a4efe9e57e1e22e03e38d01ef8450ef3e4`.
- image `tactic-website:observability-check-20261127` — `sha256:1d6624940c75080fb447835e2663091afc7abf92c67acb194fc9c48e51be2a3a`.

Before/after checks passed: all 11 retained containers have the same IDs, images, states, start times, restart counts and normalized mounts; complete volume names/creation identities/drivers/scopes and network IDs match. Kept `tactic-hub:dev` (`sha256:903b6ede7c330b6ad724e12200c2e6ccaa4a81372657577d0e4a601a658bc42e`), `postgres:18.6` (`sha256:86c951e05bf56c93d95d397747fb8820ac76cc3bedb78f43abd83eedbe3666ae`), all persistent/anonymous volumes and bind-mounted project data. Container removal used exact verified stopped IDs, no force and no `-v`; image removal used exact verified tags without force. No service restart, volume/network/builder/cache prune, env/config/schema/data change, nested runner Engine mutation or remote operation.

Global container count 14 -> 11; unique image count 40 -> 35. Net WSL filesystem available-space increase during the window: 1512529920 bytes (1.513 GB). This is observed net free-space change, not a sum of virtual image sizes or a claim of Windows VHD compaction. Secret-free selected-field evidence: `/home/garfield/.local/state/codex/docker-cleanups/20261205-012115-679392`. Shared index: `/mnt/c/Users/Hayyaun/.codex/docker-inventory.md`.

Owner identifies Inshopa, Tactic, Ekipma, Feronex and Social Puppy as active primary projects. Their regular development services, source, application data and volumes remain protected. This list does not classify other projects' resources as disposable.
