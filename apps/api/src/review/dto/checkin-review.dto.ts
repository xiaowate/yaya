import { IsDateString, IsOptional } from 'class-validator';

export class CheckinReviewDto {
  @IsOptional()
  @IsDateString()
  taskDate?: string;
}
