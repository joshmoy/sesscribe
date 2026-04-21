import type { ProviderMeeting } from "@prisma/client";
import type { ProviderMeetingResponse } from "../dto";

export function toProviderMeetingResponse(row: ProviderMeeting): ProviderMeetingResponse {
  return {
    id: row.id,
    meetingId: row.meetingId,
    provider: row.provider,
    providerEventId: row.providerEventId,
    providerConferenceId: row.providerConferenceId,
    providerRecordingId: row.providerRecordingId,
    providerTranscriptId: row.providerTranscriptId,
    rawMetadata: row.rawMetadataJson as Record<string, unknown> | null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}
