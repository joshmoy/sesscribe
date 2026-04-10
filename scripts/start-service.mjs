import { spawn } from "node:child_process";

const service = process.env.SESSCRIBE_SERVICE;

const entrypoints = {
  api: "dist/apps/api/main.js",
  worker: "dist/apps/worker/main.js",
  "bot-orchestrator": "dist/apps/bot-orchestrator/main.js",
  "bot-runner": "dist/apps/bot-runner/main.js",
};

if (!service || !(service in entrypoints)) {
  console.error(
    [
      "Invalid or missing SESSCRIBE_SERVICE.",
      "Expected one of: api, worker, bot-orchestrator, bot-runner.",
      `Received: ${service ?? "undefined"}`,
    ].join(" "),
  );
  process.exit(1);
}

const child = spawn("node", [entrypoints[service]], {
  stdio: "inherit",
  env: process.env,
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }

  process.exit(code ?? 0);
});
