import { Module } from "@nestjs/common";
import { WebhookEndpointsService } from "./webhook-endpoints.service";

@Module({
  providers: [WebhookEndpointsService],
  exports: [WebhookEndpointsService],
})
export class WebhookEndpointsModule {}
