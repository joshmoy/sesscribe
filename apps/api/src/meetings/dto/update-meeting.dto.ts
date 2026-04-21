import { Type } from "class-transformer";
import {
  IsArray,
  IsDateString,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from "class-validator";
import { AttendeeDto, BotConfigDto } from "./register-meeting.dto";

export class UpdateMeetingDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  title?: string;

  @IsOptional()
  @IsDateString()
  startsAt?: string;

  @IsOptional()
  @IsDateString()
  endsAt?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AttendeeDto)
  attendees?: AttendeeDto[];

  @IsOptional()
  @ValidateNested()
  @Type(() => BotConfigDto)
  bot?: BotConfigDto;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}
