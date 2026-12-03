FROM docker-mirror.liara.ir/library/node:22-bookworm-slim@sha256:be979e5523c76fa4d5ca4ebd3099078f220aa47ec39c48ad5b5df9314debd6eb AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 \
    NPM_CONFIG_REGISTRY=https://npm.chrepo.ir/ \
    NPM_CONFIG_REPLACE_REGISTRY_HOST=always

FROM base AS dependencies
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM base AS configured
# Public build configuration only; never pass credentials through build arguments.
ARG SITE_LOCALE=fa
ARG SITE_URL=https://tacticstudio.ir
ARG CONTENT_SOURCE=markdown
ARG NEXT_PUBLIC_CLARITY_PROJECT_ID=
ARG NEXT_PUBLIC_SENTRY_DSN=
ENV NODE_ENV=production \
    SITE_LOCALE=${SITE_LOCALE} \
    SITE_URL=${SITE_URL} \
    CONTENT_SOURCE=${CONTENT_SOURCE} \
    NEXT_PUBLIC_CLARITY_PROJECT_ID=${NEXT_PUBLIC_CLARITY_PROJECT_ID} \
    NEXT_PUBLIC_SENTRY_DSN=${NEXT_PUBLIC_SENTRY_DSN}

FROM configured AS builder
COPY --from=dependencies /app/node_modules ./node_modules
COPY . .
# Bound the native compiler pools on builders with a low process/thread limit.
# Scope these settings to compilation rather than the deployed Node.js server.
RUN --network=none TOKIO_WORKER_THREADS=2 RAYON_NUM_THREADS=2 npm run build

FROM configured AS runner
ENV HOSTNAME=0.0.0.0 \
    PORT=3000
LABEL com.tactic.project="website"
COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
USER node
EXPOSE 3000
CMD ["node", "server.js"]
