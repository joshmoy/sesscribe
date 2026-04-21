import { Injectable } from "@nestjs/common";
import { MeetingProvider, Prisma } from "@prisma/client";
import { PrismaService } from "@sesscribe/database";
import type { ProviderMeetingResponse, UpsertProviderMeetingInput } from "../dto";
import { toProviderMeetingResponse } from "./provider-meetings.mapper";

@Injectable()
export class ProviderMeetingsService {
  constructor(private readonly prisma: PrismaService) {}

  async upsert(input: UpsertProviderMeetingInput): Promise<ProviderMeetingResponse> {
    const rawMetadata =
      input.rawMetadata === undefined
        ? undefined
        : input.rawMetadata === null
          ? Prisma.JsonNull
          : (input.rawMetadata as unknown as Prisma.InputJsonValue);

    const existing = await this.findExisting(input);

    if (existing) {
      const updated = await this.prisma.providerMeeting.update({
        where: { id: existing.id },
        data: {
          providerEventId: input.providerEventId ?? existing.providerEventId,
          providerConferenceId: input.providerConferenceId ?? existing.providerConferenceId,
          providerRecordingId: input.providerRecordingId ?? existing.providerRecordingId,
          providerTranscriptId: input.providerTranscriptId ?? existing.providerTranscriptId,
          ...(rawMetadata !== undefined ? { rawMetadataJson: rawMetadata } : {}),
        },
      });
      return toProviderMeetingResponse(updated);
    }

    const created = await this.prisma.providerMeeting.create({
      data: {
        meetingId: input.meetingId,
        provider: input.provider,
        providerEventId: input.providerEventId ?? null,
        providerConferenceId: input.providerConferenceId ?? null,
        providerRecordingId: input.providerRecordingId ?? null,
        providerTranscriptId: input.providerTranscriptId ?? null,
        rawMetadataJson: rawMetadata ?? Prisma.JsonNull,
      },
    });
    return toProviderMeetingResponse(created);
  }

  async findByMeetingId(
    meetingId: string,
    provider?: MeetingProvider,
  ): Promise<ProviderMeetingResponse[]> {
    const rows = await this.prisma.providerMeeting.findMany({
      where: { meetingId, ...(provider ? { provider } : {}) },
      orderBy: { createdAt: "asc" },
    });
    return rows.map(toProviderMeetingResponse);
  }

  async findByProviderEventId(
    provider: MeetingProvider,
    providerEventId: string,
  ): Promise<ProviderMeetingResponse | null> {
    const row = await this.prisma.providerMeeting.findUnique({
      where: { provider_providerEventId: { provider, providerEventId } },
    });
    return row ? toProviderMeetingResponse(row) : null;
  }

  async findByProviderConferenceId(
    provider: MeetingProvider,
    providerConferenceId: string,
  ): Promise<ProviderMeetingResponse | null> {
    const row = await this.prisma.providerMeeting.findUnique({
      where: { provider_providerConferenceId: { provider, providerConferenceId } },
    });
    return row ? toProviderMeetingResponse(row) : null;
  }

  private async findExisting(
    input: UpsertProviderMeetingInput,
  ): Promise<{ id: string; providerEventId: string | null; providerConferenceId: string | null; providerRecordingId: string | null; providerTranscriptId: string | null } | null> {
    if (input.providerEventId) {
      const byEvent = await this.prisma.providerMeeting.findUnique({
        where: {
          provider_providerEventId: {
            provider: input.provider,
            providerEventId: input.providerEventId,
          },
        },
      });
      if (byEvent) return byEvent;
    }
    if (input.providerConferenceId) {
      const byConf = await this.prisma.providerMeeting.findUnique({
        where: {
          provider_providerConferenceId: {
            provider: input.provider,
            providerConferenceId: input.providerConferenceId,
          },
        },
      });
      if (byConf) return byConf;
    }
    const rows = await this.prisma.providerMeeting.findMany({
      where: { meetingId: input.meetingId, provider: input.provider },
      take: 1,
    });
    return rows[0] ?? null;
  }
}
