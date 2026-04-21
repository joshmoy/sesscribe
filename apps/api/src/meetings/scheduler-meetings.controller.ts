import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from "@nestjs/common";
import { RegisterMeetingDto } from "./dto/register-meeting.dto";
import { ReprocessMeetingDto } from "./dto/reprocess-meeting.dto";
import { UpdateMeetingDto } from "./dto/update-meeting.dto";
import { SchedulerMeetingsService } from "./scheduler-meetings.service";

@Controller("v1/meetings")
export class SchedulerMeetingsController {
  constructor(private readonly meetings: SchedulerMeetingsService) {}

  @Post("register")
  @HttpCode(HttpStatus.OK)
  async register(
    @Body() dto: RegisterMeetingDto,
    @Headers("idempotency-key") idempotencyKey?: string,
  ) {
    const key = idempotencyKey?.trim() ? idempotencyKey.trim() : null;
    return this.meetings.register(dto, key);
  }

  @Patch(":id")
  async update(@Param("id") id: string, @Body() dto: UpdateMeetingDto) {
    return this.meetings.update(id, dto);
  }

  @Get(":id/status")
  async status(@Param("id") id: string) {
    return this.meetings.getStatus(id);
  }

  @Get(":id/transcript")
  async transcript(@Param("id") id: string) {
    return this.meetings.getTranscript(id);
  }

  @Get(":id/summary")
  async summary(@Param("id") id: string) {
    return this.meetings.getSummary(id);
  }

  @Post(":id/reprocess")
  @HttpCode(HttpStatus.ACCEPTED)
  async reprocess(@Param("id") id: string, @Body() dto: ReprocessMeetingDto) {
    return this.meetings.reprocess(id, dto);
  }
}
