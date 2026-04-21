import { Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common";
import { CreateSchedulerWebhookEndpointDto } from "./dto/create-webhook-endpoint.dto";
import { IntegrationsService } from "./integrations.service";

@Controller("v1/integrations/scheduler")
export class IntegrationsController {
  constructor(private readonly integrations: IntegrationsService) {}

  @Post("webhook-endpoints")
  @HttpCode(HttpStatus.CREATED)
  async createWebhookEndpoint(
    @Body() dto: CreateSchedulerWebhookEndpointDto,
  ) {
    return this.integrations.createSchedulerWebhookEndpoint(dto);
  }
}
