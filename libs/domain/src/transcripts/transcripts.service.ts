import { Injectable } from "@nestjs/common";
import { Prisma, TranscriptionJobStatus } from "@prisma/client";
import { PrismaService } from "@sesscribe/database";
import type {
  CreateTranscriptInput,
  CreateTranscriptionJobInput,
  TranscriptResponse,
  TranscriptionJobResponse,
} from "../dto";
import { DomainNotFoundError } from "../errors";
import {
  toTranscriptResponse,
  toTranscriptionJobResponse,
} from "./transcripts.mapper";

@Injectable()
export class TranscriptsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateTranscriptInput): Promise<TranscriptResponse> {
    const segments =
      input.segments === undefined
        ? Prisma.JsonNull
        : input.segments === null
          ? Prisma.JsonNull
          : (input.segments as unknown as Prisma.InputJsonValue);
    const speakers =
      input.speakers === undefined
        ? Prisma.JsonNull
        : input.speakers === null
          ? Prisma.JsonNull
          : (input.speakers as unknown as Prisma.InputJsonValue);

    const transcript = await this.prisma.transcript.create({
      data: {
        meetingId: input.meetingId,
        artifactId: input.artifactId ?? null,
        sourceType: input.sourceType,
        language: input.language ?? null,
        text: input.text,
        segmentsJson: segments,
        speakersJson: speakers,
      },
    });
    return toTranscriptResponse(transcript);
  }

  async findById(id: string): Promise<TranscriptResponse | null> {
    const row = await this.prisma.transcript.findUnique({ where: { id } });
    return row ? toTranscriptResponse(row) : null;
  }

  async listByMeeting(meetingId: string): Promise<TranscriptResponse[]> {
    const rows = await this.prisma.transcript.findMany({
      where: { meetingId },
      orderBy: { createdAt: "desc" },
    });
    return rows.map(toTranscriptResponse);
  }

  async getLatest(meetingId: string): Promise<TranscriptResponse | null> {
    const row = await this.prisma.transcript.findFirst({
      where: { meetingId },
      orderBy: { createdAt: "desc" },
    });
    return row ? toTranscriptResponse(row) : null;
  }

  async createJob(input: CreateTranscriptionJobInput): Promise<TranscriptionJobResponse> {
    const job = await this.prisma.transcriptionJob.create({
      data: {
        meetingId: input.meetingId,
        artifactId: input.artifactId,
        provider: input.provider,
        providerJobId: input.providerJobId ?? null,
      },
    });
    return toTranscriptionJobResponse(job);
  }

  async updateJobStatus(
    id: string,
    status: TranscriptionJobStatus,
    patch: Partial<{
      providerJobId: string | null;
      errorMessage: string | null;
      incrementAttempt: boolean;
    }> = {},
  ): Promise<TranscriptionJobResponse> {
    try {
      const updated = await this.prisma.transcriptionJob.update({
        where: { id },
        data: {
          status,
          ...(patch.providerJobId !== undefined
            ? { providerJobId: patch.providerJobId }
            : {}),
          ...(patch.errorMessage !== undefined
            ? { errorMessage: patch.errorMessage }
            : {}),
          ...(patch.incrementAttempt ? { attemptCount: { increment: 1 } } : {}),
        },
      });
      return toTranscriptionJobResponse(updated);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        throw new DomainNotFoundError("TranscriptionJob", id);
      }
      throw error;
    }
  }

  async findJobById(id: string): Promise<TranscriptionJobResponse | null> {
    const row = await this.prisma.transcriptionJob.findUnique({ where: { id } });
    return row ? toTranscriptionJobResponse(row) : null;
  }

  async listJobs(meetingId: string): Promise<TranscriptionJobResponse[]> {
    const rows = await this.prisma.transcriptionJob.findMany({
      where: { meetingId },
      orderBy: { createdAt: "asc" },
    });
    return rows.map(toTranscriptionJobResponse);
  }
}
