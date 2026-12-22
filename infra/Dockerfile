FROM node:22-bookworm-slim AS base
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0 NEXT_TELEMETRY_DISABLED=1
RUN corepack enable
WORKDIR /app

FROM base AS build
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/web/package.json apps/web/
COPY apps/api/package.json apps/api/
COPY packages/brand/package.json packages/brand/
RUN pnpm install --frozen-lockfile
COPY . .
ENV NEXT_PUBLIC_SITE_URL=https://lawnguybradford.ca NEXT_PUBLIC_API_BASE_URL=
RUN pnpm --filter @lawnguy/brand build \
 && pnpm --filter @lawnguy/api build \
 && pnpm --filter @lawnguy/web build \
 && pnpm --filter @lawnguy/api deploy --prod /out/api

FROM node:22-bookworm-slim AS api
ENV NODE_ENV=production
WORKDIR /app/apps/api
COPY --from=build /out/api ./
# The content sync reads website.json from the repo root, three levels above dist/.
COPY --from=build /app/website.json /app/website.json
USER node
EXPOSE 3001
CMD ["sh", "-c", "node dist/seed.js --keep-admin-edits && exec node dist/index.js"]

FROM node:22-bookworm-slim AS web
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0 NEXT_TELEMETRY_DISABLED=1
WORKDIR /app
COPY --from=build --chown=node:node /app/apps/web/.next/standalone ./
COPY --from=build --chown=node:node /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=build --chown=node:node /app/apps/web/public ./apps/web/public
USER node
EXPOSE 3000
CMD ["node", "apps/web/server.js"]
