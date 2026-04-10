export const queueNames = {
  botSchedule: "bot-schedule",
  botJoin: "bot-join",
  botWatch: "bot-watch",
  botUploadFinalize: "bot-upload-finalize",
  artifactDiscovery: "artifact-discovery",
  sourceSelection: "source-selection",
  transcriptionSubmit: "transcription-submit",
  transcriptionPoll: "transcription-poll",
  summaryGenerate: "summary-generate",
  resultWebhook: "result-webhook",
  retryDeadLetter: "retry-dead-letter",
} as const;

export const REDIS_CONNECTION = "REDIS_CONNECTION";
