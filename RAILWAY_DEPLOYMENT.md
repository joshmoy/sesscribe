# Railway Deployment Plan

Sesscribe should be deployed to Railway as multiple services that share the same repository:

- `sesscribe-api`
- `sesscribe-worker`
- `sesscribe-bot-orchestrator`
- `sesscribe-bot-runner`
- `postgres`
- `redis`

Recordings and processed artifacts should stay in Cloudflare R2, not in Railway volumes.

## Why this shape

Railway works well for Sesscribe because it can host the API, workers, bots, Postgres, and Redis in one project with private networking between services. Railway injects a `PORT` variable for web services, so each Nest app in this repo is configured to honor `PORT` first.

Relevant docs:

- [Deploying a Monorepo](https://docs.railway.com/guides/monorepo)
- [Set a Start Command](https://docs.railway.com/deployments/start-command)
- [Healthchecks](https://docs.railway.com/guides/healthchecks)

## Create services

Create one Railway project and add:

1. PostgreSQL service
2. Redis service
3. Four app services connected to this repo:
   - `sesscribe-api`
   - `sesscribe-worker`
   - `sesscribe-bot-orchestrator`
   - `sesscribe-bot-runner`

This repo is a shared Node monorepo, so Railway service settings should point at the repository root and use custom start commands per service.

## Recommended service settings

Use the repo root as the service root directory for all four app services.

Build command for all app services:

```bash
npm run build
```

Start commands:

- `sesscribe-api`

```bash
npm run start:api
```

- `sesscribe-worker`

```bash
npm run start:worker
```

- `sesscribe-bot-orchestrator`

```bash
npm run start:bot-orchestrator
```

- `sesscribe-bot-runner`

```bash
npm run start:bot-runner
```

## Healthchecks

Set the healthcheck path for each app service to:

```text
/health
```

Railway healthchecks expect the service to listen on the injected `PORT` environment variable.

## Shared environment variables

Set these on each app service unless noted otherwise:

```text
NODE_ENV=production
DATABASE_URL=<from Railway Postgres>
REDIS_URL=<from Railway Redis>
SCHEDULER_SHARED_SECRET=<shared secret with scheduler>
JWT_SECRET=<long random secret>
OPENAI_API_KEY=<openai key>
GOOGLE_APPLICATION_CREDENTIALS=<if using inline secret file strategy, see note below>
GOOGLE_CLIENT_ID=<google oauth client id>
GOOGLE_CLIENT_SECRET=<google oauth client secret>
GOOGLE_WEBHOOK_SECRET=<google webhook secret>
R2_ACCOUNT_ID=<cloudflare account id>
R2_ACCESS_KEY_ID=<r2 key id>
R2_SECRET_ACCESS_KEY=<r2 secret>
R2_BUCKET=<bucket name>
R2_ENDPOINT=<r2 endpoint>
R2_PUBLIC_BASE_URL=<optional>
```

## Service-specific environment variables

Only the start command distinguishes the four app services right now, so no extra required variables are needed yet beyond the shared set.

Later, we may want:

- `BOT_DISPLAY_NAME`
- `BOT_JOIN_LEAD_TIME_SECONDS`
- `BOT_MAX_SESSION_MINUTES`
- `QUEUE_CONCURRENCY`

## Google credentials note

For Railway, avoid assuming a local credentials file path.

Prefer one of these:

1. Use service account JSON stored in an env var and materialize it at boot.
2. Use OAuth credentials and token flows that do not depend on local file paths.

If we go with option 1 later, we should add a small boot helper that writes the JSON to a temp file and sets `GOOGLE_APPLICATION_CREDENTIALS`.

## Suggested initial topology

- `sesscribe-api`
  Handles HTTP traffic from the scheduler and internal webhooks.
- `sesscribe-worker`
  Handles BullMQ processors for discovery, transcription, summaries, and webhook delivery.
- `sesscribe-bot-orchestrator`
  Creates and manages bot sessions.
- `sesscribe-bot-runner`
  Runs browser automation for joining meetings and capturing recordings.

## Operational recommendation

Start with one instance of each service.

Scale these first when needed:

- `sesscribe-worker` for queue throughput
- `sesscribe-bot-runner` for concurrent recordings

The API should usually scale last.
