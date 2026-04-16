# ── Stage 1: deps & build ──────────────────────────────────────────────────
FROM node:20-alpine AS build

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci --omit=dev 2>/dev/null || npm install --omit=dev

COPY . .

# ── Stage 2: production image ──────────────────────────────────────────────
FROM node:20-alpine

WORKDIR /app

# Only copy what we need
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/server.js    ./server.js
COPY --from=build /app/src          ./src

# Persistent volumes mounted at runtime
VOLUME ["/app/uploads", "/app/data"]

ENV NODE_ENV=production
ENV PORT=5000

EXPOSE 5000

CMD ["node", "server.js"]
