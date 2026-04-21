import { Injectable } from "@nestjs/common";
import { Prisma, WebhookDeliveryStatus } from "@prisma/client";
import { PrismaService } from "@sesscribe/database";
import type {
  CreateWebhookDeliveryInput,
  WebhookDeliveryResponse,
} from "../dto";
import { DomainNotFoundError } from "../errors";
import { toWebhookDeliveryResponse } from "./webhook-deliveries.mapper";

@Injectable()
export class WebhookDeliveriesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateWebhookDeliveryInput): Promise<WebhookDeliveryResponse> {
    if (input.idempotencyKey) {
      const existing = await this.prisma.webhookDelivery.findUnique({
        where: {
          webhookEndpointId_idempotencyKey: {
            webhookEndpointId: input.webhookEndpointId,
            idempotencyKey: input.idempotencyKey,
          },
        },
      });
      if (existing) {
        return toWebhookDeliveryResponse(existing);
      }
    }

    try {
      const delivery = await this.prisma.webhookDelivery.create({
        data: {
          meetingId: input.meetingId,
          webhookEndpointId: input.webhookEndpointId,
          eventType: input.eventType,
          payloadJson: input.payload as unknown as Prisma.InputJsonValue,
          idempotencyKey: input.idempotencyKey ?? null,
        },
      });
      return toWebhookDeliveryResponse(delivery);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002" &&
        input.idempotencyKey
      ) {
        const existing = await this.prisma.webhookDelivery.findUnique({
          where: {
            webhookEndpointId_idempotencyKey: {
              webhookEndpointId: input.webhookEndpointId,
              idempotencyKey: input.idempotencyKey,
            },
          },
        });
        if (existing) return toWebhookDeliveryResponse(existing);
      }
      throw error;
    }
  }

  async findById(id: string): Promise<WebhookDeliveryResponse | null> {
    const row = await this.prisma.webhookDelivery.findUnique({ where: { id } });
    return row ? toWebhookDeliveryResponse(row) : null;
  }

  async getById(id: string): Promise<WebhookDeliveryResponse> {
    const row = await this.findById(id);
    if (!row) throw new DomainNotFoundError("WebhookDelivery", id);
    return row;
  }

  async listByMeeting(meetingId: string): Promise<WebhookDeliveryResponse[]> {
    const rows = await this.prisma.webhookDelivery.findMany({
      where: { meetingId },
      orderBy: { createdAt: "asc" },
    });
    return rows.map(toWebhookDeliveryResponse);
  }

  async markProcessing(id: string): Promise<WebhookDeliveryResponse> {
    return this.updateStatus(id, WebhookDeliveryStatus.PROCESSING, {
      incrementAttempt: true,
    });
  }

  async markDelivered(id: string): Promise<WebhookDeliveryResponse> {
    return this.updateStatus(id, WebhookDeliveryStatus.DELIVERED, {
      lastError: null,
    });
  }

  async markFailed(id: string, error: string): Promise<WebhookDeliveryResponse> {
    return this.updateStatus(id, WebhookDeliveryStatus.FAILED, { lastError: error });
  }

  async markDeadLetter(id: string, error?: string): Promise<WebhookDeliveryResponse> {
    return this.updateStatus(id, WebhookDeliveryStatus.DEAD_LETTER, {
      lastError: error ?? null,
    });
  }

  async findPending(limit = 100): Promise<WebhookDeliveryResponse[]> {
    const rows = await this.prisma.webhookDelivery.findMany({
      where: { status: WebhookDeliveryStatus.PENDING },
      orderBy: { createdAt: "asc" },
      take: limit,
    });
    return rows.map(toWebhookDeliveryResponse);
  }

  private async updateStatus(
    id: string,
    status: WebhookDeliveryStatus,
    patch: { lastError?: string | null; incrementAttempt?: boolean } = {},
  ): Promise<WebhookDeliveryResponse> {
    try {
      const updated = await this.prisma.webhookDelivery.update({
        where: { id },
        data: {
          status,
          ...(patch.lastError !== undefined ? { lastError: patch.lastError } : {}),
          ...(patch.incrementAttempt ? { attemptCount: { increment: 1 } } : {}),
        },
      });
      return toWebhookDeliveryResponse(updated);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        throw new DomainNotFoundError("WebhookDelivery", id);
      }
      throw error;
    }
  }
}
