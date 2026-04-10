import { Controller, Get, Inject } from "@nestjs/common";
import { SERVICE_NAME } from "../constants";
import { Public } from "@sesscribe/auth";
import { HealthService } from "../services/health.service";

@Controller()
export class HealthController {
  constructor(
    private readonly healthService: HealthService,
    @Inject(SERVICE_NAME) private readonly serviceName: string,
  ) {}

  @Public()
  @Get("health")
  health() {
    return {
      service: this.serviceName,
      status: "ok" as const,
      timestamp: new Date().toISOString(),
    };
  }

  @Public()
  @Get("ready")
  async ready() {
    return this.healthService.readiness(this.serviceName);
  }
}
