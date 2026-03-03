import { IsString } from 'class-validator';

export class EvaluateSpeechDto {
  @IsString()
  lessonId!: string;

  @IsString()
  sentenceId!: string;

  @IsString()
  audioUrl!: string;
}
