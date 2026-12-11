# LinguaLayer

**Your language. Every conversation.**

LinguaLayer is an AI-powered communication translation layer. The project is intended to make communication across languages feel natural and consistent across the tools people use.

The repository currently contains the **Phase 1 foundation**: a provider-backed translation API and a small Next.js web workspace for trying it. A Windows desktop client and integrations with other applications are planned, not implemented in this starter.

> **Project status:** Early-stage starter / Phase 1 prototype. The README distinguishes working functionality from planned architecture so that the current capabilities are clear.

## Table of contents

- [Why LinguaLayer?](#why-lingualayer)
- [What is implemented today](#what-is-implemented-today)
- [How the system works](#how-the-system-works)
- [Architecture](#architecture)
- [Features explained](#features-explained)
- [Technology stack](#technology-stack)
- [Getting started](#getting-started)
- [Environment configuration](#environment-configuration)
- [API reference](#api-reference)
- [Database design](#database-design)
- [Project structure](#project-structure)
- [Development commands](#development-commands)
- [Roadmap](#roadmap)
- [Security and privacy](#security-and-privacy)
- [Limitations](#limitations)
- [Contributing](#contributing)

## Why LinguaLayer?

People communicate through many different applications, but language preferences and translation experiences are often isolated inside each application. LinguaLayer explores a shared translation layer that can eventually sit between a person and supported communication tools.

The intended experience is:

1. A person provides a message or selected text.
2. LinguaLayer determines the source language when automatic detection is requested.
3. The message is translated into the person's chosen target language.
4. The translated result is returned to the requesting interface.
5. In later phases, permissioned desktop and application integrations can make this workflow available in more places.

The current release demonstrates the core translation request/response path in a web workspace. It does **not** yet translate messages automatically inside other applications.

## What is implemented today

| Area | Current status | What it does |
| --- | --- | --- |
| Translation API | Implemented | Express endpoint accepts text and language parameters and returns a translation result. |
| Google Cloud Translation adapter | Implemented | Sends translation requests to Google Cloud Translation from the server. |
| Provider interface | Implemented | Defines a common TypeScript contract for translation providers. |
| Automatic source detection | Implemented through provider | The API can send `sourceLanguage: "auto"` and returns the detected language supplied by Google. |
| Request validation | Implemented | Zod validates text and language fields before calling the provider. |
| API health route | Implemented | Reports whether the API process is responding. |
| Web translation workspace | Implemented | Next.js page lets a user enter text, choose a target language, submit it, and view the result. |
| PostgreSQL / Prisma schema | Schema present | Defines future-ready user, preference, settings, and translation-history models. |
| Local PostgreSQL container | Implemented | Docker Compose starts PostgreSQL for local development. |
| Authentication and user sessions | Not implemented | No login or authorization flow is currently wired up. |
| Persisted translation history | Not implemented | The current translation request does not write history to the database. |
| Desktop application | Planned | The desktop folder is documentation/placeholder only; no Electron process ships yet. |
| Messaging-app integrations | Planned | No application connectors or automatic cross-app capture are currently implemented. |

## How the system works

### High-level request flow

```mermaid
flowchart TD
    A[User enters text in dashboard] --> B[Next.js dashboard]
    B -->|POST /api/v1/translations| C[Express API]
    C --> D[Zod request validation]
    D --> E[Translation service]
    E --> F[TranslationProvider interface]
    F --> G[Google Cloud Translation adapter]
    G --> H[Google Cloud Translation API]
    H --> G
    G --> E
    E --> C
    C -->|JSON translation result| B
    B --> I[Display translated text and detected language]
```

### Step-by-step explanation

1. **Input:** The user types a message into the dashboard and selects a target language.
2. **Client request:** The dashboard sends a JSON `POST` request to the API. It currently requests automatic source-language detection.
3. **Validation:** The Express route validates the payload with Zod. Invalid input is rejected before an external provider is called.
4. **Service layer:** The translation service receives the validated request and delegates it to the configured provider.
5. **Provider adapter:** The Google adapter constructs a request to Google Cloud Translation. The API key is read by the backend, not the browser.
6. **Provider response:** The adapter extracts translated text and the detected source language from Google's response.
7. **API response:** The backend returns a normalized JSON result to the dashboard.
8. **Display:** The dashboard displays the translated text and detected source language, or an error message if the request fails.

## Architecture

LinguaLayer is a pnpm workspace monorepo. Applications live under `apps/`; shared packages are reserved under `packages/`.

### Main components

- **Dashboard (`apps/dashboard`):** Next.js and React user interface. It collects text, lets the user choose a target language, calls the API, and displays the response.
- **API (`apps/api`):** Express + TypeScript service. It owns request validation, routing, translation orchestration, provider calls, security middleware, and environment configuration.
- **Translation service:** Keeps the route separate from provider-specific code. This makes the provider boundary easier to extend.
- **Provider contract:** `TranslationProvider` defines the input and output types and the `translate()` method expected from a provider.
- **Google adapter:** Implements that contract using Google Cloud Translation.
- **PostgreSQL and Prisma:** A local PostgreSQL service and Prisma schema are included as a foundation for future user preferences and history. The current translation path is not yet database-backed.
- **Desktop placeholder (`apps/desktop`):** Documents the intended Phase 2 Electron architecture. It is not a runnable desktop app at this stage.

### Why use a provider abstraction?

The dashboard and API service should depend on LinguaLayer's translation request/result contract rather than on a particular translation vendor's response format.

In this project, `TranslationProvider` defines:

- `TranslationRequest`: text, target language, and optional source language.
- `TranslationResult`: translated text, detected source language, target language, and provider identifier.
- `translate(input)`: asynchronous operation that returns a normalized result.

The current service instantiates `GoogleTranslateProvider`. The interface creates a seam for adding another provider later, but provider selection, fallback, and runtime switching are not implemented yet.

## Features explained

### 1. Translation workspace

The dashboard provides a simple place to test the translation engine.

Current behavior:
- Enter a message in the text area.
- Choose a target language from the available options in the UI (currently English, Hindi, and Simplified Chinese).
- Submit the message for translation.
- See a loading state while the request is in progress.
- See the detected source language and translated text when successful.
- See an error message when the request fails.

The language options visible in the dashboard are currently a small hard-coded list. The Google provider may support more language codes, but the dashboard does not yet expose a complete searchable language catalogue.

### 2. Automatic source-language detection

The dashboard sends `sourceLanguage: "auto"`. The backend omits the explicit `source` field from the Google request when the value is `auto`, allowing Google to detect the source language.

The adapter returns Google's `detectedSourceLanguage` when present. This value is displayed by the dashboard.

### 3. Target-language selection

The caller supplies a target language code, such as `en`, `hi`, or `zh-CN`. The API validates that the value is a string within the configured length bounds; it does not currently verify the code against a server-side allowlist.

### 4. Translation API

The API exposes a versioned translation route:

`POST /api/v1/translations`

It accepts JSON, validates the payload, calls the translation service, and responds with a normalized result or a structured error.

### 5. Health check

`GET /health` returns a small JSON response identifying the service and phase. It is useful for checking that the API process is responding; it is not a full dependency/readiness check for Google or PostgreSQL.

### 6. Security middleware and request limits

The API currently uses:
- **Helmet** to set common HTTP security headers.
- **CORS** configured from `CORS_ORIGIN`.
- **Express JSON parsing** with a 32 KB request-body limit.
- **Zod** to validate translation input.
- **Server-side provider credentials** so the Google API key is not embedded in the frontend bundle.
- **A 12-second provider request timeout** in the Google adapter.

These controls are a useful starting point, not a complete production security system.

## Technology stack

| Technology | Role in this repository |
| --- | --- |
| Node.js | JavaScript runtime for the API and workspace tooling |
| TypeScript | Types for API code and project configuration |
| pnpm workspaces | Monorepo package and application management |
| Express | HTTP API framework |
| Zod | Runtime validation of API input and environment configuration |
| Helmet | HTTP security headers |
| CORS | Controls which browser origins may call the API |
| Next.js | Web application framework for the translation workspace |
| React | Dashboard interface and client-side state |
| Google Cloud Translation | Current external translation provider |
| PostgreSQL | Local relational database service |
| Prisma | Database schema and client generation/migrations |
| Docker Compose | Local PostgreSQL development environment |

## Getting started

### Prerequisites

Install the following before starting:

- Node.js 20 or newer
- pnpm (the repository declares pnpm 10.0.0 as its package manager)
- Docker Desktop with Docker Compose
- A Google Cloud project with Cloud Translation enabled and an API key for live translations

Check your versions:

```bash
node --version
pnpm --version
docker --version
docker compose version
```

### 1. Clone the repository

```bash
git clone https://github.com/Kushagrarai09/Lingua-Layer.git
cd Lingua-Layer
```

### 2. Configure environment variables

Copy the example file:

**PowerShell**
```powershell
Copy-Item .env.example .env
```

**macOS / Linux**
```bash
cp .env.example .env
```

Edit `.env` and add your Google Cloud Translation API key. See [Environment configuration](#environment-configuration).

### 3. Start PostgreSQL

```bash
docker compose up -d postgres
```

Check the container:

```bash
docker compose ps
```

The Compose service publishes PostgreSQL on port `5432` and uses a named Docker volume so local database files survive container restarts.

### 4. Install workspace dependencies

```bash
pnpm install
```

### 5. Generate the Prisma client

```bash
pnpm --filter @lingualayer/api db:generate
```

### 6. Apply database migrations

```bash
pnpm --filter @lingualayer/api db:migrate
```

This runs Prisma's development migration command. The Prisma schema currently describes the user, preference, settings, and history models. Those models are scaffolding for planned functionality; the translation route does not currently use them.

### 7. Start the API

In terminal 1:

```bash
pnpm dev:api
```

The API listens on:

- Health check: http://localhost:4000/health
- Translation endpoint: http://localhost:4000/api/v1/translations

### 8. Start the dashboard

In terminal 2:

```bash
pnpm dev:dashboard
```

Open http://localhost:3000.

### 9. Try a translation

Enter a message in the dashboard, select a target language, and click **Translate message**. A valid Google Cloud Translation API key and enabled billing/API access are required for a successful live provider request.

## Environment configuration

Root `.env.example` contains:

| Variable | Purpose | Default / example |
| --- | --- | --- |
| `PORT` | Port used by the Express API | `4000` |
| `DATABASE_URL` | PostgreSQL connection string used by Prisma | `postgresql://lingualayer:lingualayer_dev@localhost:5432/lingualayer` |
| `JWT_ACCESS_SECRET` | Placeholder for a future authentication implementation | `replace-with-a-long-random-secret` |
| `GOOGLE_CLOUD_TRANSLATE_API_KEY` | Server-side Google Cloud Translation credential | Set your own key |
| `CORS_ORIGIN` | Comma-separated allowed browser origins | `http://localhost:3000` |

The API's current environment schema reads `PORT`, `DATABASE_URL`, `GOOGLE_CLOUD_TRANSLATE_API_KEY`, and `CORS_ORIGIN`. `JWT_ACCESS_SECRET` is present in the example file but is not currently consumed by the API.

For a deployed dashboard or a dashboard calling a non-default API origin, configure `NEXT_PUBLIC_API_URL` in the dashboard's environment. The dashboard defaults to `http://localhost:4000` when it is absent.

**Never commit a real `.env` file or provider credentials.** Use deployment-platform secrets for hosted environments.

## API reference

### Health check

**Request**

```http
GET /health
```

**Successful response**

```json
{
  "status": "ok",
  "service": "lingualayer-api",
  "phase": 1
}
```

This confirms that the API process is responding.

### Translate text

**Request**

```http
POST /api/v1/translations
Content-Type: application/json
```

**Request body**

```json
{
  "text": "नमस्ते, आप कैसे हैं?",
  "sourceLanguage": "auto",
  "targetLanguage": "en"
}
```

Field descriptions:

| Field | Required? | Validation / meaning |
| --- | --- | --- |
| `text` | Yes | Trimmed string, 1–5,000 characters |
| `targetLanguage` | Yes | String, 2–10 characters |
| `sourceLanguage` | No | String, 2–10 characters; defaults to `auto` |

**Successful response (shape)**

```json
{
  "translatedText": "Hello, how are you?",
  "detectedSourceLanguage": "hi",
  "targetLanguage": "en",
  "provider": "google"
}
```

The exact translated wording and detected language are returned by the configured provider and may vary with the input.

**Validation error**

Invalid input returns HTTP `400` with `INVALID_REQUEST` and Zod validation details.

**Provider error**

A provider failure returns HTTP `502` with `TRANSLATION_FAILED` and a message describing the failure.

**Unexpected server error**

Unhandled API errors return HTTP `500` with `INTERNAL_SERVER_ERROR`.

Example using cURL:

```bash
curl -X POST http://localhost:4000/api/v1/translations \
  -H "Content-Type: application/json" \
  -d '{
    "text": "नमस्ते, आप कैसे हैं?",
    "sourceLanguage": "auto",
    "targetLanguage": "en"
  }'
```

## Database design

The Prisma schema defines four related models:

- **User:** User identity fields such as unique email, optional display name, and creation time.
- **UserLanguagePreference:** One preferred language per user. The default is `en`.
- **TranslationSettings:** Per-user settings fields for automatic translation, showing the original, tone, and whether to save history.
- **TranslationHistory:** A record shape for translated text, source/target language, provider, user, and creation time. An index supports lookup by user and creation time.

The schema uses relational foreign keys with cascading deletes from a user to their related preference, settings, and translation records.

**Important:** These are database schema definitions, not proof that the corresponding product features are active. The current API does not authenticate users, read or update these settings, or create translation-history records.

## Project structure

```text
Lingua-Layer/
├── apps/
│   ├── api/
│   │   ├── prisma/
│   │   │   └── schema.prisma       # PostgreSQL data model
│   │   ├── src/
│   │   │   ├── config/
│   │   │   │   └── env.ts          # Environment parsing and defaults
│   │   │   ├── providers/
│   │   │   │   ├── translation-provider.ts
│   │   │   │   └── google-translate.provider.ts
│   │   │   ├── routes/
│   │   │   │   └── translation.routes.ts
│   │   │   ├── services/
│   │   │   │   └── translation.service.ts
│   │   │   └── server.ts            # Express setup and startup
│   │   └── package.json
│   ├── dashboard/
│   │   ├── app/
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx             # Translation workspace
│   │   └── package.json
│   └── desktop/
│       └── README.md                # Phase 2 design placeholder
├── packages/
│   └── README.md                    # Reserved for shared packages
├── .env.example
├── .gitignore
├── docker-compose.yml               # Local PostgreSQL service
├── package.json                     # Root workspace scripts
├── pnpm-workspace.yaml
└── README.md
```

## Development commands

Run these commands from the repository root:

| Command | What it does |
| --- | --- |
| `pnpm install` | Installs dependencies for the workspace |
| `pnpm dev:api` | Starts the API in watch mode |
| `pnpm dev:dashboard` | Starts the Next.js dashboard |
| `pnpm build:api` | Compiles the API TypeScript project |
| `pnpm typecheck` | Runs workspace typechecks |
| `pnpm --filter @lingualayer/api db:generate` | Generates Prisma Client |
| `pnpm --filter @lingualayer/api db:migrate` | Runs Prisma development migrations |
| `docker compose up -d postgres` | Starts local PostgreSQL |
| `docker compose down` | Stops Compose services |
| `docker compose down -v` | Stops services and **deletes the local database volume** |

The dashboard also has package-level `build` and `typecheck` scripts. The API has `dev`, `build`, `start`, `typecheck`, `db:generate`, and `db:migrate` scripts.

## Roadmap

The following items describe the intended direction, not completed features.

### Phase 1 — Translation foundation (current)
- [x] Express + TypeScript API
- [x] Google Cloud Translation provider adapter
- [x] Provider interface and translation service boundary
- [x] Automatic source detection via provider response
- [x] Zod request validation
- [x] Health endpoint
- [x] Next.js translation workspace
- [x] Docker Compose PostgreSQL service and Prisma schema foundation

### Phase 2 — Desktop experience
- [ ] Windows desktop client using Electron, React, and TypeScript
- [ ] Floating translation panel and preferences
- [ ] Secure, narrowly scoped IPC between desktop processes
- [ ] User-initiated selection/clipboard translation workflow
- [ ] Explicit permission and consent flow

### Phase 3 — Application integrations
- [ ] Permissioned adapters for selected communication applications
- [ ] User-controlled incoming and outgoing translation workflows
- [ ] Per-application enable/disable controls

### Phase 4 — Personalization and context
- [ ] Context-aware translation
- [ ] Tone and style preferences wired into translation
- [ ] Translation memory
- [ ] Persistent user preferences and history controls

### Phase 5 — More platforms and developer access
- [ ] macOS and mobile clients
- [ ] Browser extension
- [ ] Developer SDK

### Phase 6 — Production readiness
- [ ] Authentication and authorization
- [ ] Rate limiting, quotas, and abuse protection
- [ ] Provider retries, fallback policy, and observability
- [ ] Retention and deletion controls
- [ ] Automated unit, integration, and end-to-end tests
- [ ] Subscription and enterprise capabilities

## Security and privacy

The intended product handles communication content, so privacy and user control must be part of the design.

Current safeguards:
- The Google Cloud Translation API key is read by the backend and should remain server-side.
- The API uses Helmet, configured CORS, JSON body-size limits, and request validation.
- The current web workspace sends text only when the user clicks the translate button.
- The desktop and cross-application capture features are not implemented; the planned direction is explicit user initiation and permissioned access.

Current gaps:
- Authentication and authorization are not implemented.
- Rate limits, user quotas, and abuse controls are not implemented.
- Translation history persistence and user deletion controls are not implemented.
- Provider requests send submitted text to Google Cloud Translation. Do not submit confidential or sensitive material unless you have reviewed the provider's terms and your organization's data-handling requirements.
- Do not treat the current prototype as production-ready.

## Limitations

- Only the web translation workflow is implemented at present.
- The dashboard currently offers English, Hindi, and Simplified Chinese as target-language options.
- Google Cloud Translation is the only wired provider.
- Provider selection, fallback providers, retries, and translation caching are not implemented.
- The Prisma models are present, but user accounts, settings, and history are not connected to the application workflow.
- No desktop executable, browser extension, or messaging application integration is shipped.
- Automated tests are not yet included in the current starter.

## Contributing

Contributions are welcome as the project evolves.

1. Fork the repository.
2. Create a focused branch for your change.
3. Keep provider-specific behavior behind the `TranslationProvider` interface where possible.
4. Update documentation when behavior, configuration, or API contracts change.
5. Run the relevant typecheck/build commands before opening a pull request.
6. Explain what is implemented, how it was tested, and any remaining limitations.

## License

No license file is currently present in the repository. Until a license is added, do not assume that the code is available for unrestricted reuse or redistribution.
