import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/**
 * Ensures Google client libraries can find service-account credentials.
 *
 * On hosts like Railway we can't ship a credentials file, so we accept the raw
 * service-account JSON in `GOOGLE_SERVICE_ACCOUNT_JSON`, materialize it to a
 * temp file, and point `GOOGLE_APPLICATION_CREDENTIALS` at it before any
 * Google SDK performs its ADC lookup.
 *
 * No-op when:
 *   - `GOOGLE_APPLICATION_CREDENTIALS` is already set (local dev with a real file), or
 *   - `GOOGLE_SERVICE_ACCOUNT_JSON` is empty (service doesn't need Google auth).
 *
 * Must be called before `NestFactory.create(...)`.
 */
export function materializeGoogleCredentials(): void {
  const json = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (!json || process.env.GOOGLE_APPLICATION_CREDENTIALS) return;

  const dir = join(tmpdir(), "sesscribe");
  mkdirSync(dir, { recursive: true });
  const path = join(dir, "google-sa.json");
  writeFileSync(path, json, { mode: 0o600 });
  process.env.GOOGLE_APPLICATION_CREDENTIALS = path;
}
