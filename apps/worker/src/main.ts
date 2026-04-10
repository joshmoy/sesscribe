import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const port = parseInt(process.env.PORT_WORKER ?? "4001", 10);
  console.log(`sesscribe-worker started on logical port ${port}`);
  return app;
}

void bootstrap();
