import { Injectable } from "@nestjs/common";
import {
  ArtifactSource,
  ArtifactStatus,
  ArtifactType,
  Prisma,
  ProviderArtifactCheckStatus,
} from "@prisma/client";
import { PrismaService } from "@sesscribe/database";
import type {
  ArtifactResponse,
  CompleteProviderArtifactCheckInput,
  CreateArtifactInput,
  CreateProviderArtifactCheckInput,
  FinalizeArtifactInput,
  ProviderArtifactCheckResponse,
} from "../dto";
import { DomainNotFoundError } from "../errors";
import {
  toArtifactResponse,
  toProviderArtifactCheckResponse,
} from "./artifacts.mapper";

function toJsonMetadata(
  metadata: Record<string, unknown> | null | undefined,
): Prisma.InputJsonValue | Prisma.NullTypes.JsonNull | undefined {
  if (metadata === undefined) return undefined;
  if (metadata === null) return Prisma.JsonNull;
  return metadata as unknown as Prisma.InputJsonValue;
}

@Injectable()
export class ArtifactsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateArtifactInput): Promise<ArtifactResponse> {
    const metadata = toJsonMetadata(input.metadata);
    const artifact = await this.prisma.artifact.create({
      data: {
        meetingId: input.meetingId,
        type: input.type,
        source: input.source,
        storageBucket: input.storageBucket ?? null,
        storageKey: input.storageKey ?? null,
        mimeType: input.mimeType ?? null,
        checksum: input.checksum ?? null,
        durationMs: input.durationMs ?? null,
        metadataJson: metadata ?? Prisma.JsonNull,
      },
    });
    return toArtifactResponse(artifact);
  }

  async findById(id: string): Promise<ArtifactResponse | null> {
    const row = await this.prisma.artifact.findUnique({ where: { id } });
    return row ? toArtifactResponse(row) : null;
  }

  async getById(id: string): Promise<ArtifactResponse> {
    const row = await this.findById(id);
    if (!row) throw new DomainNotFoundError("Artifact", id);
    return row;
  }

  async list(
    meetingId: string,
    filter: { type?: ArtifactType; source?: ArtifactSource; status?: ArtifactStatus } = {},
  ): Promise<ArtifactResponse[]> {
    const rows = await this.prisma.artifact.findMany({
      where: { meetingId, ...filter },
      orderBy: { createdAt: "asc" },
    });
    return rows.map(toArtifactResponse);
  }

  async markAvailable(
    id: string,
    input: FinalizeArtifactInput,
  ): Promise<ArtifactResponse> {
    const metadata = toJsonMetadata(input.metadata);
    try {
      const updated = await this.prisma.artifact.update({
        where: { id },
        data: {
          status: ArtifactStatus.AVAILABLE,
          storageBucket: input.storageBucket,
          storageKey: input.storageKey,
          mimeType: input.mimeType ?? undefined,
          checksum: input.checksum ?? undefined,
          durationMs: input.durationMs ?? undefined,
          ...(metadata !== undefined ? { metadataJson: metadata } : {}),
        },
      });
      return toArtifactResponse(updated);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        throw new DomainNotFoundError("Artifact", id);
      }
      throw error;
    }
  }

  async markFailed(id: string, reason?: string): Promise<ArtifactResponse> {
    const metadata = reason ? { failureReason: reason } : undefined;
    try {
      const updated = await this.prisma.artifact.update({
        where: { id },
        data: {
          status: ArtifactStatus.FAILED,
          ...(metadata ? { metadataJson: metadata as Prisma.InputJsonValue } : {}),
        },
      });
      return toArtifactResponse(updated);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        throw new DomainNotFoundError("Artifact", id);
      }
      throw error;
    }
  }

  async createProviderArtifactCheck(
    input: CreateProviderArtifactCheckInput,
  ): Promise<ProviderArtifactCheckResponse> {
    const row = await this.prisma.providerArtifactCheck.create({
      data: { meetingId: input.meetingId },
    });
    return toProviderArtifactCheckResponse(row);
  }

  async completeProviderArtifactCheck(
    id: string,
    input: CompleteProviderArtifactCheckInput,
  ): Promise<ProviderArtifactCheckResponse> {
    const details = toJsonMetadata(input.details);
    try {
      const row = await this.prisma.providerArtifactCheck.update({
        where: { id },
        data: {
          status: ProviderArtifactCheckStatus.COMPLETED,
          nativeTranscriptFound: input.nativeTranscriptFound,
          nativeRecordingFound: input.nativeRecordingFound,
          checkedAt: new Date(),
          ...(details !== undefined ? { detailsJson: details } : {}),
        },
      });
      return toProviderArtifactCheckResponse(row);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        throw new DomainNotFoundError("ProviderArtifactCheck", id);
      }
      throw error;
    }
  }

  async failProviderArtifactCheck(
    id: string,
    reason?: string,
  ): Promise<ProviderArtifactCheckResponse> {
    const details = reason ? { failureReason: reason } : undefined;
    try {
      const row = await this.prisma.providerArtifactCheck.update({
        where: { id },
        data: {
          status: ProviderArtifactCheckStatus.FAILED,
          checkedAt: new Date(),
          ...(details ? { detailsJson: details as Prisma.InputJsonValue } : {}),
        },
      });
      return toProviderArtifactCheckResponse(row);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        throw new DomainNotFoundError("ProviderArtifactCheck", id);
      }
      throw error;
    }
  }

  async listProviderArtifactChecks(
    meetingId: string,
  ): Promise<ProviderArtifactCheckResponse[]> {
    const rows = await this.prisma.providerArtifactCheck.findMany({
      where: { meetingId },
      orderBy: { createdAt: "asc" },
    });
    return rows.map(toProviderArtifactCheckResponse);
  }
}
