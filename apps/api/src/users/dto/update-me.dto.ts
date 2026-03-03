import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class UpdateMeDto {
  @IsOptional()
  @IsString()
  learningGoal?: string;

  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(120)
  dailyGoalMinutes?: number;
}
