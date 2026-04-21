import { Injectable } from "@nestjs/common";
import { BotSessionStatus } from "@prisma/client";
import { InvalidBotSessionTransitionError } from "../errors";

const TRANSITIONS: Record<BotSessionStatus, ReadonlyArray<BotSessionStatus>> = {
  SCHEDULED: ["LAUNCHING", "FAILED"],
  LAUNCHING: ["JOINING", "FAILED"],
  JOINING: ["WAITING_ROOM", "RECORDING", "FAILED"],
  WAITING_ROOM: ["RECORDING", "FAILED"],
  RECORDING: ["UPLOADING", "COMPLETED", "FAILED"],
  UPLOADING: ["COMPLETED", "FAILED"],
  COMPLETED: [],
  FAILED: [],
};

@Injectable()
export class BotSessionLifecycleService {
  canTransition(from: BotSessionStatus, to: BotSessionStatus): boolean {
    if (from === to) return true;
    return TRANSITIONS[from]?.includes(to) ?? false;
  }

  assertTransition(from: BotSessionStatus, to: BotSessionStatus): void {
    if (!this.canTransition(from, to)) {
      throw new InvalidBotSessionTransitionError(from, to);
    }
  }
}
