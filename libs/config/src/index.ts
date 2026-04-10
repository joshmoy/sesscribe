export const configuration = () => ({
  nodeEnv: process.env.NODE_ENV ?? "development",
  ports: {
    api: parseInt(process.env.PORT_API ?? "4000", 10),
    worker: parseInt(process.env.PORT_WORKER ?? "4001", 10),
    botOrchestrator: parseInt(process.env.PORT_BOT_ORCHESTRATOR ?? "4002", 10),
    botRunner: parseInt(process.env.PORT_BOT_RUNNER ?? "4003", 10),
  },
});
