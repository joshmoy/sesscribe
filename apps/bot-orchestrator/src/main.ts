import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const port = parseInt(process.env.PORT_BOT_ORCHESTRATOR ?? "4002", 10);
  console.log(`sesscribe-bot-orchestrator started on logical port ${port}`);
  return app;
}

void bootstrap();
