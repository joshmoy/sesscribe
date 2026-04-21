import type { Transcript, TranscriptionJob } from "@prisma/client";
import type {
  TranscriptResponse,
  TranscriptSegment,
  TranscriptSpeaker,
  TranscriptionJobResponse,
} from "../dto";

export function toTranscriptResponse(transcript: Transcript): TranscriptResponse {
  return {
    id: transcript.id,
    meetingId: transcript.meetingId,
    artifactId: transcript.artifactId,
    sourceType: transcript.sourceType,
    language: transcript.language,
    text: transcript.text,
    segments: (transcript.segmentsJson as unknown as TranscriptSegment[] | null) ?? null,
    speakers: (transcript.speakersJson as unknown as TranscriptSpeaker[] | null) ?? null,
    createdAt: transcript.createdAt,
    updatedAt: transcript.updatedAt,
  };
}

export function toTranscriptionJobResponse(job: TranscriptionJob): TranscriptionJobResponse {
  return {
    id: job.id,
    meetingId: job.meetingId,
    artifactId: job.artifactId,
    provider: job.provider,
    providerJobId: job.providerJobId,
    status: job.status,
    attemptCount: job.attemptCount,
    errorMessage: job.errorMessage,
    createdAt: job.createdAt,
    updatedAt: job.updatedAt,
  };
}
