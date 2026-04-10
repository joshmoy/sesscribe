import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const port = parseInt(process.env.PORT_BOT_RUNNER ?? "4003", 10);
  console.log(`sesscribe-bot-runner started on logical port ${port}`);
  return app;
}

void bootstrap();
