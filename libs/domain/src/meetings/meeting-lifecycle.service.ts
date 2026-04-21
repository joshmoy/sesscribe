import { Injectable } from "@nestjs/common";
import { MeetingStatus } from "@prisma/client";
import { InvalidMeetingTransitionError } from "../errors";

const TRANSITIONS: Record<MeetingStatus, ReadonlyArray<MeetingStatus>> = {
  REGISTERED: ["BOT_SCHEDULED", "AWAITING_ARTIFACTS", "FAILED"],
  BOT_SCHEDULED: ["BOT_JOINING", "AWAITING_ARTIFACTS", "FAILED"],
  BOT_JOINING: ["RECORDING", "FAILED", "AWAITING_ARTIFACTS"],
  RECORDING: ["AWAITING_ARTIFACTS", "FAILED"],
  AWAITING_ARTIFACTS: ["DISCOVERING_ARTIFACTS", "FAILED"],
  DISCOVERING_ARTIFACTS: ["SELECTING_SOURCE", "FAILED"],
  SELECTING_SOURCE: ["TRANSCRIBING", "SUMMARIZING", "FAILED"],
  TRANSCRIBING: ["SUMMARIZING", "FAILED"],
  SUMMARIZING: ["READY", "FAILED"],
  READY: ["SUMMARIZING", "TRANSCRIBING", "SELECTING_SOURCE"],
  FAILED: ["AWAITING_ARTIFACTS", "SELECTING_SOURCE", "TRANSCRIBING", "SUMMARIZING"],
};

@Injectable()
export class MeetingLifecycleService {
  canTransition(from: MeetingStatus, to: MeetingStatus): boolean {
    if (from === to) {
      return true;
    }
    return TRANSITIONS[from]?.includes(to) ?? false;
  }

  assertTransition(from: MeetingStatus, to: MeetingStatus): void {
    if (!this.canTransition(from, to)) {
      throw new InvalidMeetingTransitionError(from, to);
    }
  }

  nextStatuses(from: MeetingStatus): ReadonlyArray<MeetingStatus> {
    return TRANSITIONS[from] ?? [];
  }
}
