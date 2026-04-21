import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "@sesscribe/database";
import type { CreateSummaryInput, SummaryResponse } from "../dto";
import { toSummaryResponse } from "./summaries.mapper";

function toJson(
  value: unknown,
): Prisma.InputJsonValue | Prisma.NullTypes.JsonNull {
  if (value === undefined || value === null) return Prisma.JsonNull;
  return value as Prisma.InputJsonValue;
}

@Injectable()
export class SummariesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateSummaryInput): Promise<SummaryResponse> {
    const summary = await this.prisma.summary.create({
      data: {
        meetingId: input.meetingId,
        modelName: input.modelName,
        summaryText: input.summaryText,
        bulletsJson: toJson(input.bullets),
        decisionsJson: toJson(input.decisions),
        actionItemsJson: toJson(input.actionItems),
        followupEmailJson: toJson(input.followupEmail),
      },
    });
    return toSummaryResponse(summary);
  }

  async findById(id: string): Promise<SummaryResponse | null> {
    const row = await this.prisma.summary.findUnique({ where: { id } });
    return row ? toSummaryResponse(row) : null;
  }

  async getLatest(meetingId: string): Promise<SummaryResponse | null> {
    const row = await this.prisma.summary.findFirst({
      where: { meetingId },
      orderBy: { createdAt: "desc" },
    });
    return row ? toSummaryResponse(row) : null;
  }

  async listByMeeting(meetingId: string): Promise<SummaryResponse[]> {
    const rows = await this.prisma.summary.findMany({
      where: { meetingId },
      orderBy: { createdAt: "desc" },
    });
    return rows.map(toSummaryResponse);
  }
}
