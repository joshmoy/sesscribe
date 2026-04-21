import { Module } from "@nestjs/common";
import { DomainModule } from "@sesscribe/domain";
import { SchedulerMeetingsController } from "./scheduler-meetings.controller";
import { SchedulerMeetingsService } from "./scheduler-meetings.service";

@Module({
  imports: [DomainModule],
  controllers: [SchedulerMeetingsController],
  providers: [SchedulerMeetingsService],
  exports: [SchedulerMeetingsService],
})
export class SchedulerMeetingsModule {}
