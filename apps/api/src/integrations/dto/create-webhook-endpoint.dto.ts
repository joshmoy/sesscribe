import { IsOptional, IsString, IsUrl, MaxLength, MinLength } from "class-validator";

export class CreateSchedulerWebhookEndpointDto {
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  externalWorkspaceId!: string;

  @IsUrl({ require_protocol: true })
  @MaxLength(2048)
  url!: string;

  @IsOptional()
  @IsString()
  @MinLength(16)
  @MaxLength(255)
  signingSecret?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  targetSystem?: string;
}
