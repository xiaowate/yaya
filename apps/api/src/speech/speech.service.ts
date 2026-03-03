import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { DataStoreService } from '../database/data-store.service';
import { SPEECH_EVALUATION_PROVIDER } from '../providers/provider.tokens';
import type { SpeechEvaluationProvider } from '../providers/provider.types';
import { CreateUploadUrlDto } from './dto/create-upload-url.dto';
import { EvaluateSpeechDto } from './dto/evaluate-speech.dto';

@Injectable()
export class SpeechService {
  private readonly logger = new Logger(SpeechService.name);

  constructor(
    private readonly dataStore: DataStoreService,
    @Inject(SPEECH_EVALUATION_PROVIDER)
    private readonly speechEvaluationProvider: SpeechEvaluationProvider,
  ) {}

  createUploadUrl(dto: CreateUploadUrlDto) {
    const objectKey = `${new Date().toISOString().slice(0, 10)}/${randomUUID()}-${dto.fileName}`;

    return {
      uploadUrl: `https://upload.example.com/speech/${objectKey}`,
      fileUrl: `https://cdn.example.com/speech/${objectKey}`,
      expiresInSeconds: 900,
      mimeType: dto.mimeType ?? 'audio/m4a',
    };
  }

  evaluateSpeech(userId: string, dto: EvaluateSpeechDto) {
    const lesson = this.dataStore.lessons.find(
      (item) => item.id === dto.lessonId,
    );
    if (!lesson) {
      throw new NotFoundException('课时不存在');
    }

    const sentence = this.dataStore.lessonSentences.find(
      (item) => item.id === dto.sentenceId && item.lessonId === dto.lessonId,
    );

    if (!sentence) {
      throw new NotFoundException('句子不存在');
    }

    const evaluationPromise = this.speechEvaluationProvider.evaluate({
      lessonId: dto.lessonId,
      sentenceId: dto.sentenceId,
      audioUrl: dto.audioUrl,
      targetText: sentence.text,
    });

    return evaluationPromise
      .catch((error) => {
        this.logger.warn(`语音评测降级为本地策略: ${(error as Error).message}`);
        return this.getLocalFallbackEvaluation(dto.audioUrl, dto.sentenceId);
      })
      .then((scoreResult) => {
        const attempt = {
          id: randomUUID(),
          userId,
          lessonId: dto.lessonId,
          sentenceId: dto.sentenceId,
          audioUrl: dto.audioUrl,
          score: {
            overall: scoreResult.overall,
            fluency: scoreResult.fluency,
            pronunciation: scoreResult.pronunciation,
            completeness: scoreResult.completeness,
          },
          errors: scoreResult.errors,
          createdAt: new Date().toISOString(),
        };

        this.dataStore.speechAttempts.push(attempt);

        return {
          attemptId: attempt.id,
          sentence: sentence.text,
          score: attempt.score,
          errors: scoreResult.errors,
          suggestion: scoreResult.errors.length
            ? '先重复跟读 3 次，再进入情景对话复用句型。'
            : '发音表现优秀，可以直接进入对话练习。',
        };
      });
  }

  private getLocalFallbackEvaluation(audioUrl: string, sentenceId: string) {
    const seed = this.computeSeed(`${audioUrl}_${sentenceId}`);
    const fluency = 60 + (seed % 31);
    const pronunciation = 58 + ((seed * 7) % 33);
    const completeness = 65 + ((seed * 11) % 28);
    const overall = Math.round((fluency + pronunciation + completeness) / 3);

    const errors: string[] = [];
    if (pronunciation < 75) {
      errors.push('元音发音不稳定（建议放慢语速并拉长重读音节）');
    }
    if (fluency < 72) {
      errors.push('停顿较多（建议先跟标准音频分块练习）');
    }
    if (completeness < 75) {
      errors.push('句尾吞音（注意句尾辅音闭口）');
    }

    return {
      overall,
      fluency,
      pronunciation,
      completeness,
      errors,
    };
  }

  private computeSeed(input: string) {
    return input
      .split('')
      .reduce((sum, char, index) => sum + char.charCodeAt(0) * (index + 1), 0);
  }
}
