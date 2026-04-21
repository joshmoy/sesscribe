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
GOOGLE_APPLICATION_CREDENTIALS=<leave blank on Railway; set automatically from GOOGLE_SERVICE_ACCOUNT_JSON at boot>
GOOGLE_SERVICE_ACCOUNT_JSON=<paste the full service-account JSON key here>
GOOGLE_CLIENT_ID=<google oauth client id>
GOOGLE_CLIENT_SECRET=<google oauth client secret>
GOOGLE_PUBSUB_AUDIENCE=<api base url, e.g. https://api.sesscribe.com>
GOOGLE_PUBSUB_INVOKER_SA=<service account email configured as the Pub/Sub push auth identity>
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

Railway can't ship a local credentials file, so set `GOOGLE_SERVICE_ACCOUNT_JSON` to the raw JSON content of the service-account key. At boot, `materializeGoogleCredentials()` from `@sesscribe/integrations` writes the JSON to a temp file and sets `GOOGLE_APPLICATION_CREDENTIALS` to that path, so any Google SDK picks it up via standard ADC lookup. Leave `GOOGLE_APPLICATION_CREDENTIALS` unset in Railway.

Locally, the opposite is true: leave `GOOGLE_SERVICE_ACCOUNT_JSON` blank and point `GOOGLE_APPLICATION_CREDENTIALS` at the downloaded JSON file path. The helper is a no-op whenever `GOOGLE_APPLICATION_CREDENTIALS` is already set.

The helper currently runs in `apps/api/src/main.ts` and `apps/worker/src/main.ts`. Add the call to other services if they grow server-to-server Google dependencies.

## Pub/Sub push authentication

Sesscribe authenticates incoming Pub/Sub pushes via OIDC instead of a shared secret. Configure the push subscription in Google Cloud with:

- Authentication: enabled
- Service account: a dedicated invoker SA in the Sesscribe project (e.g. `pubsub-invoker@<project>.iam.gserviceaccount.com`)
- Audience: the API base URL (e.g. `https://api.sesscribe.com`)

The API verifies each push by:

1. Validating the JWT in the `Authorization: Bearer` header against Google's public keys.
2. Asserting the `aud` claim equals `GOOGLE_PUBSUB_AUDIENCE`.
3. Asserting the `email` claim equals `GOOGLE_PUBSUB_INVOKER_SA`.

No shared secret is needed, and tokens expire in ~1 hour, so nothing long-lived can leak from the receiver side.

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
