import { IsOptional, IsString } from 'class-validator';

export class CreateDialogueSessionDto {
  @IsString()
  lessonId!: string;

  @IsOptional()
  @IsString()
  scenario?: string;
}
