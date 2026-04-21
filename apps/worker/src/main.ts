import { NestFactory } from "@nestjs/core";
import { materializeGoogleCredentials } from "@sesscribe/integrations";
import { AppLogger } from "@sesscribe/logging";
import { AppModule } from "./app.module";

async function bootstrap() {
  materializeGoogleCredentials();
  const app = await NestFactory.create(AppModule);
  const logger = app.get(AppLogger);
  app.useLogger(logger);
  app.enableShutdownHooks();
  const port = parseInt(process.env.PORT ?? process.env.PORT_WORKER ?? "4001", 10);
  await app.listen(port);
  logger.log(`sesscribe-worker listening on port ${port}`, "Bootstrap");
}

void bootstrap();
