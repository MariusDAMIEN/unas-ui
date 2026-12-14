# syntax=docker/dockerfile:1

# ---- Stage 1: build the static Storybook site ----
FROM node:24-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY tsconfig.json ./
COPY .storybook ./.storybook
COPY src ./src
COPY stories ./stories

# The Storybook dev server is never used in production: build static files only.
RUN npm run build-storybook

# ---- Stage 2: serve the static site with unprivileged Nginx ----
FROM nginxinc/nginx-unprivileged:1.28-alpine AS runtime

COPY --from=build --chown=101:101 /app/storybook-static /usr/share/nginx/html
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY docker/security-headers.conf /etc/nginx/snippets/security-headers.conf

USER 101
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz >/dev/null || exit 1
