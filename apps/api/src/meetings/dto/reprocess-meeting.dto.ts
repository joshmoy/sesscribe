import { IsIn, IsOptional, IsString, MaxLength } from "class-validator";

const REPROCESS_STAGES = ["artifacts", "transcription", "summary"] as const;
export type ReprocessStage = (typeof REPROCESS_STAGES)[number];

export class ReprocessMeetingDto {
  @IsOptional()
  @IsIn(REPROCESS_STAGES)
  stage?: ReprocessStage;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}
