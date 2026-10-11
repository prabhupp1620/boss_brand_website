# Boss Brand website — Next.js 16.
#
# Three stages so the runtime image carries no toolchain and no source:
#   deps    installs from the lockfile (cached until the lockfile changes)
#   builder compiles, emitting .next/standalone
#   runner  node + the standalone bundle, nothing else
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# generateStaticParams() in /collections/[slug] calls the API during the build
# to enumerate slugs, so the API must be reachable HERE or the build fails.
# Include the /api/v1 prefix. This is a server-side variable (not NEXT_PUBLIC_),
# so it is not baked into the client bundle — the runner stage sets it again
# and that runtime value is what server components use.
ARG API_URL=http://127.0.0.1:8000/api/v1
ENV API_URL=${API_URL}

ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=8080 \
    HOSTNAME=0.0.0.0

# Where server components fetch from at runtime. Override per environment
# (`--set-env-vars API_URL=...` on Cloud Run) without rebuilding the image.
ENV API_URL=http://127.0.0.1:8000/api/v1

# Run unprivileged.
RUN addgroup -g 10001 -S nodejs && adduser -u 10001 -S nextjs -G nodejs

# public/ is still served by the Next server for anything the bucket doesn't
# hold (favicons, robots.txt). The product artwork itself now comes from GCS.
COPY --from=builder /app/public ./public
# standalone contains server.js plus its minimal node_modules; static/ is not
# included in it and has to be copied alongside.
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 8080

CMD ["node", "server.js"]
