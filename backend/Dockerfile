FROM node:24-alpine AS base
RUN corepack enable
WORKDIR /repo

FROM base AS build
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY backend/package.json backend/
RUN pnpm install --frozen-lockfile --filter @frota/backend
COPY backend backend
RUN pnpm --filter @frota/backend build && pnpm --filter @frota/backend deploy --prod /out

FROM node:24-alpine
WORKDIR /app
COPY --from=build /out .
EXPOSE 3333
CMD ["node", "dist/main.js"]
