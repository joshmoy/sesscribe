import { Module } from "@nestjs/common";
import { BotSessionLifecycleService } from "./bot-session-lifecycle.service";
import { BotSessionsService } from "./bot-sessions.service";

@Module({
  providers: [BotSessionsService, BotSessionLifecycleService],
  exports: [BotSessionsService, BotSessionLifecycleService],
})
export class BotSessionsModule {}
