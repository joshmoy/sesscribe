import { Module } from "@nestjs/common";
import { MeetingLifecycleService } from "./meeting-lifecycle.service";
import { MeetingsService } from "./meetings.service";

@Module({
  providers: [MeetingsService, MeetingLifecycleService],
  exports: [MeetingsService, MeetingLifecycleService],
})
export class MeetingsModule {}
