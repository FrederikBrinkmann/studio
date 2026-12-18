FROM node:22-bookworm@sha256:a9d1a8d55c021ed343f07bf360b214da01a663c00e1ea1ab925e64b296611a31 AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --legacy-peer-deps --no-audit --no-fund

COPY tsconfig.json next.config.ts postcss.config.mjs tailwind.config.ts ./
COPY src ./src
COPY public ./public
COPY tests/contact.test.mjs ./tests/contact.test.mjs
RUN ./node_modules/.bin/tsx --test tests/contact.test.mjs && npm run build

FROM node:22-bookworm-slim@sha256:bb1bfa8eeb0ecbb463fc52f1b689d147b73f53cc57ab6cf0d22eb27504e27070
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0

COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static

USER node
EXPOSE 3000
CMD ["node", "server.js"]
