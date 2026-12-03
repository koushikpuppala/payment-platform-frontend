# Pin the Node major on the ECR public mirror, so a floating tag cannot break the build or hit Docker Hub limits
FROM public.ecr.aws/docker/library/node:26-alpine AS base

# Install native module libraries and curl for the health check
RUN apk add --no-cache libc6-compat curl

WORKDIR /app

# Build only stage, so pnpm never reaches the runner
FROM base AS tooling

# Node 25+ no longer bundles Corepack, so install pnpm from npm at the packageManager version
RUN npm install --global pnpm@12.26.0

# Install and build
FROM tooling AS builder

# Copy only the manifests first, so the install layer is cached until a dependency changes
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
RUN pnpm install --frozen-lockfile

# Copy the source and build
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN pnpm build

# Final stage holds neither pnpm nor the build tools
FROM base AS runner

ENV NODE_ENV=production \
  NEXT_TELEMETRY_DISABLED=1 \
  PORT=3000 \
  HOSTNAME=0.0.0.0

# Create the non-root user the app runs as
RUN addgroup --system --gid 1001 app && adduser --system --uid 1001 app --ingroup app

COPY --from=builder --chown=app:app /app/public ./public
COPY --from=builder --chown=app:app /app/.next/standalone ./
COPY --from=builder --chown=app:app /app/.next/static ./.next/static

# Drop the base image's npm, which nothing runs
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx

USER app

EXPOSE 3000

# Mark the container unhealthy when the app stops answering
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD curl -fsS http://127.0.0.1:${PORT}/api/health || exit 1

CMD ["node", "server.js"]
