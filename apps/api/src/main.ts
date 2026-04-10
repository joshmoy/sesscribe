import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const port = parseInt(process.env.PORT_API ?? "4000", 10);
  await app.listen(port);
  console.log(`sesscribe-api listening on port ${port}`);
}

void bootstrap();
