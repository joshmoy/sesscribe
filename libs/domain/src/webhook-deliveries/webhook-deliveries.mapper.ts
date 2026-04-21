import type { WebhookDelivery } from "@prisma/client";
import type { WebhookDeliveryResponse } from "../dto";

export function toWebhookDeliveryResponse(
  delivery: WebhookDelivery,
): WebhookDeliveryResponse {
  return {
    id: delivery.id,
    meetingId: delivery.meetingId,
    webhookEndpointId: delivery.webhookEndpointId,
    eventType: delivery.eventType,
    payload: delivery.payloadJson as Record<string, unknown>,
    status: delivery.status,
    attemptCount: delivery.attemptCount,
    lastError: delivery.lastError,
    idempotencyKey: delivery.idempotencyKey,
    createdAt: delivery.createdAt,
    updatedAt: delivery.updatedAt,
  };
}
