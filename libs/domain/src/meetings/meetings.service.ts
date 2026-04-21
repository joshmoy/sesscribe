import { Injectable } from "@nestjs/common";
import { MeetingStatus, Prisma } from "@prisma/client";
import { PrismaService } from "@sesscribe/database";
import type {
  MeetingResponse,
  RegisterMeetingInput,
  UpdateMeetingInput,
} from "../dto";
import { DomainConflictError, DomainNotFoundError } from "../errors";
import { MeetingLifecycleService } from "./meeting-lifecycle.service";
import { toMeetingResponse } from "./meetings.mapper";

@Injectable()
export class MeetingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly lifecycle: MeetingLifecycleService,
  ) {}

  async registerMeeting(input: RegisterMeetingInput): Promise<MeetingResponse> {
    if (input.registrationIdempotencyKey) {
      const existing = await this.prisma.meeting.findUnique({
        where: {
          workspaceId_registrationIdempotencyKey: {
            workspaceId: input.workspaceId,
            registrationIdempotencyKey: input.registrationIdempotencyKey,
          },
        },
      });
      if (existing) {
        return toMeetingResponse(existing);
      }
    }

    try {
      const meeting = await this.prisma.meeting.create({
        data: {
          workspaceId: input.workspaceId,
          externalMeetingId: input.externalMeetingId,
          provider: input.provider,
          title: input.title,
          startsAt: input.startsAt,
          endsAt: input.endsAt,
          botEnabled: input.botEnabled,
          botJoinUrl: input.botJoinUrl ?? null,
          organizerJson: input.organizer as unknown as Prisma.InputJsonValue,
          attendeesJson: input.attendees as unknown as Prisma.InputJsonValue,
          metadataJson:
            (input.metadata as unknown as Prisma.InputJsonValue | undefined) ?? Prisma.JsonNull,
          registrationIdempotencyKey: input.registrationIdempotencyKey ?? null,
        },
      });
      return toMeetingResponse(meeting);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        const existing = await this.prisma.meeting.findUnique({
          where: {
            workspaceId_externalMeetingId: {
              workspaceId: input.workspaceId,
              externalMeetingId: input.externalMeetingId,
            },
          },
        });
        if (existing) {
          return toMeetingResponse(existing);
        }
        throw new DomainConflictError("Meeting already exists for workspace");
      }
      throw error;
    }
  }

  async findById(id: string, workspaceId?: string): Promise<MeetingResponse | null> {
    const meeting = await this.prisma.meeting.findUnique({ where: { id } });
    if (!meeting) {
      return null;
    }
    if (workspaceId && meeting.workspaceId !== workspaceId) {
      return null;
    }
    return toMeetingResponse(meeting);
  }

  async getById(id: string, workspaceId?: string): Promise<MeetingResponse> {
    const meeting = await this.findById(id, workspaceId);
    if (!meeting) {
      throw new DomainNotFoundError("Meeting", id);
    }
    return meeting;
  }

  async findByExternalId(
    workspaceId: string,
    externalMeetingId: string,
  ): Promise<MeetingResponse | null> {
    const meeting = await this.prisma.meeting.findUnique({
      where: {
        workspaceId_externalMeetingId: { workspaceId, externalMeetingId },
      },
    });
    return meeting ? toMeetingResponse(meeting) : null;
  }

  async update(id: string, patch: UpdateMeetingInput): Promise<MeetingResponse> {
    const data: Prisma.MeetingUpdateInput = {};
    if (patch.title !== undefined) data.title = patch.title;
    if (patch.startsAt !== undefined) data.startsAt = patch.startsAt;
    if (patch.endsAt !== undefined) data.endsAt = patch.endsAt;
    if (patch.botEnabled !== undefined) data.botEnabled = patch.botEnabled;
    if (patch.botJoinUrl !== undefined) data.botJoinUrl = patch.botJoinUrl;
    if (patch.organizer !== undefined) {
      data.organizerJson = patch.organizer as unknown as Prisma.InputJsonValue;
    }
    if (patch.attendees !== undefined) {
      data.attendeesJson = patch.attendees as unknown as Prisma.InputJsonValue;
    }
    if (patch.metadata !== undefined) {
      data.metadataJson =
        patch.metadata === null
          ? Prisma.JsonNull
          : (patch.metadata as unknown as Prisma.InputJsonValue);
    }

    try {
      const updated = await this.prisma.meeting.update({ where: { id }, data });
      return toMeetingResponse(updated);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        throw new DomainNotFoundError("Meeting", id);
      }
      throw error;
    }
  }

  async updateStatus(id: string, nextStatus: MeetingStatus): Promise<MeetingResponse> {
    const meeting = await this.prisma.meeting.findUnique({ where: { id } });
    if (!meeting) {
      throw new DomainNotFoundError("Meeting", id);
    }
    this.lifecycle.assertTransition(meeting.status, nextStatus);
    const updated = await this.prisma.meeting.update({
      where: { id },
      data: { status: nextStatus },
    });
    return toMeetingResponse(updated);
  }

  async setSelectedSource(
    id: string,
    sourceType: string,
    reason: string,
  ): Promise<MeetingResponse> {
    try {
      const updated = await this.prisma.meeting.update({
        where: { id },
        data: {
          selectedSourceType: sourceType,
          selectedSourceReason: reason,
        },
      });
      return toMeetingResponse(updated);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        throw new DomainNotFoundError("Meeting", id);
      }
      throw error;
    }
  }

  async list(workspaceId: string, limit = 50): Promise<MeetingResponse[]> {
    const meetings = await this.prisma.meeting.findMany({
      where: { workspaceId },
      orderBy: { startsAt: "desc" },
      take: limit,
    });
    return meetings.map(toMeetingResponse);
  }
}
