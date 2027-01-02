# syntax=docker/dockerfile:1

FROM node:26-alpine AS base

# ---- build: everything here but build/ and package.json is left behind ----
FROM base AS build
WORKDIR /src

# Dependency layer: the files the install reads only, so source edits do not
# re-run it.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
# Node ships no Corepack, and npm may block pnpm's install script unless it is named.
RUN npm install --global --allow-scripts=pnpm "$(node -p "require('./package.json').packageManager")"
RUN pnpm install --frozen-lockfile

COPY . .
# No separate i18n step: the build script generates and compiles the messages.
RUN pnpm build

# ---- runtime: no node_modules ----
FROM base
ENV NODE_ENV=production \
    PORT=3000 \
    HOST=0.0.0.0 \
    ADDRESS_HEADER=x-forwarded-for \
    XFF_DEPTH=1 \
    IMAGE_CACHE_DIR=/var/cache/trakt/images
WORKDIR /app

# Image Cache root, owned by the runtime user; a named volume mounted here
# inherits this ownership on first use.
RUN mkdir -p "$IMAGE_CACHE_DIR" && chown -R node:node /var/cache/trakt

COPY --from=build /src/build ./build
# `"type": "module"` is what adapter-node's ESM entry needs from package.json.
COPY --from=build /src/package.json ./package.json

USER node
EXPOSE 3000
CMD ["node", "build"]
