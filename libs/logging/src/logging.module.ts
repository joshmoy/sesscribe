import { Global, Module } from "@nestjs/common";
import { AppLogger } from "./app-logger.service";
import { HttpExceptionLoggingFilter } from "./http-exception.filter";

@Global()
@Module({
  providers: [AppLogger, HttpExceptionLoggingFilter],
  exports: [AppLogger, HttpExceptionLoggingFilter],
})
export class LoggingModule {}
