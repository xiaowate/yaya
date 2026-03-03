import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import type { AuthUser } from '../common/types/auth-user.type';
import { CreateUploadUrlDto } from './dto/create-upload-url.dto';
import { EvaluateSpeechDto } from './dto/evaluate-speech.dto';
import { SpeechService } from './speech.service';

@Controller('speech')
@UseGuards(JwtAuthGuard)
export class SpeechController {
  constructor(private readonly speechService: SpeechService) {}

  @Post('upload-url')
  createUploadUrl(@Body() dto: CreateUploadUrlDto) {
    return this.speechService.createUploadUrl(dto);
  }

  @Post('evaluate')
  evaluateSpeech(
    @CurrentUser() user: AuthUser,
    @Body() dto: EvaluateSpeechDto,
  ) {
    return this.speechService.evaluateSpeech(user.userId, dto);
  }
}
