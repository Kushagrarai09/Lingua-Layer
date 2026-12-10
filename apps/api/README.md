# LinguaLayer API

Express + TypeScript translation service.

## Run
From repository root:
```bash
pnpm --filter @lingualayer/api dev
```

## Routes
- `GET /health`
- `POST /api/v1/translations`

The translation endpoint accepts `text`, `targetLanguage`, and optional `sourceLanguage` (defaults to `auto`). It uses the configured Google Cloud Translation adapter.

## Configuration
Copy root `.env.example` to `.env`. Set `GOOGLE_CLOUD_TRANSLATE_API_KEY` and `DATABASE_URL`.

Authentication, database-backed user preferences/history, quotas and rate limiting are not implemented yet.
