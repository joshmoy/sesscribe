import { Global, Module } from "@nestjs/common";
import { BullModule } from "@nestjs/bullmq";
import { ConfigService } from "@nestjs/config";
import Redis from "ioredis";
import { REDIS_CONNECTION } from "./queue.constants";
import { RedisService } from "./redis.service";

@Global()
@Module({
  imports: [
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const redisUrl = configService.getOrThrow<string>("redis.url");
        const redis = new URL(redisUrl);

        return {
          connection: {
            host: redis.hostname,
            port: parseInt(redis.port || "6379", 10),
            password: redis.password || undefined,
            username: redis.username || undefined,
            db: redis.pathname ? parseInt(redis.pathname.replace("/", "") || "0", 10) : 0,
          },
        };
      },
    }),
  ],
  providers: [
    {
      provide: REDIS_CONNECTION,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) =>
        new Redis(configService.getOrThrow<string>("redis.url"), {
          lazyConnect: false,
          maxRetriesPerRequest: null,
        }),
    },
    RedisService,
  ],
  exports: [BullModule, RedisService, REDIS_CONNECTION],
})
export class QueuesModule {}
