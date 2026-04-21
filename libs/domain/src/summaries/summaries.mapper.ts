import type { Summary } from "@prisma/client";
import type {
  SummaryActionItem,
  SummaryFollowupEmail,
  SummaryResponse,
} from "../dto";

export function toSummaryResponse(summary: Summary): SummaryResponse {
  return {
    id: summary.id,
    meetingId: summary.meetingId,
    modelName: summary.modelName,
    summaryText: summary.summaryText,
    bullets: (summary.bulletsJson as unknown as string[] | null) ?? null,
    decisions: (summary.decisionsJson as unknown as string[] | null) ?? null,
    actionItems:
      (summary.actionItemsJson as unknown as SummaryActionItem[] | null) ?? null,
    followupEmail:
      (summary.followupEmailJson as unknown as SummaryFollowupEmail | null) ?? null,
    createdAt: summary.createdAt,
    updatedAt: summary.updatedAt,
  };
}
