# --- Build stage ---
FROM oven/bun:1 AS build
WORKDIR /app
COPY package.json bun.lock* bunfig.toml ./
RUN bun install --frozen-lockfile || bun install
COPY . .
# Build a standalone Node server instead of the default Cloudflare target
ENV NITRO_PRESET=node-server
RUN bun run build

# --- Runtime stage ---
FROM node:22-alpine
RUN apk upgrade --no-cache
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/.output ./.output
ENV HOST=0.0.0.0
EXPOSE 6677
CMD ["node", ".output/server/index.mjs"]
