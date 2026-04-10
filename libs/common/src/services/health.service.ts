import { Injectable } from "@nestjs/common";
import { PrismaService } from "@sesscribe/database";
import { RedisService } from "@sesscribe/queues";
import type { ReadinessResponse } from "../interfaces";

@Injectable()
export class HealthService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly redisService: RedisService,
  ) {}

  async readiness(serviceName: string): Promise<ReadinessResponse> {
    let database: "ok" | "error" = "ok";
    let redis: "ok" | "error" = "ok";

    try {
      await this.prismaService.$queryRawUnsafe("SELECT 1");
    } catch {
      database = "error";
    }

    try {
      await this.redisService.ping();
    } catch {
      redis = "error";
    }

    const queues = redis === "ok" ? "ok" : "error";
    const status = database === "ok" && redis === "ok" && queues === "ok" ? "ok" : "error";

    return {
      service: serviceName,
      status,
      timestamp: new Date().toISOString(),
      checks: {
        database,
        redis,
        queues,
      },
    };
  }
}
