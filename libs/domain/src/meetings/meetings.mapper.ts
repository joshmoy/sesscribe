import type { Meeting } from "@prisma/client";
import type { MeetingResponse, PersonRef } from "../dto";

export function toMeetingResponse(meeting: Meeting): MeetingResponse {
  return {
    id: meeting.id,
    workspaceId: meeting.workspaceId,
    externalMeetingId: meeting.externalMeetingId,
    provider: meeting.provider,
    title: meeting.title,
    startsAt: meeting.startsAt,
    endsAt: meeting.endsAt,
    status: meeting.status,
    botEnabled: meeting.botEnabled,
    botJoinUrl: meeting.botJoinUrl,
    organizer: (meeting.organizerJson as unknown as PersonRef) ?? { email: "" },
    attendees: (meeting.attendeesJson as unknown as PersonRef[]) ?? [],
    metadata: meeting.metadataJson as Record<string, unknown> | null,
    selectedSourceType: meeting.selectedSourceType,
    selectedSourceReason: meeting.selectedSourceReason,
    createdAt: meeting.createdAt,
    updatedAt: meeting.updatedAt,
  };
}
