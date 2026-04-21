import { Injectable } from "@nestjs/common";
import { BotSessionStatus, Prisma } from "@prisma/client";
import { PrismaService } from "@sesscribe/database";
import type {
  BotSessionEventResponse,
  BotSessionResponse,
  CreateBotSessionInput,
  RecordBotSessionEventInput,
} from "../dto";
import { DomainNotFoundError } from "../errors";
import { BotSessionLifecycleService } from "./bot-session-lifecycle.service";
import {
  toBotSessionEventResponse,
  toBotSessionResponse,
} from "./bot-sessions.mapper";

@Injectable()
export class BotSessionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly lifecycle: BotSessionLifecycleService,
  ) {}

  async create(input: CreateBotSessionInput): Promise<BotSessionResponse> {
    const created = await this.prisma.botSession.create({
      data: {
        meetingId: input.meetingId,
        provider: input.provider,
        joinUrl: input.joinUrl,
        scheduledJoinAt: input.scheduledJoinAt,
      },
    });
    return toBotSessionResponse(created);
  }

  async findById(id: string): Promise<BotSessionResponse | null> {
    const row = await this.prisma.botSession.findUnique({ where: { id } });
    return row ? toBotSessionResponse(row) : null;
  }

  async getById(id: string): Promise<BotSessionResponse> {
    const row = await this.findById(id);
    if (!row) throw new DomainNotFoundError("BotSession", id);
    return row;
  }

  async findByMeetingId(meetingId: string): Promise<BotSessionResponse[]> {
    const rows = await this.prisma.botSession.findMany({
      where: { meetingId },
      orderBy: { createdAt: "asc" },
    });
    return rows.map(toBotSessionResponse);
  }

  async updateStatus(
    id: string,
    nextStatus: BotSessionStatus,
    patch: Partial<{
      joinedAt: Date;
      leftAt: Date;
      recordingStartedAt: Date;
      recordingFinishedAt: Date;
      uploadCompletedAt: Date;
      failureReason: string | null;
      runnerInstanceId: string | null;
    }> = {},
  ): Promise<BotSessionResponse> {
    const session = await this.prisma.botSession.findUnique({ where: { id } });
    if (!session) throw new DomainNotFoundError("BotSession", id);
    this.lifecycle.assertTransition(session.status, nextStatus);
    const updated = await this.prisma.botSession.update({
      where: { id },
      data: {
        status: nextStatus,
        ...patch,
      },
    });
    return toBotSessionResponse(updated);
  }

  async markFailed(id: string, reason: string): Promise<BotSessionResponse> {
    return this.updateStatus(id, BotSessionStatus.FAILED, { failureReason: reason });
  }

  async recordEvent(input: RecordBotSessionEventInput): Promise<BotSessionEventResponse> {
    const event = await this.prisma.botSessionEvent.create({
      data: {
        botSessionId: input.botSessionId,
        eventType: input.eventType,
        payloadJson:
          input.payload === undefined || input.payload === null
            ? Prisma.JsonNull
            : (input.payload as unknown as Prisma.InputJsonValue),
      },
    });
    return toBotSessionEventResponse(event);
  }

  async listEvents(botSessionId: string): Promise<BotSessionEventResponse[]> {
    const rows = await this.prisma.botSessionEvent.findMany({
      where: { botSessionId },
      orderBy: { createdAt: "asc" },
    });
    return rows.map(toBotSessionEventResponse);
  }

  async findDueForJoin(now: Date, limit = 50): Promise<BotSessionResponse[]> {
    const rows = await this.prisma.botSession.findMany({
      where: {
        status: BotSessionStatus.SCHEDULED,
        scheduledJoinAt: { lte: now },
      },
      orderBy: { scheduledJoinAt: "asc" },
      take: limit,
    });
    return rows.map(toBotSessionResponse);
  }
}
