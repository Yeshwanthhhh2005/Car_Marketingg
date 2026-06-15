# syntax=docker/dockerfile:1.7

FROM node:24-alpine AS base
RUN corepack enable && corepack prepare pnpm@11 --activate
WORKDIR /repo

FROM base AS build
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY tsconfig.base.json tsconfig.json ./
COPY lib ./lib
COPY artifacts/car-marketplace ./artifacts/car-marketplace
RUN pnpm install --frozen-lockfile --ignore-scripts
RUN pnpm --filter @workspace/car-marketplace run build

FROM nginx:alpine AS runtime
COPY --from=build /repo/artifacts/car-marketplace/dist /usr/share/nginx/html
COPY artifacts/car-marketplace/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
