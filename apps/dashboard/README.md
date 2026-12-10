# LinguaLayer Dashboard

Next.js translation workspace for testing the Phase 1 translation API.

## Run
From repository root:
```bash
pnpm --filter @lingualayer/dashboard dev
```

Open http://localhost:3000. The dashboard calls the API at http://localhost:4000 by default. Set `NEXT_PUBLIC_API_URL` for another API origin.
