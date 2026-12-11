# Multi-Game Gaming Platform with PKR Demo Wallet

A full-stack, responsive, multi-game platform featuring a PKR-denominated demo wallet, authoritative server-side mechanics, provably fair gaming, passkey authentication with password fallback, and strict financial integrity.

> **Hard Rule:** All money is simulated. Real-money wagering, cash prizes, and production payments remain strictly **OFF** (`REAL_MONEY_GAMING_ENABLED=false`).

---

## Architecture & Tech Stack

- **Monorepo:**
  - `apps/frontend` — Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, TanStack Query, Socket.IO client, Recharts, Lucide icons.
  - `apps/backend` — NestJS 12, TypeScript, REST, Socket.IO, PostgreSQL + Prisma ORM, Redis (with automatic in-memory mock fallback), SimpleWebAuthn, Argon2id, Swagger OpenAPI.
  - `packages/shared-types` — Core types, enums, socket contracts, provably fair definitions.
  - `packages/validation` — Strict Zod schemas shared between frontend and backend.
- **Games:** Dragon vs Tiger, Jackpot, European Roulette, Aviator.
- **Security & Supply Chain:**
  - Semgrep SAST & TruffleHog secret scanning in CI.
  - Object-level authorization (BOLA/IDOR protection).
  - Argon2id password hashing with minimum 64MB memory cost.
  - SimpleWebAuthn passkey enrollment and verification.
  - Immutable double-entry wallet ledger and row-level locking (`SELECT ... FOR UPDATE`).

---

## Quick Start

### Prerequisites
- Node.js >= 20 (Node 24 recommended)
- PostgreSQL 16+ running locally on port 5432 (or via Docker Compose)

### Running the Services

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Generate Database & Seed:**
   ```bash
   npm run build:packages
   npx prisma generate --schema=apps/backend/prisma/schema.prisma
   npx prisma migrate dev --schema=apps/backend/prisma/schema.prisma
   npm run prisma:seed
   ```

3. **Start Both Backend and Frontend:**
   ```bash
   # Start backend (Port 4000)
   npm run dev:backend

   # Start frontend (Port 3000)
   npm run dev:frontend
   ```

### Active URLs
- **Frontend App:** [http://localhost:3000](http://localhost:3000)
- **Backend API:** [http://localhost:4000/api/v1](http://localhost:4000/api/v1)
- **Health Check:** [http://localhost:4000/api/v1/health](http://localhost:4000/api/v1/health)
- **Swagger Documentation:** [http://localhost:4000/api/docs](http://localhost:4000/api/docs)

---

## Docker Compose Setup

Run the full containerized stack:
```bash
docker compose up -d --build
```
Includes:
- PostgreSQL (`postgres:16-alpine`)
- Redis (`redis:7-alpine`)
- Authoritative NestJS Backend (`apps/backend`)
- Next.js Frontend (`apps/frontend`)
