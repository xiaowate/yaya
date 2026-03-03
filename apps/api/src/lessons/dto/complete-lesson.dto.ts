import {
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class CompleteLessonDto {
  @IsInt()
  @Min(60)
  @Max(60 * 60)
  durationSeconds!: number;

  @IsInt()
  @Min(0)
  @Max(100)
  score!: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  speechAttemptIds?: string[];
}
