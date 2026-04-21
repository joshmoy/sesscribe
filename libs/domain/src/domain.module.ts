import { Module } from "@nestjs/common";
import { ArtifactsModule } from "./artifacts";
import { BotSessionsModule } from "./bot-sessions";
import { MeetingsModule } from "./meetings";
import { ProviderMeetingsModule } from "./provider-meetings";
import { SummariesModule } from "./summaries";
import { TranscriptsModule } from "./transcripts";
import { WebhookDeliveriesModule } from "./webhook-deliveries";
import { WebhookEndpointsModule } from "./webhook-endpoints";
import { WorkspacesModule } from "./workspaces";

const domainModules = [
  WorkspacesModule,
  MeetingsModule,
  ProviderMeetingsModule,
  BotSessionsModule,
  ArtifactsModule,
  TranscriptsModule,
  SummariesModule,
  WebhookEndpointsModule,
  WebhookDeliveriesModule,
];

@Module({
  imports: domainModules,
  exports: domainModules,
})
export class DomainModule {}
