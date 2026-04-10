export interface HealthResponse {
  service: string;
  status: "ok" | "error";
  timestamp: string;
}

export interface ReadinessResponse extends HealthResponse {
  checks: {
    database: "ok" | "error";
    redis: "ok" | "error";
    queues: "ok" | "error";
  };
}
