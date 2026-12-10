FROM node:24-alpine AS builder

WORKDIR /app

# Copy root workspace files
COPY package*.json ./
COPY packages/ ./packages/
COPY apps/backend/ ./apps/backend/

# Install dependencies and build shared packages + backend
RUN npm ci --workspace=@gaming-platform/shared-types --workspace=@gaming-platform/validation --workspace=@gaming-platform/backend
RUN npm run build:packages
RUN npx prisma generate --schema=apps/backend/prisma/schema.prisma
RUN npm run --workspace=@gaming-platform/backend build

FROM node:24-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production

COPY package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages ./packages
COPY --from=builder /app/apps/backend/dist ./apps/backend/dist
COPY --from=builder /app/apps/backend/prisma ./apps/backend/prisma
COPY --from=builder /app/apps/backend/package.json ./apps/backend/package.json

EXPOSE 4000

CMD ["node", "apps/backend/dist/src/main.js"]
