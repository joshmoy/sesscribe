import type { Artifact, ProviderArtifactCheck } from "@prisma/client";
import type { ArtifactResponse, ProviderArtifactCheckResponse } from "../dto";

export function toArtifactResponse(artifact: Artifact): ArtifactResponse {
  return {
    id: artifact.id,
    meetingId: artifact.meetingId,
    type: artifact.type,
    source: artifact.source,
    status: artifact.status,
    storageBucket: artifact.storageBucket,
    storageKey: artifact.storageKey,
    mimeType: artifact.mimeType,
    checksum: artifact.checksum,
    durationMs: artifact.durationMs,
    metadata: artifact.metadataJson as Record<string, unknown> | null,
    createdAt: artifact.createdAt,
    updatedAt: artifact.updatedAt,
  };
}

export function toProviderArtifactCheckResponse(
  row: ProviderArtifactCheck,
): ProviderArtifactCheckResponse {
  return {
    id: row.id,
    meetingId: row.meetingId,
    status: row.status,
    nativeTranscriptFound: row.nativeTranscriptFound,
    nativeRecordingFound: row.nativeRecordingFound,
    checkedAt: row.checkedAt,
    details: row.detailsJson as Record<string, unknown> | null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}
