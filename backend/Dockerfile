FROM node:20-alpine AS base
WORKDIR /app
ENV NODE_ENV=production

FROM base AS deps
COPY package.json ./
RUN npm install --omit=dev --no-audit --no-fund

FROM base AS runtime
RUN addgroup -S invitium && adduser -S invitium -G invitium
COPY --from=deps /app/node_modules ./node_modules
COPY --chown=invitium:invitium . .
USER invitium
EXPOSE 3000
CMD ["node", "src/apps/api/main.js"]
