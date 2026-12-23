# syntax=docker/dockerfile:1
# The result is the same for every kind of server, so it is built only once
FROM --platform=$BUILDPLATFORM node:26-alpine AS build
WORKDIR /build
RUN corepack enable

# Only the list of packages, so this step is reused while it stays the same
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY patches patches
COPY packages/api/package.json packages/api/
COPY packages/client/package.json packages/client/
COPY packages/solid-livekit-components/package.json packages/solid-livekit-components/
RUN pnpm install --frozen-lockfile --ignore-scripts

COPY packages packages
RUN pnpm rebuild esbuild \
  && pnpm --filter solid-livekit-components build \
  && pnpm --filter client exec panda codegen

# Replaced by docker/install.mjs on the server
ENV VITE_HOST=__VITE_HOST__ \
  VITE_API_URL=__VITE_API_URL__ \
  VITE_DEV_WS_URL=__VITE_WS_URL__ \
  VITE_DEV_MEDIA_URL=__VITE_MEDIA_URL__ \
  VITE_DEV_PROXY_URL=__VITE_PROXY_URL__ \
  VITE_DEV_GIFBOX_URL=__VITE_GIFBOX_URL__ \
  VITE_GIFBOX_API_KEY=__VITE_GIFBOX_API_KEY__ \
  VITE_RNNOISE_WORKLET_CDN_URL=__VITE_RNNOISE_WORKLET_CDN_URL__
ARG BASE_PATH=/
ENV BASE_PATH=${BASE_PATH}
RUN pnpm --filter client build
COPY docker/compress.mjs ./
# .woff is only for browsers that cannot run this app anyway
RUN find packages/client/dist -name "*.woff" -delete && node compress.mjs packages/client/dist

# Copies the website to /site and stops, the web server is in murphy-chat-backend
FROM node:26-alpine
WORKDIR /app
COPY docker ./
COPY --from=build /build/packages/client/dist dist
CMD ["node", "install.mjs"]
