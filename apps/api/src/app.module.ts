import { MiddlewareConsumer, Module, NestModule } from "@nestjs/common";
import { APP_FILTER, APP_GUARD } from "@nestjs/core";
import { AuthModule, ServiceAuthGuard } from "@sesscribe/auth";
import { RequestContextMiddleware, SesscribeCommonModule } from "@sesscribe/common";
import { AppConfigModule } from "@sesscribe/config";
import { DatabaseModule } from "@sesscribe/database";
import { DomainModule } from "@sesscribe/domain";
import { HttpExceptionLoggingFilter, LoggingModule, RequestLoggingMiddleware } from "@sesscribe/logging";
import { QueuesModule } from "@sesscribe/queues";
import { AppController } from "./app.controller";
import { IntegrationsModule } from "./integrations/integrations.module";
import { SchedulerMeetingsModule } from "./meetings/scheduler-meetings.module";

@Module({
  imports: [
    AppConfigModule,
    AuthModule,
    LoggingModule,
    DatabaseModule,
    DomainModule,
    QueuesModule,
    SesscribeCommonModule.forRoot("sesscribe-api"),
    SchedulerMeetingsModule,
    IntegrationsModule,
  ],
  controllers: [AppController],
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
