import type {
  ArtifactSource,
  ArtifactStatus,
  ArtifactType,
  BotSessionStatus,
  MeetingProvider,
  MeetingStatus,
  ProviderArtifactCheckStatus,
  TranscriptSourceType,
  TranscriptionJobStatus,
  TranscriptionProvider,
  WebhookDeliveryStatus,
  WebhookEndpointStatus,
  WorkspaceMemberRole,
} from "@prisma/client";

export interface PersonRef {
  email: string;
  displayName?: string;
  externalUserId?: string;
}

export interface WorkspaceResponse {
  id: string;
  externalWorkspaceId: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface WorkspaceMemberResponse {
  id: string;
  workspaceId: string;
  externalUserId: string;
  email: string;
  role: WorkspaceMemberRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface MeetingResponse {
  id: string;
  workspaceId: string;
  externalMeetingId: string;
  provider: MeetingProvider;
  title: string;
  startsAt: Date;
  endsAt: Date;
  status: MeetingStatus;
  botEnabled: boolean;
  botJoinUrl: string | null;
  organizer: PersonRef;
  attendees: PersonRef[];
  metadata: Record<string, unknown> | null;
  selectedSourceType: string | null;
  selectedSourceReason: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProviderMeetingResponse {
  id: string;
  meetingId: string;
  provider: MeetingProvider;
  providerEventId: string | null;
  providerConferenceId: string | null;
  providerRecordingId: string | null;
  providerTranscriptId: string | null;
  rawMetadata: Record<string, unknown> | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface BotSessionResponse {
  id: string;
  meetingId: string;
  provider: MeetingProvider;
  joinUrl: string;
  status: BotSessionStatus;
  scheduledJoinAt: Date;
  joinedAt: Date | null;
  leftAt: Date | null;
  recordingStartedAt: Date | null;
  recordingFinishedAt: Date | null;
  uploadCompletedAt: Date | null;
  failureReason: string | null;
  runnerInstanceId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface BotSessionEventResponse {
  id: string;
  botSessionId: string;
  eventType: string;
  payload: Record<string, unknown> | null;
  createdAt: Date;
}

export interface ArtifactResponse {
  id: string;
  meetingId: string;
  type: ArtifactType;
  source: ArtifactSource;
  status: ArtifactStatus;
  storageBucket: string | null;
  storageKey: string | null;
  mimeType: string | null;
  checksum: string | null;
  durationMs: number | null;
  metadata: Record<string, unknown> | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProviderArtifactCheckResponse {
  id: string;
  meetingId: string;
  status: ProviderArtifactCheckStatus;
  nativeTranscriptFound: boolean;
  nativeRecordingFound: boolean;
  checkedAt: Date | null;
  details: Record<string, unknown> | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface TranscriptionJobResponse {
  id: string;
  meetingId: string;
  artifactId: string;
  provider: TranscriptionProvider;
  providerJobId: string | null;
  status: TranscriptionJobStatus;
  attemptCount: number;
  errorMessage: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface TranscriptSegment {
  start: number;
  end: number;
  speakerId?: string;
  text: string;
}

export interface TranscriptSpeaker {
  id: string;
  displayName?: string;
  email?: string;
}

export interface TranscriptResponse {
  id: string;
  meetingId: string;
  artifactId: string | null;
  sourceType: TranscriptSourceType;
  language: string | null;
  text: string;
  segments: TranscriptSegment[] | null;
  speakers: TranscriptSpeaker[] | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface SummaryActionItem {
  description: string;
  assignee?: PersonRef;
  dueDate?: string;
}

export interface SummaryFollowupEmail {
  subject: string;
  body: string;
  recipients: PersonRef[];
}

export interface SummaryResponse {
  id: string;
  meetingId: string;
  modelName: string;
  summaryText: string;
  bullets: string[] | null;
  decisions: string[] | null;
  actionItems: SummaryActionItem[] | null;
  followupEmail: SummaryFollowupEmail | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface WebhookEndpointResponse {
  id: string;
  workspaceId: string;
  targetSystem: string;
  url: string;
  status: WebhookEndpointStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface WebhookDeliveryResponse {
  id: string;
  meetingId: string;
  webhookEndpointId: string;
  eventType: string;
  payload: Record<string, unknown>;
  status: WebhookDeliveryStatus;
  attemptCount: number;
  lastError: string | null;
  idempotencyKey: string | null;
  createdAt: Date;
  updatedAt: Date;
}
