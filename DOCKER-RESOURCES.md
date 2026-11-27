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
