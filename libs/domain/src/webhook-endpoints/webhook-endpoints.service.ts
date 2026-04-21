import { Injectable } from "@nestjs/common";
import { Prisma, WebhookEndpointStatus } from "@prisma/client";
import { PrismaService } from "@sesscribe/database";
import type {
  CreateWebhookEndpointInput,
  UpdateWebhookEndpointInput,
  WebhookEndpointResponse,
} from "../dto";
import { DomainNotFoundError } from "../errors";
import { toWebhookEndpointResponse } from "./webhook-endpoints.mapper";

export interface WebhookEndpointWithSecret extends WebhookEndpointResponse {
  signingSecret: string;
}

@Injectable()
export class WebhookEndpointsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateWebhookEndpointInput): Promise<WebhookEndpointResponse> {
    const endpoint = await this.prisma.webhookEndpoint.create({
      data: {
        workspaceId: input.workspaceId,
        targetSystem: input.targetSystem,
        url: input.url,
        signingSecret: input.signingSecret,
        status: input.status ?? WebhookEndpointStatus.ACTIVE,
      },
    });
    return toWebhookEndpointResponse(endpoint);
  }

  async findById(id: string): Promise<WebhookEndpointResponse | null> {
    const row = await this.prisma.webhookEndpoint.findUnique({ where: { id } });
    return row ? toWebhookEndpointResponse(row) : null;
  }

  async getById(id: string): Promise<WebhookEndpointResponse> {
    const row = await this.findById(id);
    if (!row) throw new DomainNotFoundError("WebhookEndpoint", id);
    return row;
  }

  async getByIdWithSecret(id: string): Promise<WebhookEndpointWithSecret> {
    const row = await this.prisma.webhookEndpoint.findUnique({ where: { id } });
    if (!row) throw new DomainNotFoundError("WebhookEndpoint", id);
    return { ...toWebhookEndpointResponse(row), signingSecret: row.signingSecret };
  }

  async list(
    workspaceId: string,
    filter: { targetSystem?: string; status?: WebhookEndpointStatus } = {},
  ): Promise<WebhookEndpointResponse[]> {
    const rows = await this.prisma.webhookEndpoint.findMany({
      where: { workspaceId, ...filter },
      orderBy: { createdAt: "asc" },
    });
    return rows.map(toWebhookEndpointResponse);
  }

  async update(
    id: string,
    patch: UpdateWebhookEndpointInput,
  ): Promise<WebhookEndpointResponse> {
    const data: Prisma.WebhookEndpointUpdateInput = {};
    if (patch.url !== undefined) data.url = patch.url;
    if (patch.signingSecret !== undefined) data.signingSecret = patch.signingSecret;
    if (patch.status !== undefined) data.status = patch.status;
    try {
      const updated = await this.prisma.webhookEndpoint.update({ where: { id }, data });
      return toWebhookEndpointResponse(updated);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        throw new DomainNotFoundError("WebhookEndpoint", id);
      }
      throw error;
    }
  }

  async disable(id: string): Promise<WebhookEndpointResponse> {
    return this.update(id, { status: WebhookEndpointStatus.DISABLED });
  }

  async findActiveForWorkspace(
    workspaceId: string,
    targetSystem?: string,
  ): Promise<WebhookEndpointResponse[]> {
    return this.list(workspaceId, {
      status: WebhookEndpointStatus.ACTIVE,
      ...(targetSystem ? { targetSystem } : {}),
    });
  }
}
