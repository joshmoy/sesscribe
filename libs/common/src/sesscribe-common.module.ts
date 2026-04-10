import { DynamicModule, Global, Module } from "@nestjs/common";
import { SERVICE_NAME } from "./constants";
import { HealthController } from "./controllers";
import { HealthService, RequestContextService } from "./services";

@Global()
@Module({
  providers: [HealthService, RequestContextService],
  exports: [HealthService, RequestContextService],
})
export class SesscribeCommonModule {
  static forRoot(serviceName: string): DynamicModule {
    return {
      module: SesscribeCommonModule,
      controllers: [HealthController],
      providers: [
        {
          provide: SERVICE_NAME,
          useValue: serviceName,
        },
      ],
    };
  }
}
