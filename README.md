# ChronoFlow - Enterprise-Grade Scheduling Platform

ChronoFlow is a next-generation, modular, enterprise-grade open-source scheduling and meeting management monorepo. Built for Next.js 15+, React 19, TypeScript, tRPC, Prisma, PostgreSQL, Redis, BullMQ, and Google Gemini GenAI SDK.

## Key Features

- **Availability & Slot calculation**: zero-latency overlap conflict checks, collective team schedules, and load-weighted Round Robin distributions.
- **Provider Strategies**: decoupled strategies for calendar syncs (Google, Outlook, CalDAV) and financial providers (Stripe).
- **AI Scheduling Parsing**: NLP parser that translates raw prompts like "book a 15m slot with John next Monday at 2pm" to structured scheduler queries powered by Gemini 2.5 Flash.
- **Multi-channel Communications**: SMS alerts, webhook integrations (Slack, Discord), and email dispatches (SendGrid).
- **Responsive Dashboard**: Glassmorphic interfaces built using Tailwind CSS v4, Framer Motion, and shadcn styling details.

## Tech Stack

- **Frontend**: Next.js App Router, React, Framer Motion, TanStack Query.
- **Backend**: Next.js API Routes, tRPC v11, Auth.js.
- **Database**: PostgreSQL & Prisma ORM.
- **Caching & Workers**: Redis, BullMQ.
- **AI**: Gemini 2.5 Flash (via `@google/genai` SDK).
- **Testing**: Vitest runner.
- **Deployment**: Docker & Multi-stage Dockerfile.

## Directory Layout

- `apps/web`: React Next.js application & tRPC router handlers.
- `packages/db`: Prisma schema and database clients.
- `packages/core`: Core algorithms, timezone conversion, calendar adapters, and payment engines.
- `packages/ai`: AI parsing orchestration.
- `packages/jobs`: Background queue systems.

## Getting Started

### 1. Installation
```bash
npm install --legacy-peer-deps
```

### 2. Prisma Client Generation
```bash
npm run db:generate
```

### 3. Run Development Server
```bash
npm run dev
```

### 4. Run Unit Test Suites
```bash
npm run test
```

### 5. Docker Containers Build
```bash
docker compose up --build -d
```
