import { Controller, Get } from "@nestjs/common";

@Controller()
export class AppController {
  @Get("health")
  health() {
    return {
      service: "sesscribe-api",
      status: "ok",
      timestamp: new Date().toISOString(),
    };
  }
}
