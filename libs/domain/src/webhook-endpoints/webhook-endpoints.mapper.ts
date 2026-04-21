import type { WebhookEndpoint } from "@prisma/client";
import type { WebhookEndpointResponse } from "../dto";

export function toWebhookEndpointResponse(
  endpoint: WebhookEndpoint,
): WebhookEndpointResponse {
  return {
    id: endpoint.id,
    workspaceId: endpoint.workspaceId,
    targetSystem: endpoint.targetSystem,
    url: endpoint.url,
    status: endpoint.status,
    createdAt: endpoint.createdAt,
    updatedAt: endpoint.updatedAt,
  };
}
