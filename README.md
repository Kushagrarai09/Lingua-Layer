# LinguaLayer

Your language. Every conversation.

LinguaLayer is an AI-powered communication translation layer. Phase 1 establishes a provider-independent translation API and a web translation workspace. Later phases add a Windows desktop client and permissioned integrations with supported applications.

## Phase 1 scope

- Express + TypeScript API
- Translation provider abstraction
- Google Cloud Translation adapter (API key stays server-side)
- Automatic source-language detection through provider response
- PostgreSQL + Prisma data model
- Translation endpoint and health endpoint
- Next.js translation workspace
- Docker Compose for local PostgreSQL

## Requirements

- Node.js 20+
- pnpm 9+
- Docker Desktop
- Google Cloud Translation API key for live translation

## Local setup

1. Copy `.env.example` to `.env` and configure `GOOGLE_CLOUD_TRANSLATE_API_KEY`.
2. Start PostgreSQL: `docker compose up -d postgres`.
3. Install dependencies: `pnpm install`.
4. Generate Prisma client: `pnpm --filter @lingualayer/api db:generate`.
5. Apply local migrations: `pnpm --filter @lingualayer/api db:migrate`.
6. Start API: `pnpm dev:api`.
7. Start dashboard in another terminal: `pnpm dev:dashboard`.

API health: `http://localhost:4000/health`
Dashboard: `http://localhost:3000`

## Translation endpoint

`POST /api/v1/translations`

```json
{
  "text": "नमस्ते, आप कैसे हैं?",
  "sourceLanguage": "auto",
  "targetLanguage": "en"
}
```

## Repository layout

```text
apps/
  api/          Express translation service and Prisma schema
  dashboard/    Next.js translation workspace
  desktop/      Phase 2 Electron client placeholder
packages/       Shared packages (future)
```

## Roadmap

1. Phase 1: translation API, provider abstraction and dashboard
2. Phase 2: Windows desktop shell, overlay and user-initiated text workflows
3. Phase 3: supported incoming/outgoing application integrations
4. Phase 4: context-aware translation, tone and translation memory
5. Phase 5: macOS, mobile, browser extension and developer SDK
6. Phase 6: production hardening, subscriptions and enterprise features

## Security and privacy

- Keep provider credentials in server-side environment variables; never commit `.env`.
- The API processes text explicitly submitted by an authorized client. It does not silently read other applications.
- Desktop capture and app integrations require explicit user consent and platform-specific permissions.
- Translation history is not enabled by default in this starter.
- Before production, add authentication, rate limiting, per-user quotas, retention/deletion controls, provider retry policies and security tests.

## Current status

Starter scaffold, not production-ready. Authentication, persistent user preferences/history, desktop capture, platform adapters and automated tests remain planned work.
