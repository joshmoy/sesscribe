import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { randomBytes } from "crypto";
import { WebhookEndpointsService, WorkspacesService } from "@sesscribe/domain";
import type { CreateSchedulerWebhookEndpointDto } from "./dto/create-webhook-endpoint.dto";

const DEFAULT_TARGET_SYSTEM = "scheduler";

@Injectable()
export class IntegrationsService {
  private readonly logger = new Logger(IntegrationsService.name);

  constructor(
    private readonly workspaces: WorkspacesService,
    private readonly endpoints: WebhookEndpointsService,
  ) {}

  async createSchedulerWebhookEndpoint(
    dto: CreateSchedulerWebhookEndpointDto,
  ) {
    const workspace = await this.workspaces.findByExternalId(dto.externalWorkspaceId);

    if (!workspace) {
      throw new NotFoundException(
        `Workspace ${dto.externalWorkspaceId} not found. Register a meeting first to provision it.`,
      );
    }

    const targetSystem = dto.targetSystem ?? DEFAULT_TARGET_SYSTEM;
    const signingSecret = dto.signingSecret ?? this.generateSigningSecret();

    const endpoint = await this.endpoints.create({
      workspaceId: workspace.id,
      targetSystem,
      url: dto.url,
      signingSecret,
    });

    this.logger.log(
      `Registered ${targetSystem} webhook endpoint ${endpoint.id} for workspace ${workspace.id}`,
    );

    return {
      webhookEndpointId: endpoint.id,
      workspaceId: endpoint.workspaceId,
      targetSystem: endpoint.targetSystem,
      url: endpoint.url,
      status: endpoint.status,
      signingSecret,
      createdAt: endpoint.createdAt.toISOString(),
    };
  }

  private generateSigningSecret(): string {
    return `whsec_${randomBytes(32).toString("hex")}`;
  }
}
