import { plainToInstance } from "class-transformer";
import { IsEnum, IsInt, IsOptional, IsString, Max, Min, validateSync } from "class-validator";

enum NodeEnv {
  DEVELOPMENT = "development",
  TEST = "test",
  PRODUCTION = "production",
}

class EnvironmentVariables {
  @IsEnum(NodeEnv)
  @IsOptional()
  NODE_ENV?: "development" | "test" | "production";

  @IsInt()
  @Min(1)
  @Max(65535)
  @IsOptional()
  PORT_API?: number;

  @IsInt()
  @Min(1)
  @Max(65535)
  @IsOptional()
  PORT_WORKER?: number;

  @IsInt()
  @Min(1)
  @Max(65535)
  @IsOptional()
  PORT_BOT_ORCHESTRATOR?: number;

  @IsInt()
  @Min(1)
  @Max(65535)
  @IsOptional()
  PORT_BOT_RUNNER?: number;

  @IsString()
  DATABASE_URL!: string;

  @IsString()
  REDIS_URL!: string;

  @IsString()
  SCHEDULER_SHARED_SECRET!: string;

  @IsString()
  JWT_SECRET!: string;
}

export function validateEnvironment(config: Record<string, unknown>) {
  const validatedConfig = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    const details = errors
      .map((error) => Object.values(error.constraints ?? {}).join(", "))
      .filter((message) => message.length > 0)
      .join("; ");

    throw new Error(`Invalid environment configuration: ${details}`);
  }

  return validatedConfig;
}
