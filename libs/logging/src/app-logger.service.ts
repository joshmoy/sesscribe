import { Injectable, LoggerService } from "@nestjs/common";
import { RequestContextService } from "@sesscribe/common";

type LogLevel = "log" | "error" | "warn" | "debug" | "verbose";

@Injectable()
export class AppLogger implements LoggerService {
  constructor(private readonly requestContextService: RequestContextService) {}

  log(message: string, context?: string): void {
    this.write("log", message, context);
  }

  error(message: string, trace?: string, context?: string): void {
    this.write("error", message, context, trace ? { trace } : undefined);
  }

  warn(message: string, context?: string): void {
    this.write("warn", message, context);
  }

  debug(message: string, context?: string): void {
    this.write("debug", message, context);
  }

  verbose(message: string, context?: string): void {
    this.write("verbose", message, context);
  }

  private write(level: LogLevel, message: string, context?: string, meta?: object): void {
    const entry = {
      level,
      message,
      context: context ?? "App",
      requestId: this.requestContextService.getRequestId(),
      timestamp: new Date().toISOString(),
      ...meta,
    };

    const line = JSON.stringify(entry);

    if (level === "error") {
      console.error(line);
      return;
    }

    if (level === "warn") {
      console.warn(line);
      return;
    }

    console.log(line);
  }
}
