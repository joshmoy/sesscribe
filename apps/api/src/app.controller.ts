import { Controller, Get } from "@nestjs/common";
import { Public } from "@sesscribe/auth";

@Controller("v1")
export class AppController {
  @Public()
  @Get()
  info() {
    return {
      name: "sesscribe-api",
      status: "bootstrapped",
      timestamp: new Date().toISOString(),
    };
  }
}
