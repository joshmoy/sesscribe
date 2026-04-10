import { Controller, Get, MiddlewareConsumer, Module, NestModule } from "@nestjs/common";
import { APP_FILTER, APP_GUARD } from "@nestjs/core";
import { AuthModule, Public, ServiceAuthGuard } from "@sesscribe/auth";
import { RequestContextMiddleware, SesscribeCommonModule } from "@sesscribe/common";
import { AppConfigModule } from "@sesscribe/config";
import { DatabaseModule } from "@sesscribe/database";
import { HttpExceptionLoggingFilter, LoggingModule, RequestLoggingMiddleware } from "@sesscribe/logging";
import { QueuesModule } from "@sesscribe/queues";

@Controller("v1")
class BotRunnerController {
  @Public()
  @Get()
  info() {
    return {
      name: "sesscribe-bot-runner",
      status: "bootstrapped",
      timestamp: new Date().toISOString(),
    };
  }
}

@Module({
  imports: [
    AppConfigModule,
    AuthModule,
    LoggingModule,
    DatabaseModule,
    QueuesModule,
    SesscribeCommonModule.forRoot("sesscribe-bot-runner"),
  ],
  controllers: [BotRunnerController],
  providers: [
    {
      provide: APP_FILTER,
      useClass: HttpExceptionLoggingFilter,
    },
    {
      provide: APP_GUARD,
      useClass: ServiceAuthGuard,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestContextMiddleware, RequestLoggingMiddleware).forRoutes("*");
  }
}
