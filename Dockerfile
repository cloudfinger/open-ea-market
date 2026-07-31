FROM node:20-bookworm-slim AS base

ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

FROM base AS deps

COPY package.json package-lock.json ./
RUN npm ci

FROM base AS builder

ARG NEXT_PUBLIC_APP_URL
ARG NEXT_PUBLIC_DEFAULT_CURRENCY
ARG NEXT_PUBLIC_DEFAULT_SITE_NAME
ARG NEXT_PUBLIC_DEFAULT_SITE_DESCRIPTION
ARG NEXT_PUBLIC_VIP_MONTHLY_DAYS
ARG NEXT_PUBLIC_VIP_YEARLY_DAYS
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL
ENV NEXT_PUBLIC_DEFAULT_CURRENCY=$NEXT_PUBLIC_DEFAULT_CURRENCY
ENV NEXT_PUBLIC_DEFAULT_SITE_NAME=$NEXT_PUBLIC_DEFAULT_SITE_NAME
ENV NEXT_PUBLIC_DEFAULT_SITE_DESCRIPTION=$NEXT_PUBLIC_DEFAULT_SITE_DESCRIPTION
ENV NEXT_PUBLIC_VIP_MONTHLY_DAYS=$NEXT_PUBLIC_VIP_MONTHLY_DAYS
ENV NEXT_PUBLIC_VIP_YEARLY_DAYS=$NEXT_PUBLIC_VIP_YEARLY_DAYS

COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate
RUN npm run build

FROM base AS runner

ENV NODE_ENV=production

COPY package.json package-lock.json ./
COPY prisma ./prisma
COPY scripts ./scripts
RUN npm ci --omit=dev \
  && npm cache clean --force

COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh

RUN chmod +x /usr/local/bin/entrypoint.sh \
  && mkdir -p /app/uploads \
  && groupadd --system --gid 1001 nodejs \
  && useradd --system --uid 1001 --gid nodejs nextjs \
  && chown -R nextjs:nodejs /app

USER nextjs

EXPOSE 3000

ENTRYPOINT ["entrypoint.sh"]
CMD ["node", "server.js"]
