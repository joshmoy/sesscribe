import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { MeetingProvider, MeetingStatus } from "@prisma/client";
import {
  DomainConflictError,
  MeetingLifecycleService,
  MeetingsService,
  type MeetingResponse,
  type PersonRef,
  type RegisterMeetingInput,
  type SummaryResponse,
  type TranscriptResponse,
  type UpdateMeetingInput,
  SummariesService,
  TranscriptsService,
  WorkspacesService,
} from "@sesscribe/domain";
import type { RegisterMeetingDto } from "./dto/register-meeting.dto";
import type {
  ReprocessMeetingDto,
  ReprocessStage,
} from "./dto/reprocess-meeting.dto";
import type { UpdateMeetingDto } from "./dto/update-meeting.dto";

export interface RegisterSchedulerMeetingResult {
  meetingId: string;
  workspaceId: string;
  externalMeetingId: string;
  status: MeetingStatus;
  botEnabled: boolean;
  idempotent: boolean;
}

@Injectable()
export class SchedulerMeetingsService {
  private readonly logger = new Logger(SchedulerMeetingsService.name);

  constructor(
    private readonly workspaces: WorkspacesService,
    private readonly meetings: MeetingsService,
    private readonly transcripts: TranscriptsService,
    private readonly summaries: SummariesService,
    private readonly lifecycle: MeetingLifecycleService,
  ) {}

  async register(
    dto: RegisterMeetingDto,
    idempotencyKey: string | null,
  ): Promise<RegisterSchedulerMeetingResult> {
    this.assertMeetingWindow(dto.startsAt, dto.endsAt);
    this.assertBotJoinUrl(dto.bot);

    const workspace = await this.workspaces.ensureWorkspace({
      externalWorkspaceId: dto.externalWorkspaceId,
      name: dto.workspaceName ?? dto.externalWorkspaceId,
    });

    const existingByExternalId = await this.meetings.findByExternalId(
      workspace.id,
      dto.externalMeetingId,
    );

    const botEnabled = dto.bot?.enabled ?? false;

    const input: RegisterMeetingInput = {
      workspaceId: workspace.id,
      externalMeetingId: dto.externalMeetingId,
      provider: dto.provider as MeetingProvider,
      title: dto.title,
      startsAt: new Date(dto.startsAt),
      endsAt: new Date(dto.endsAt),
      botEnabled,
      botJoinUrl: dto.bot?.joinUrl ?? null,
      organizer: this.toPersonRef(dto.organizer),
      attendees: dto.attendees.map((a) => this.toPersonRef(a)),
      metadata: dto.metadata ?? null,
      registrationIdempotencyKey: idempotencyKey,
    };

    const meeting = await this.meetings.registerMeeting(input);
    const idempotent = existingByExternalId !== null;

    if (!idempotent && botEnabled && meeting.status === MeetingStatus.REGISTERED) {
      try {
        const advanced = await this.meetings.updateStatus(
          meeting.id,
          MeetingStatus.BOT_SCHEDULED,
        );
        return this.toRegisterResult(advanced, idempotent);
      } catch (error) {
        this.logger.warn(
          `Failed to advance meeting ${meeting.id} to BOT_SCHEDULED: ${
            error instanceof Error ? error.message : String(error)
          }`,
        );
      }
    }

    return this.toRegisterResult(meeting, idempotent);
  }

  async update(meetingId: string, dto: UpdateMeetingDto): Promise<MeetingResponse> {
    this.assertValidId(meetingId);
    const existing = await this.meetings.getById(meetingId);

    if (dto.startsAt || dto.endsAt) {
      const starts = dto.startsAt ? new Date(dto.startsAt) : existing.startsAt;
      const ends = dto.endsAt ? new Date(dto.endsAt) : existing.endsAt;
      if (ends <= starts) {
        throw new BadRequestException("endsAt must be after startsAt");
      }
    }

    this.assertBotJoinUrl(dto.bot);

    const patch: UpdateMeetingInput = {};
    if (dto.title !== undefined) patch.title = dto.title;
    if (dto.startsAt !== undefined) patch.startsAt = new Date(dto.startsAt);
    if (dto.endsAt !== undefined) patch.endsAt = new Date(dto.endsAt);
    if (dto.attendees !== undefined) {
      patch.attendees = dto.attendees.map((a) => this.toPersonRef(a));
    }
    if (dto.metadata !== undefined) patch.metadata = dto.metadata ?? null;
    if (dto.bot !== undefined) {
      patch.botEnabled = dto.bot.enabled;
      patch.botJoinUrl = dto.bot.enabled ? (dto.bot.joinUrl ?? null) : null;
    }

    return this.meetings.update(meetingId, patch);
  }

  async getStatus(meetingId: string) {
    this.assertValidId(meetingId);
    const meeting = await this.meetings.getById(meetingId);
    return {
      meetingId: meeting.id,
      workspaceId: meeting.workspaceId,
      externalMeetingId: meeting.externalMeetingId,
      status: meeting.status,
      botEnabled: meeting.botEnabled,
      startsAt: meeting.startsAt.toISOString(),
      endsAt: meeting.endsAt.toISOString(),
      updatedAt: meeting.updatedAt.toISOString(),
      selectedSource: meeting.selectedSourceType
        ? {
            type: meeting.selectedSourceType,
            reason: meeting.selectedSourceReason,
          }
        : null,
    };
  }

  async getTranscript(meetingId: string): Promise<TranscriptResponse> {
    this.assertValidId(meetingId);
    await this.meetings.getById(meetingId);

    const transcript = await this.transcripts.getLatest(meetingId);
    if (!transcript) {
      throw new NotFoundException("Transcript not available yet");
    }
    return transcript;
  }

  async getSummary(meetingId: string): Promise<SummaryResponse> {
    this.assertValidId(meetingId);
    await this.meetings.getById(meetingId);

    const summary = await this.summaries.getLatest(meetingId);
    if (!summary) {
      throw new NotFoundException("Summary not available yet");
    }
    return summary;
  }

  async reprocess(meetingId: string, dto: ReprocessMeetingDto) {
    this.assertValidId(meetingId);
    const meeting = await this.meetings.getById(meetingId);
    const stage: ReprocessStage = dto.stage ?? "artifacts";
    const targetStatus = this.reprocessTargetStatus(stage);

    if (!this.lifecycle.canTransition(meeting.status, targetStatus)) {
      throw new DomainConflictError(
        `Cannot reprocess meeting in status ${meeting.status} to ${targetStatus}`,
      );
    }

    const advanced = await this.meetings.updateStatus(meetingId, targetStatus);

    this.logger.log(
      `Meeting ${meetingId} scheduled for reprocess at stage '${stage}' (status -> ${targetStatus})`,
    );

    return {
      meetingId: advanced.id,
      status: advanced.status,
      stage,
      reason: dto.reason ?? null,
    };
  }

  private reprocessTargetStatus(stage: ReprocessStage): MeetingStatus {
    switch (stage) {
      case "artifacts":
        return MeetingStatus.AWAITING_ARTIFACTS;
      case "transcription":
        return MeetingStatus.SELECTING_SOURCE;
      case "summary":
        return MeetingStatus.SUMMARIZING;
    }
  }

  private toPersonRef(input: { email: string; name?: string; externalUserId?: string }): PersonRef {
    const ref: PersonRef = { email: input.email };
    if (input.name !== undefined) ref.displayName = input.name;
    if (input.externalUserId !== undefined) ref.externalUserId = input.externalUserId;
    return ref;
  }

  private toRegisterResult(
    meeting: MeetingResponse,
    idempotent: boolean,
  ): RegisterSchedulerMeetingResult {
    return {
      meetingId: meeting.id,
      workspaceId: meeting.workspaceId,
      externalMeetingId: meeting.externalMeetingId,
      status: meeting.status,
      botEnabled: meeting.botEnabled,
      idempotent,
    };
  }

  private assertMeetingWindow(startsAt: string, endsAt: string): void {
    const start = new Date(startsAt);
    const end = new Date(endsAt);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      throw new BadRequestException("Invalid meeting times");
    }
    if (end <= start) {
      throw new BadRequestException("endsAt must be after startsAt");
    }
  }

  private assertBotJoinUrl(bot?: { enabled: boolean; joinUrl?: string }): void {
    if (bot?.enabled && !bot.joinUrl) {
      throw new BadRequestException(
        "bot.joinUrl is required when bot.enabled is true",
      );
    }
  }

  private assertValidId(value: string): void {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) {
      throw new BadRequestException("Invalid meeting id");
    }
  }
}
