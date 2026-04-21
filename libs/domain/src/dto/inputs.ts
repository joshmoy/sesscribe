import type {
  ArtifactSource,
  ArtifactType,
  MeetingProvider,
  TranscriptSourceType,
  TranscriptionProvider,
  WebhookEndpointStatus,
  WorkspaceMemberRole,
} from "@prisma/client";
import type {
  PersonRef,
  SummaryActionItem,
  SummaryFollowupEmail,
  TranscriptSegment,
  TranscriptSpeaker,
} from "./common.dto";

export interface EnsureWorkspaceInput {
  externalWorkspaceId: string;
  name: string;
}

export interface UpsertWorkspaceMemberInput {
  workspaceId: string;
  externalUserId: string;
  email: string;
  role: WorkspaceMemberRole;
}

export interface RegisterMeetingInput {
  workspaceId: string;
  externalMeetingId: string;
  provider: MeetingProvider;
  title: string;
  startsAt: Date;
  endsAt: Date;
  botEnabled: boolean;
  botJoinUrl?: string | null;
  organizer: PersonRef;
  attendees: PersonRef[];
  metadata?: Record<string, unknown> | null;
  registrationIdempotencyKey?: string | null;
}

export interface UpdateMeetingInput {
  title?: string;
  startsAt?: Date;
  endsAt?: Date;
  botEnabled?: boolean;
  botJoinUrl?: string | null;
  organizer?: PersonRef;
  attendees?: PersonRef[];
  metadata?: Record<string, unknown> | null;
}

export interface UpsertProviderMeetingInput {
  meetingId: string;
  provider: MeetingProvider;
  providerEventId?: string | null;
  providerConferenceId?: string | null;
  providerRecordingId?: string | null;
  providerTranscriptId?: string | null;
  rawMetadata?: Record<string, unknown> | null;
}

export interface CreateBotSessionInput {
  meetingId: string;
  provider: MeetingProvider;
  joinUrl: string;
  scheduledJoinAt: Date;
}

export interface RecordBotSessionEventInput {
  botSessionId: string;
  eventType: string;
  payload?: Record<string, unknown> | null;
}

export interface CreateArtifactInput {
  meetingId: string;
  type: ArtifactType;
  source: ArtifactSource;
  storageBucket?: string | null;
  storageKey?: string | null;
  mimeType?: string | null;
  checksum?: string | null;
  durationMs?: number | null;
  metadata?: Record<string, unknown> | null;
}

export interface FinalizeArtifactInput {
  storageBucket: string;
  storageKey: string;
  mimeType?: string | null;
  checksum?: string | null;
  durationMs?: number | null;
  metadata?: Record<string, unknown> | null;
}

export interface CreateProviderArtifactCheckInput {
  meetingId: string;
}

export interface CompleteProviderArtifactCheckInput {
  nativeTranscriptFound: boolean;
  nativeRecordingFound: boolean;
  details?: Record<string, unknown> | null;
}

export interface CreateTranscriptionJobInput {
  meetingId: string;
  artifactId: string;
  provider: TranscriptionProvider;
  providerJobId?: string | null;
}

export interface CreateTranscriptInput {
  meetingId: string;
  sourceType: TranscriptSourceType;
  text: string;
  artifactId?: string | null;
  language?: string | null;
  segments?: TranscriptSegment[] | null;
  speakers?: TranscriptSpeaker[] | null;
}

export interface CreateSummaryInput {
  meetingId: string;
  modelName: string;
  summaryText: string;
  bullets?: string[] | null;
  decisions?: string[] | null;
  actionItems?: SummaryActionItem[] | null;
  followupEmail?: SummaryFollowupEmail | null;
}

export interface CreateWebhookEndpointInput {
  workspaceId: string;
  targetSystem: string;
  url: string;
  signingSecret: string;
  status?: WebhookEndpointStatus;
}

export interface UpdateWebhookEndpointInput {
  url?: string;
  signingSecret?: string;
  status?: WebhookEndpointStatus;
}

export interface CreateWebhookDeliveryInput {
  meetingId: string;
  webhookEndpointId: string;
  eventType: string;
  payload: Record<string, unknown>;
  idempotencyKey?: string | null;
}
