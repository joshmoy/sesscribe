import { Type } from "class-transformer";
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEmail,
  IsIn,
  IsObject,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  MinLength,
  ValidateIf,
  ValidateNested,
} from "class-validator";

const MEETING_PROVIDERS = ["GOOGLE_MEET", "ZOOM", "TEAMS", "UNKNOWN"] as const;
export type RegisterMeetingProvider = (typeof MEETING_PROVIDERS)[number];

export class OrganizerDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  externalUserId?: string;

  @IsEmail()
  @MaxLength(255)
  email!: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  name?: string;
}

export class AttendeeDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  externalUserId?: string;

  @IsEmail()
  @MaxLength(255)
  email!: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  name?: string;
}

export class BotConfigDto {
  @IsBoolean()
  enabled!: boolean;

  @ValidateIf((config: BotConfigDto) => config.enabled === true)
  @IsUrl({ require_protocol: true })
  @MaxLength(2048)
  joinUrl?: string;
}

export class RegisterMeetingDto {
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  externalWorkspaceId!: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  workspaceName?: string;

  @IsString()
  @MinLength(1)
  @MaxLength(255)
  externalMeetingId!: string;

  @IsIn(MEETING_PROVIDERS)
  provider!: RegisterMeetingProvider;

  @IsString()
  @MinLength(1)
  @MaxLength(255)
  title!: string;

  @IsDateString()
  startsAt!: string;

  @IsDateString()
  endsAt!: string;

  @ValidateNested()
  @Type(() => OrganizerDto)
  organizer!: OrganizerDto;

  @IsArray()
  @ArrayMinSize(0)
  @ValidateNested({ each: true })
  @Type(() => AttendeeDto)
  attendees!: AttendeeDto[];

  @IsOptional()
  @ValidateNested()
  @Type(() => BotConfigDto)
  bot?: BotConfigDto;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}
