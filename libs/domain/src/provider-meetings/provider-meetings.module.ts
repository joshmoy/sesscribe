import { Module } from "@nestjs/common";
import { ProviderMeetingsService } from "./provider-meetings.service";

@Module({
  providers: [ProviderMeetingsService],
  exports: [ProviderMeetingsService],
})
export class ProviderMeetingsModule {}
