import type { BotSession, BotSessionEvent } from "@prisma/client";
import type { BotSessionEventResponse, BotSessionResponse } from "../dto";

export function toBotSessionResponse(session: BotSession): BotSessionResponse {
  return {
    id: session.id,
    meetingId: session.meetingId,
    provider: session.provider,
    joinUrl: session.joinUrl,
    status: session.status,
    scheduledJoinAt: session.scheduledJoinAt,
    joinedAt: session.joinedAt,
    leftAt: session.leftAt,
    recordingStartedAt: session.recordingStartedAt,
    recordingFinishedAt: session.recordingFinishedAt,
    uploadCompletedAt: session.uploadCompletedAt,
    failureReason: session.failureReason,
    runnerInstanceId: session.runnerInstanceId,
    createdAt: session.createdAt,
    updatedAt: session.updatedAt,
  };
}

export function toBotSessionEventResponse(event: BotSessionEvent): BotSessionEventResponse {
  return {
    id: event.id,
    botSessionId: event.botSessionId,
    eventType: event.eventType,
    payload: event.payloadJson as Record<string, unknown> | null,
    createdAt: event.createdAt,
  };
}
