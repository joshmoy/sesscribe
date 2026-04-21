import { BadRequestException, ConflictException, NotFoundException } from "@nestjs/common";

export class DomainNotFoundError extends NotFoundException {
  constructor(entity: string, identifier: string | Record<string, unknown>) {
    const key = typeof identifier === "string" ? identifier : JSON.stringify(identifier);
    super(`${entity} not found: ${key}`);
  }
}

export class DomainConflictError extends ConflictException {
  constructor(message: string) {
    super(message);
  }
}

export class InvalidMeetingTransitionError extends BadRequestException {
  constructor(from: string, to: string) {
    super(`Invalid meeting status transition: ${from} -> ${to}`);
  }
}

export class InvalidBotSessionTransitionError extends BadRequestException {
  constructor(from: string, to: string) {
    super(`Invalid bot session status transition: ${from} -> ${to}`);
  }
}
